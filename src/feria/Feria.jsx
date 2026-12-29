// La Feria de los Reinos: elegir un juego, esperar a la otra persona y guardar el resultado.
import { useCallback, useEffect, useRef, useState } from 'react'
import { BowArrow, Heart, Star, Swords, Trophy } from 'lucide-react'
import { Boton, Espera2 } from '../piezas.jsx'
import { ROLES, otro } from '../reglas.js'
import { FERIA, segundos, suma } from './reglas.js'
import { Batalla } from './Batalla.jsx'
import { Carrera } from './Carrera.jsx'
import { Tiro } from './Tiro.jsx'
import { figura } from './comun.jsx'

const ICONOS = { carrera: Trophy, batalla: Swords, tiro: BowArrow, estrellas: Star, beso: Heart }
const REGLAS = {
  carrera: 'Cambia de carril para esquivar las nubes, que te frenan, y toma corazones, que te impulsan. Gana quien llegue primero, pero los dos se llevan ✨.',
  batalla: 'Una persona ataca donde está el dragón y la otra pone el escudo donde caerá el fuego. En cada asalto cambian de papel. Lo vencen juntos.',
  tiro: 'El corazón va y viene. Suelta la flecha cuando pase por el centro. Tienen cinco flechas cada quien.',
}
const cosas = (k, que) => `${k} ${que}${k === 1 ? '' : 's'}`
const Puesto = ({ juego, ...p }) => { const I = ICONOS[juego]; return <button type="button" className="puesto" {...p}><I size={24} aria-hidden="true" /><span className="min-w-0"><b>{FERIA[juego].nombre}</b><small>{FERIA[juego].corto}</small></span></button> }

export function Menu({ P, rol, n, hacer }) {
  const [elegido, setElegido] = useState(false)
  if (rol !== P.actor) return <Espera2>{n(P.actor)} está eligiendo a qué juegan…</Espera2>
  return <><p className="text-lg leading-snug">¡Bienvenidos a la feria! ¿A qué juegan?</p>
    <div className="mt-3 grid grid-cols-2 gap-2">{Object.keys(FERIA).map((j) => <Puesto key={j} juego={j} disabled={elegido} onClick={async () => { setElegido(true); if (!await hacer('ELEGIR', { juego: j })) setElegido(false) }} />)}</div></>
}

function Marcas({ P, n }) {
  const dato = { carrera: (m) => segundos(m.ms), tiro: (m) => `${suma(m)} puntos`, batalla: (m) => `${cosas(m.golpes, 'golpe')}, ${cosas(m.bloqueos, 'bloqueo')}` }[P.juego]
  return <dl className="grid grid-cols-2 gap-2 text-center">{ROLES.map((r) => <div key={r} className="min-w-0 rounded-xl bg-[#d4af3730] px-2 py-2.5"><dt className="truncate font-bold">{n(r)}</dt><dd className="text-xl leading-tight tabular-nums">{P.marcas[r] ? dato(P.marcas[r]) : '…'}</dd></div>)}</dl>
}

// Posición de la otra persona entre un aviso y el siguiente: sigue avanzando a su último ritmo.
function seguidor(ref) {
  let d = 0, x = 1, t = null
  return (ahora) => {
    const r = ref.current; if (r?.d == null) return null
    const dt = t == null ? 1 : Math.min(0.1, Math.max(0, ahora - t)); t = ahora
    const meta = r.d + (r.v ?? 0) * Math.min(0.5, (performance.now() - r.visto) / 1000)
    d += (meta - d) * Math.min(1, dt * 8); x += (r.x - x) * Math.min(1, dt * 9)
    return { d, x }
  }
}
const repetir = (lista) => { let i = 0; return (t) => { if (!lista?.length) return null; while (i < lista.length - 1 && lista[i + 1][0] <= Math.max(0, t)) i++; return { d: lista[i][1], x: lista[i][2] } } }

