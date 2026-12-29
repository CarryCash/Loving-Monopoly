// Partida local o sala en línea.
import { createClient } from '@supabase/supabase-js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { jugar, otro } from './reglas.js'
import { guardar } from './sonido.js'

// Los nombres NEXT_PUBLIC_ son los que crea sola la integración de Supabase en Vercel.
const URL_BD = import.meta.env?.VITE_SUPABASE_URL || import.meta.env?.NEXT_PUBLIC_SUPABASE_URL
const LLAVE_BD = import.meta.env?.VITE_SUPABASE_KEY || import.meta.env?.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

// Limpia lo que se pegó en Vercel y detecta las confusiones más comunes.
export function revisarConexion(url, llave) {
  const u = String(url ?? '').trim().replace(/^["']|["']$/g, ''), k = String(llave ?? '').trim().replace(/^["']|["']$/g, '')
  if (!u && !k) return { aviso: '' }
  if (!u) return { aviso: 'Falta la variable VITE_SUPABASE_URL en Vercel.' }
  if (!k) return { aviso: 'Falta la variable VITE_SUPABASE_KEY en Vercel.' }
  let rol = ''
  try { rol = JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role } catch { /* no es una llave antigua */ }
  if (k.startsWith('sb_secret_') || rol === 'service_role') return { aviso: 'Pusiste la llave secreta de Supabase y ya quedó expuesta en la página. Bórrala o cámbiala en Supabase, y usa la que empieza con sb_publishable_.' }
  try {
    const d = new URL(/^https?:/.test(u) ? u : `https://${u}`)
    if (d.hostname === 'supabase.com') return { aviso: 'VITE_SUPABASE_URL tiene la dirección del panel. Usa la que termina en .supabase.co.' }
    return { url: d.origin, llave: k, aviso: '' }
  } catch { return { aviso: 'VITE_SUPABASE_URL no parece una dirección. Debe verse como https://abcdefgh.supabase.co.' } }
}
export const conexion = revisarConexion(URL_BD, LLAVE_BD)
export const bd = conexion.url ? createClient(conexion.url, conexion.llave, { auth: { persistSession: false } }) : null

const ERRORES = {
  SALA_NO_EXISTE: 'No encontramos esa sala. Revisa el código con tu pareja.',
  SALA_LLENA: 'Esa sala ya tiene a sus dos jugadores. Si eres tú, pide a tu pareja que pulse "Dejar entrar de nuevo" en Ajustes.',
  SIN_ACCESO: 'Ya no tienes lugar en esta sala. Vuelve a entrar con el código.',
}
export async function rpc(fn, args) {
  const { data, error } = await bd.rpc(fn, args)
  if (error) {
    const clave = Object.keys(ERRORES).find((k) => error.message?.includes(k))
    if (error.code === 'PGRST202') throw new Error('Supabase está conectado, pero falta ejecutar el archivo esquema.sql en su SQL Editor.')
    if (/api key|jwt/i.test(error.message ?? '')) throw new Error('Supabase no reconoce la llave. Copia otra vez la publishable key en Vercel y vuelve a desplegar.')
    throw Object.assign(new Error(ERRORES[clave] ?? 'No hay conexión con los reinos. Revisa tu internet e inténtalo otra vez.'), { clave })
  }
  return data
}

export const K_LOCAL = 'dosreinos:local'
export const K_SALA = 'dosreinos:sala'
export const K_VISTAS = 'dosreinos:vistas'

export function useJuego() {
  const [sala, setSala] = useState(null) // null | {modo:'local'} | {modo:'linea', codigo, token, rol}
  const [datos, setDatos] = useState(null) // { version, estado }
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [parejaEnLinea, setPareja] = useState(false)
  const [conectado, setConectado] = useState(true)
  const ref = useRef(null)
  const canal = useRef(null)
  const ocupado = useRef(false)
  // Avisos breves entre los dos dispositivos (trazos, latidos, golpes). No se guardan.
  const oyentes = useRef(new Set())
  const vivo = useMemo(() => ({
    emitir: (d) => { const ch = canal.current; if (ch?.state === 'joined') ch.send({ type: 'broadcast', event: 'vivo', payload: d }) },
    oir: (fn) => { oyentes.current.add(fn); return () => { oyentes.current.delete(fn) } },
  }), [])

  const poner = useCallback((d, forzar) => {
    if (!forzar && ref.current && d.version <= ref.current.version) return
    ref.current = d
    setDatos(d)
  }, [])

  const abrirLocal = (previo) => { const estado = { ...previo, modo: 'local' }; poner({ version: 0, estado }, true); guardar(K_LOCAL, estado); setError(''); setSala({ modo: 'local' }) }
  const abrirLinea = (r) => {
    const s = { modo: 'linea', codigo: r.codigo, token: r.token, rol: r.rol }
    ref.current = null
    if (r.estado) poner({ version: r.version, estado: r.estado }, true); else setDatos(null)
    guardar(K_SALA, s); setError(''); setSala(s)
  }
  // Recuerda en este dispositivo las cartas ya vistas, para no repetirlas en otra sala.
  const vistas = datos?.estado?.vistas
  useEffect(() => { if (vistas?.length) guardar(K_VISTAS, vistas) }, [vistas?.length])
  const salir = () => { setSala(null); setDatos(null); ref.current = null; setError('') }

  useEffect(() => {
    if (sala?.modo !== 'linea') return
    let vivo = true, reloj, suscrito = false
    const traer = async () => {
      try {
        const d = await rpc('leer_sala', { p_codigo: sala.codigo, p_token: sala.token })
        if (vivo) { poner(d); setConectado(true) }
      } catch (e) {
        if (!vivo) return
        setConectado(false)
        if (e.clave === 'SIN_ACCESO') { guardar(K_SALA, null); setError(e.message); setSala(null); setDatos(null); ref.current = null; vivo = false }
      }
    }
    // El aviso en vivo solo dice "hay algo nuevo"; los datos siempre se piden con la llave del jugador.
    // Si el aviso falla, la consulta periódica mantiene la partida al día.
    const ciclo = async () => { if (document.visibilityState === 'visible') await traer(); if (vivo) reloj = setTimeout(ciclo, suscrito ? 12000 : 2500) }
    const ch = bd.channel(`sala-${sala.codigo}`, { config: { presence: { key: sala.rol } } })
    canal.current = ch
    ch.on('broadcast', { event: 'cambio' }, traer)
      .on('broadcast', { event: 'vivo' }, ({ payload }) => { if (payload) for (const f of [...oyentes.current]) f(payload) })
      .on('presence', { event: 'sync' }, () => vivo && setPareja(Boolean(ch.presenceState()[otro(sala.rol)])))
      .subscribe((st) => { suscrito = st === 'SUBSCRIBED'; if (suscrito) { ch.track({ aqui: true }); traer() } })
    const alVolver = () => document.visibilityState === 'visible' && traer()
    document.addEventListener('visibilitychange', alVolver)
    window.addEventListener('online', alVolver)
    ciclo()
    return () => {
      vivo = false; clearTimeout(reloj); setPareja(false); canal.current = null
      document.removeEventListener('visibilitychange', alVolver); window.removeEventListener('online', alVolver)
      bd.removeChannel(ch)
    }
  }, [sala, poner])

  const enviar = useCallback(async (accion) => {
    if (ocupado.current || !ref.current) return false
    if (sala.modo === 'local') {
      const n = jugar(ref.current.estado, accion)
      if (n === ref.current.estado) return false
      poner({ version: ref.current.version + 1, estado: n }); guardar(K_LOCAL, n)
      return true
    }
    ocupado.current = true; setEnviando(true); setError('')
    try {
      let base = ref.current
      for (let i = 0; i < 5; i++) {
        const n = jugar(base.estado, { ...accion, por: sala.rol })
        if (n === base.estado) return false
        const r = await rpc('guardar_sala', { p_codigo: sala.codigo, p_token: sala.token, p_version: base.version, p_estado: n })
        if (r.ok) {
          poner({ version: r.version, estado: n })
          canal.current?.send({ type: 'broadcast', event: 'cambio', payload: {} })
          return true
        }
        base = { version: r.version, estado: r.estado }
        poner(base)
      }
      throw new Error('Los dos movieron a la vez. Inténtalo otra vez.')
    } catch (e) { setError(e.message); return false } finally { ocupado.current = false; setEnviando(false) }
  }, [sala, poner])

  return { sala, estado: datos?.estado, error, setError, enviando, parejaEnLinea, conectado, enviar, vivo, abrirLocal, abrirLinea, salir }
}