export function Competencia({ P, rol, enLinea, hacer, vivo, n }) {
  const G = FERIA[P.juego], enEquipo = P.juego === 'batalla', pareja = otro(P.actor)
  const [jugando, setJugando] = useState(false)
  const [pendientes, setPendientes] = useState(null) // resultado que aún no se guarda
  const [guardando, setGuardando] = useState(false)
  const [avance, setAvance] = useState(0)
  const [puntosRival, setPuntosRival] = useState(null)
  const rival = useRef(null), rastros = useRef({}), dibujaRival = useRef(null)
  const listos = ROLES.every((r) => P.listos?.[r]), antes = useRef(listos)
  const yo = enLinea ? rol : [P.actor, pareja].find((r) => !P.marcas?.[r]) ?? P.actor
  useEffect(() => { for (const f of ['princesa', 'principe', 'dragon', 'palacio', 'nube1', 'nube2', 'nube3']) figura(f) }, [])
  useEffect(() => { if (enLinea && listos && !antes.current && !P.marcas?.[rol]) setJugando(true); antes.current = listos }, [listos])
  useEffect(() => enLinea ? vivo.oir((d) => {
    if (d.pid !== P.id || d.k !== 'feria') return
    const visto = performance.now(), a = rival.current, limpio = { visto }
    for (const k of ['d', 'x', 'golpes', 'fallos', 'escudo', 'hechizo']) if (Number.isFinite(d[k])) limpio[k] = d[k]
    if (a?.d != null && limpio.d != null && visto > a.visto) limpio.v = Math.min(16, Math.max(0, (limpio.d - a.d) / ((visto - a.visto) / 1000)))
    rival.current = limpio
    if (Array.isArray(d.puntos)) setPuntosRival(d.puntos.slice(0, 5).map((v) => Number(v) || 0))
    if (Number.isFinite(d.a)) setAvance(Math.min(100, Math.max(0, d.a)))
  }) : undefined, [enLinea, P.id])
  const emitir = useCallback((d) => { if (enLinea) vivo.emitir({ k: 'feria', pid: P.id, ...d }) }, [enLinea, P.id])

  const guardar = async (marcas) => {
    setPendientes(marcas); setGuardando(true)
    let bien = true
    for (const r of Object.keys(marcas)) bien = await hacer('MARCA', { marca: marcas[r] }, r) && bien
    setGuardando(false); if (bien) setPendientes(null)
  }
  const terminar = (marcas) => { setJugando(false); guardar(marcas) }
  const empezar = () => {
    rastros.current[yo] = []
    dibujaRival.current = enLinea ? seguidor(rival) : repetir(rastros.current[otro(yo)])
    setJugando(true)
  }
  if (P.fin) return P.marcas ? <Marcas P={P} n={n} /> : null
  if (jugando) {
    dibujaRival.current ??= enLinea ? seguidor(rival) : repetir(null)
    const comun = { id: P.id, n, emitir, alSalir: () => setJugando(false) }
    if (enEquipo) return <Batalla {...comun} actor={P.actor} otro={pareja} mios={enLinea ? [rol] : ROLES} rivalRef={rival} marcaRival={P.marcas?.[otro(rol)]} alTerminar={terminar} />
    if (P.juego === 'carrera') return <Carrera key={yo} {...comun} rol={yo} rivalEn={dibujaRival.current} rastro={enLinea ? null : rastros.current[yo]} alTerminar={(m) => terminar({ [yo]: m })} />
    return <Tiro key={yo} {...comun} rol={yo} puntosRival={enLinea ? puntosRival ?? P.marcas?.[otro(rol)]?.puntos : P.marcas?.[otro(yo)]?.puntos} alTerminar={(m) => terminar({ [yo]: m })} />
  }
  if (guardando) return <Espera2>Guardando el resultado…</Espera2>
  if (pendientes) return <><p className="text-lg leading-snug">No se pudo guardar el resultado. Revisa tu conexión.</p><Boton className="mt-3 w-full" onClick={() => guardar(pendientes)}>Guardar otra vez</Boton></>
  if (enLinea && P.marcas?.[rol]) return <><Marcas P={P} n={n} /><Espera2>{n(otro(rol))} sigue jugando{avance ? `: va al ${avance} %` : ''}…</Espera2></>
  const esperando = enLinea && G.aLaVez && P.listos?.[rol] && !listos
  return <>
    {!enLinea && P.marcas && <Marcas P={P} n={n} />}
    {!P.marcas && <p className="text-lg leading-snug">{REGLAS[P.juego]}</p>}
    {esperando ? <Espera2>Esperando a {n(otro(rol))}…</Espera2>
      : enLinea && G.aLaVez && !listos ? <Boton className="mt-3 w-full" onClick={() => hacer('LISTO')}>Estoy aquí, ¡empecemos!</Boton>
        : <Boton className="mt-3 w-full" onClick={empezar}>{enLinea ? 'Empezar' : enEquipo ? 'Empezar los dos' : `Turno de ${n(yo)}: empezar`}</Boton>}
    {!enLinea && enEquipo && <p className="mt-2 text-center leading-tight">{n('princesa')} usa los botones de la izquierda y {n('principe')} los de la derecha.</p>}
  </>
}

// Práctica libre desde el detalle de la casilla: no da puntos ni toca la partida.
export function Practicar({ rol, n }) {
  const [en, setEn] = useState(null), [marca, setMarca] = useState('')
  const vacio = useRef(null)
  const salir = () => setEn(null)
  const comun = en && { id: en.id, n, emitir: () => {}, alSalir: salir }
  const ver = (texto) => { setEn(null); setMarca(texto) }
  return <div className="mt-4 border-t border-[#a88422]/40 pt-3">
    <p className="font-bold leading-snug">Practicar, sin puntos</p>
    <div className="mt-2 flex gap-2">{['carrera', 'batalla', 'tiro'].map((j) => { const I = ICONOS[j]; return <button key={j} type="button" className="puesto min-w-0 flex-1 flex-col justify-center text-center!" onClick={() => { setMarca(''); setEn({ juego: j, id: `practica${Date.now()}` }) }}><I size={22} aria-hidden="true" /><b>{{ carrera: 'Carrera', batalla: 'Batalla', tiro: 'Tiro' }[j]}</b></button> })}</div>
    {marca && <p role="status" className="mt-2 text-center text-lg">{marca}</p>}
    {en?.juego === 'carrera' && <Carrera {...comun} rol={rol} alTerminar={(m) => ver(`Llegaste en ${segundos(m.ms)}.`)} />}
    {en?.juego === 'tiro' && <Tiro {...comun} rol={rol} alTerminar={(m) => ver(`Hiciste ${suma(m)} de 50 puntos.`)} />}
    {en?.juego === 'batalla' && <Batalla {...comun} actor={rol} otro={otro(rol)} mios={ROLES} rivalRef={vacio} alTerminar={(m) => ver(`${cosas(m.princesa.golpes + m.principe.golpes, 'golpe')} y ${cosas(m.princesa.bloqueos + m.principe.bloqueos, 'bloqueo')}.`)} />}
  </div>
}
