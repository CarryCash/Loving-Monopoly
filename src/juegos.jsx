// Juegos para dos dentro de una casilla.
import { Heart, Sparkles, Star, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { TABLERO } from './contenido.js'
import { limitar } from './mundo3d.jsx'
import { Boton, CAMPO, Icono, Titulo, Ventana } from './piezas.jsx'
import { ESTRELLAS, GOLPES, LATIDOS, otro, pregunta, ROLES, textoCarta, TINTA } from './reglas.js'
import { sonar } from './sonido.js'

/* ── Juegos para dos ── */
const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms))
const COLORES = ['#33241b', '#c22f3d', '#e08a2e', '#2f8f4e', '#2f5fb0']
const NOMBRE_COLOR = ['Café', 'Rojo', 'Naranja', 'Verde', 'Azul']
const Lienzo = ({ trazos, children, ...p }) => (
  <svg viewBox="0 0 1000 750" className="lienzo" {...p}>{trazos.map((t, i) => <polyline key={i} points={t.p.join(' ')} fill="none" stroke={COLORES[t.c] ?? COLORES[0]} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />)}{children}</svg>
)
const Espera2 = ({ children }) => <p role="status" className="mt-3 rounded-lg bg-[#d4af3730] p-2.5 text-center text-lg leading-snug">{children}</p>

function Conoces({ estado, P, rol, enLinea, hacer, n }) {
  const { q, opciones } = pregunta(estado, P)
  const dadas = P.respuestas ?? {}
  const [pasada, setPasada] = useState(false)
  const [mia, setMia] = useState(null)
  const quien = enLinea ? rol : dadas[P.actor] == null ? P.actor : otro(P.actor)
  const pareja = otro(quien)
  if (P.fin) return <><p className="font-cuento text-2xl leading-snug text-balance">{q}</p>
    <dl className="mt-3 grid grid-cols-2 gap-2.5">{[P.actor, otro(P.actor)].map((r) => <div key={r} className="rounded-xl bg-[#d4af3730] p-3 text-center"><dt className="truncate">{r === P.actor ? `${n(r)} eligió` : `${n(r)} pensó`}</dt><dd className="font-cuento text-xl leading-tight">{opciones[dadas[r]]}</dd></div>)}</dl></>
  if (!enLinea && quien !== P.actor && !pasada) return <><p className="text-lg">Listo. Ahora le toca a {n(quien)} adivinar lo que eligió {n(P.actor)}.</p><Boton className="mt-4 w-full" onClick={() => setPasada(true)}>Soy {n(quien)}, ya tengo la pantalla</Boton></>
  const elegida = enLinea ? dadas[rol] ?? mia : null
  return <>
    <p className="text-lg">{quien === P.actor ? <>Responde con tu verdad, <b>{n(quien)}</b>. {n(pareja)} intentará adivinarla.</> : <><b>{n(quien)}</b>, ¿qué crees que eligió {n(P.actor)}?</>}{!enLinea && quien === P.actor && ` Que ${n(pareja)} no mire.`}</p>
    <p className="mt-2 font-cuento text-2xl leading-snug text-balance">{q}</p>
    <div className="mt-3 grid grid-cols-2 gap-2">{opciones.map((o, k) => <button key={o} type="button" aria-pressed={elegida === k} disabled={elegida != null}
      onClick={async () => { if (enLinea) setMia(k); if (!await hacer('RESPONDER', { opcion: k }, quien)) setMia(null) }}
      className={`min-h-14 rounded-xl border-2 px-2.5 py-2 text-lg leading-tight ${elegida === k ? 'border-vino bg-vino font-bold text-pergamino' : 'border-[#a88422]/60 bg-white/70 enabled:hover:bg-[#d4af3740] disabled:opacity-60'}`}>{o}</button>)}</div>
    {enLinea && (elegida != null ? <Espera2>Esperando la respuesta de {n(pareja)}…</Espera2> : dadas[pareja] != null && <Espera2>{n(pareja)} ya respondió en secreto.</Espera2>)}
  </>
}

function Dibujo({ estado, P, rol, enLinea, hacer, vivo, n, pie }) {
  const soy = rol === P.actor, palabra = textoCarta(estado, P.carta)
  const [trazos, setTrazos] = useState(P.trazos ?? [])
  const [color, setColor] = useState(0)
  const [ver, setVer] = useState(enLinea)
  const [intento, setIntento] = useState('')
  const m = useRef({ trazos: P.trazos ?? [], rev: P.rev ?? 0, enviado: null, activo: null, reloj: 0, guarda: 0, montado: true }).current
  const mostrar = () => setTrazos([...m.trazos])

  // Quien dibuja: transmite los puntos nuevos en vivo y guarda el dibujo completo al levantar el dedo.
  const transmitir = () => {
    m.reloj = 0
    const i = m.trazos.length - 1, t = m.trazos[i]
    if (!t || !m.enviado) return
    const desde = m.enviado.i === i ? m.enviado.hasta : 0
    if (t.p.length > desde) vivo.emitir({ k: 'trazo', pid: P.id, rev: m.rev, i, c: t.c, desde, p: t.p.slice(desde) })
    m.enviado = { i, hasta: t.p.length }
  }
  const guardarDibujo = (en = 500) => {
    clearTimeout(m.guarda)
    m.guarda = setTimeout(async () => {
      const rev = m.rev
      const ok = await hacer('TRAZOS', () => ({ trazos: m.trazos, rev: m.rev }))
      if (m.montado && (!ok || rev !== m.rev) && m.activo == null) guardarDibujo(700)
    }, en)
  }
  useEffect(() => { m.montado = true; return () => { m.montado = false; clearTimeout(m.guarda); clearTimeout(m.reloj) } }, [])
  const lugar = (e) => { const b = e.currentTarget.getBoundingClientRect(); return [Math.round(limitar((e.clientX - b.left) / b.width) * 1000), Math.round(limitar((e.clientY - b.top) / b.height) * 750)] }
  const tinta = trazos.reduce((s, t) => s + t.p.length, 0), lleno = tinta >= TINTA - 4 || trazos.length >= 150
  const mover = {
    onPointerDown: (e) => {
      if (m.activo != null || lleno) return
      e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); m.activo = e.pointerId; clearTimeout(m.guarda)
      const [x, y] = lugar(e); m.trazos = [...m.trazos, { c: color, p: [x, y, x + 1, y] }]; m.rev += 1; m.enviado = { i: -1, hasta: 0 }; m.reloj ||= setTimeout(transmitir, 90); mostrar()
    },
    onPointerMove: (e) => {
      if (m.activo !== e.pointerId || lleno) return
      const [x, y] = lugar(e), t = m.trazos.at(-1)
      if (Math.hypot(x - t.p.at(-2), y - t.p.at(-1)) < 9) return
      m.trazos = [...m.trazos.slice(0, -1), { ...t, p: [...t.p, x, y] }]; m.rev += 1; m.reloj ||= setTimeout(transmitir, 90); mostrar()
    },
    onPointerUp: (e) => { if (m.activo !== e.pointerId) return; m.activo = null; clearTimeout(m.reloj); transmitir(); guardarDibujo() },
    onPointerCancel: (e) => { if (m.activo !== e.pointerId) return; m.activo = null; clearTimeout(m.reloj); transmitir(); guardarDibujo() },
  }
  const recortar = (largo) => { m.trazos = m.trazos.slice(0, largo); m.rev += 1; m.enviado = null; vivo.emitir({ k: 'corte', pid: P.id, rev: m.rev, largo }); mostrar(); guardarDibujo() }

  // Quien adivina: recibe los trazos en vivo; lo guardado corrige cualquier tramo perdido.
  useEffect(() => {
    if (soy && enLinea && !P.fin) return
    if ((P.rev ?? 0) >= m.rev && P.trazos) { m.trazos = P.trazos; m.rev = P.rev ?? 0; mostrar() }
  }, [P.rev, P.trazos?.length, P.fin])
  useEffect(() => {
    if (soy || !enLinea) return
    return vivo.oir((d) => {
      if (d.pid !== P.id || !(d.rev > m.rev)) return
      if (d.k === 'corte') m.trazos = m.trazos.slice(0, d.largo)
      else if (d.k === 'trazo' && Array.isArray(d.p)) { const c = [...m.trazos]; if (d.i > c.length) return; c[d.i] = { c: d.c, p: [...(c[d.i]?.p.slice(0, d.desde) ?? []), ...d.p] }; m.trazos = c }
      else return
      m.rev = d.rev; mostrar()
    })
  }, [soy, enLinea, P.id])

  const intentos = P.intentos ?? []
  if (P.fin) return <div className="mx-auto max-w-80 bajo:max-w-56"><Lienzo trazos={trazos} role="img" aria-label={`Dibujo de ${palabra}`} /></div>
  return (
    <div className="grid gap-3 bajo:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] bajo:items-start">
      <Lienzo trazos={trazos} role="img" aria-label={soy ? 'Hoja para dibujar con el dedo' : `Dibujo de ${n(P.actor)}`} {...(soy ? { ...mover, style: { cursor: 'crosshair', touchAction: 'none' } } : {})}>
        {!trazos.length && <text x="500" y="390" textAnchor="middle" fontSize="46" fill="#6a5647" className="pointer-events-none font-cuento italic">{soy ? 'Dibuja aquí con el dedo' : `${n(P.actor)} está por dibujar…`}</text>}
      </Lienzo>
      <div className="min-w-0 space-y-2.5">
        {soy ? <>
          <div className="flex items-center justify-between gap-1" role="group" aria-label="Pinceles">
            {COLORES.map((c, k) => <button key={c} type="button" aria-label={NOMBRE_COLOR[k]} aria-pressed={color === k} onClick={() => setColor(k)} className={`size-9 shrink-0 rounded-full border-2 border-white shadow ${color === k ? 'ring-3 ring-oro' : ''}`} style={{ background: c }} />)}
            <Icono icono={Undo2} etiqueta="Deshacer" disabled={!trazos.length} onClick={() => recortar(m.trazos.length - 1)} className="hover:bg-black/10! disabled:opacity-40" />
            <Icono icono={Trash2} etiqueta="Borrar todo" disabled={!trazos.length} onClick={() => recortar(0)} className="hover:bg-black/10! disabled:opacity-40" />
          </div>
          {lleno && <p className="text-center">Se acabó la tinta. Borra algo para seguir.</p>}
          <button type="button" onClick={() => setVer((v) => !v)} className="min-h-11 w-full rounded-lg bg-[#d4af3738] px-3 py-1.5 text-center text-lg leading-tight">{ver ? <>Dibuja: <b className="font-cuento text-2xl">{palabra}</b>{!enLinea && ' (toca para tapar)'}</> : `Ver la palabra. Que ${n(otro(rol))} no mire.`}</button>
          {enLinea && intentos.length > 0 && <p role="status" className="text-center leading-tight">{n(otro(rol))} dice: <b>{intentos.at(-1)}</b></p>}
          <Boton className="w-full" disabled={!trazos.length} onClick={() => { clearTimeout(m.guarda); hacer('LISTO', () => ({ trazos: m.trazos })) }}>¡{n(otro(rol))} adivinó!</Boton>
        </> : <>
          <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); const t = intento; if (t.trim()) { setIntento(''); if (!await hacer('ADIVINAR', { texto: t })) setIntento(t) } }}>
            <input aria-label="¿Qué es?" placeholder="¿Qué es?" className={CAMPO} maxLength={40} autoComplete="off" value={intento} onChange={(e) => setIntento(e.target.value)} />
            <Boton type="submit" disabled={!intento.trim()}>Decir</Boton>
          </form>
          {intentos.length > 0 && <p role="status" className="text-center leading-tight">Intentos: {intentos.join(', ')}</p>}
        </>}
        {pie}
      </div>
    </div>
  )
}

// Botón que cuenta toques, con pulso en vivo. Sirve con dedo, mouse y teclado.
function Toque({ alTocar, className = '', pulso, etiqueta, children, disabled }) {
  return <button type="button" aria-label={etiqueta} disabled={disabled} className={`toque ${className}`} onPointerDown={(e) => { e.preventDefault(); alTocar() }} onKeyDown={(e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); alTocar() } }}><span key={pulso} className="pum">{children}</span></button>
}
const Puntos = ({ van, de }) => <span className="mt-1.5 flex justify-center gap-1" aria-hidden="true">{Array.from({ length: de }, (_, k) => <i key={k} className={`size-2 rounded-full ${k < van ? 'bg-vino' : 'bg-black/20'}`} />)}</span>

// Los dos tocan: en línea cada quien ve el pulso del otro; en una pantalla hay un botón para cada persona.
function useToques({ P, rol, enLinea, vivo, tope, alCompletar, ritmo }) {
  const [van, setVan] = useState({ princesa: 0, principe: 0 })
  const m = useRef({ princesa: [], principe: [], hecho: {} }).current
  const poner = (r, k) => setVan((v) => ({ ...v, [r]: k }))
  useEffect(() => enLinea ? vivo.oir((d) => { if (d.pid === P.id && d.k === 'toque') poner(otro(rol), limitar(+d.van || 0, 0, tope)) }) : undefined, [enLinea, P.id, rol])
  const tocar = async (r) => {
    if (m.hecho[r]) return
    const t = performance.now(), l = m[r]
    if (l.length && t - l.at(-1) < (ritmo ? 150 : 60)) return
    if (ritmo && l.length && t - l.at(-1) > 2600) l.length = 0
    l.push(t)
    const k = ritmo ? l.length - 1 : l.length
    poner(r, k); sonar('paso'); navigator.vibrate?.(18)
    if (enLinea) vivo.emitir({ k: 'toque', pid: P.id, van: k })
    if (k < tope) return
    m.hecho[r] = true
    const pasos = l.slice(1).map((x, i) => x - l[i]).sort((a, b) => a - b)
    if (!await alCompletar(r, pasos[Math.floor(pasos.length / 2)])) { m.hecho[r] = false; l.length = 0; poner(r, 0) }
  }
  return [van, tocar]
}

function Latidos({ P, rol, enLinea, hacer, vivo, n }) {
  const [van, tocar] = useToques({ P, rol, enLinea, vivo, tope: LATIDOS, ritmo: true, alCompletar: (r, ms) => hacer('RITMO', { ms }, r) })
  const listo = (r) => P.ritmos?.[r] != null
  if (P.fin) return <div className="text-center"><p className="font-cuento text-6xl text-vino tabular-nums">{P.sincronia} %</p><div className="mx-auto mt-2 h-3 max-w-72 overflow-hidden rounded-full bg-black/15"><div className="h-full rounded-full bg-vino" style={{ width: `${P.sincronia}%` }} /></div></div>
  return <>
    <p className="text-lg leading-snug">Toquen su corazón al mismo ritmo, como si fuera uno solo. {enLinea ? 'Cuenten juntos en la llamada.' : 'Cada quien toca el suyo.'}</p>
    <div className="mt-3 grid grid-cols-2 gap-3">{(enLinea ? [rol, otro(rol)] : ROLES).map((r) => {
      const mio = !enLinea || r === rol, k = listo(r) ? LATIDOS : van[r]
      return <div key={r} className="min-w-0 text-center">
        <Toque etiqueta={`Corazón de ${n(r)}`} disabled={!mio || listo(r)} pulso={k} alTocar={() => tocar(r)} className={mio ? '' : 'ajeno'}><Heart className="size-20 bajo:size-16" fill="currentColor" style={{ color: r === 'princesa' ? '#c22f3d' : '#2f5fb0' }} /></Toque>
        <Puntos van={k} de={LATIDOS} /><p className="mt-1 truncate leading-tight">{listo(r) ? `${n(r)}: listo` : enLinea && r === rol ? 'Toca aquí' : n(r)}</p></div>
    })}</div>
    {enLinea && listo(rol) && <Espera2>Esperando los latidos de {n(otro(rol))}…</Espera2>}
  </>
}

const Visitante = ({ n }) => <img src={`/figuras/${n}.webp`} alt="" className="mx-auto my-2 h-28 shrink-0 bajo:my-0 bajo:h-12" />

function Dragon({ lado, P, rol, enLinea, hacer, vivo, n }) {
  const [van, tocar] = useToques({ P, rol, enLinea, vivo, tope: GOLPES, alCompletar: (r) => hacer('GOLPES', {}, r) })
  const k = (r) => P.golpes?.[r] ?? van[r], vida = GOLPES * 2 - k('princesa') - k('principe')
  if (P.fin) return lado ? null : <Visitante n="dragon" />
  return <>
    <div className="bajo:flex bajo:items-center bajo:gap-3"><p className="text-lg leading-snug">Este dragón cuida la distancia y nadie puede vencerlo a solas. ¡Lancen hechizos los dos!</p>{!lado && <Visitante n="dragon" />}</div>
    <div className="mt-2 text-center">
      <div className="mx-auto mt-2 h-3.5 max-w-72 overflow-hidden rounded-full bg-black/15" role="progressbar" aria-label="Vida del dragón" aria-valuenow={vida} aria-valuemin={0} aria-valuemax={GOLPES * 2}><div className="h-full rounded-full bg-vino" style={{ width: `${vida / GOLPES * 50}%` }} /></div></div>
    <div className="mt-3 grid grid-cols-2 gap-3">{(enLinea ? [rol, otro(rol)] : ROLES).map((r) => { const mio = !enLinea || r === rol, ya = k(r) >= GOLPES
      return mio ? <Toque key={r} etiqueta={`Hechizo de ${n(r)}`} disabled={ya} pulso={k(r)} alTocar={() => tocar(r)} className="hechizo"><Sparkles className="mx-auto size-7" /><span className="block truncate font-bold">{ya ? '¡Listo!' : enLinea ? '¡Hechizo!' : n(r)}</span><span className="tabular-nums">{k(r)} de {GOLPES}</span></Toque>
        : <div key={r} className="hechizo ajeno grid place-content-center text-center"><span className="block truncate font-bold">{n(r)}</span><span className="tabular-nums">{k(r)} de {GOLPES}</span></div> })}</div>
  </>
}

function Estrellas({ P, rol, hacer, n }) {
  const [paso, setPaso] = useState(-1) // -1 sin empezar; ESTRELLAS al terminar
  const [cuantas, setCuantas] = useState(0)
  const [hay, setHay] = useState(false)
  const lugares = useMemo(() => Array.from({ length: ESTRELLAS }, () => [8 + Math.random() * 74, 6 + Math.random() * 62]), [])
  useEffect(() => { if (paso < 0 || paso >= ESTRELLAS) return; setHay(true); const t = setTimeout(() => setPaso(paso + 1), 1000); return () => clearTimeout(t) }, [paso])
  if (P.fin) return <p className="text-center text-6xl" aria-hidden="true">🌠</p>
  if (rol !== P.actor) return <Espera2>{n(P.actor)} está atrapando estrellas para los dos reinos…</Espera2>
  if (paso < 0) return <><p className="text-lg leading-snug">¡Llueven estrellas! Toca todas las que puedas. Cada una da 5 ✨ a cada reino.</p><Boton className="mt-4 w-full" onClick={() => setPaso(0)}>Atrapar estrellas</Boton></>
  if (paso >= ESTRELLAS) return <><p className="text-center text-lg">Atrapaste <b>{cuantas}</b> de {ESTRELLAS}.</p><Boton className="mt-3 w-full" onClick={() => hacer('ATRAPAR', { cuantas })}>Repartir estrellas</Boton></>
  const [x, y] = lugares[paso]
  return <><div className="cielito">{hay && <button key={paso} type="button" aria-label="Estrella" onPointerDown={(e) => { e.preventDefault(); setHay(false); setCuantas((k) => k + 1); sonar('moneda') }} onKeyDown={(e) => { if (e.key === 'Enter') { setHay(false); setCuantas((k) => k + 1) } }} style={{ left: `${x}%`, top: `${y}%` }}><Star size={40} fill="#ffe08a" color="#fff6d0" /></button>}</div><p className="mt-2 text-center text-lg tabular-nums">{cuantas} atrapadas, quedan {ESTRELLAS - paso - 1}</p></>
}

function Beso({ lado, estado, P, rol, enLinea, hacer, n }) {
  if (P.fin) return lado ? <p className="text-center text-5xl" aria-hidden="true">💋</p> : <Visitante n="mapache" />
  return <>
    {!lado && <Visitante n="mapache" />}
    <p className="text-lg leading-snug">Este mapache ladrón se llevó un beso de {n(P.actor)}. {enLinea ? `Para recuperarlo, ${n(P.actor)} debe mandar uno a la cámara.` : `Para recuperarlo, ${n(P.actor)} debe darle uno de verdad a ${n(otro(P.actor))}.`}</p>
    {rol === P.actor ? <div className="mt-4 space-y-2.5"><Boton className="w-full" onClick={() => hacer('SI')}>Beso recuperado. +40 ✨</Boton><Boton estilo="claro" className="w-full" onClick={() => hacer('PAGAR')}>Dejar que escape (−{Math.min(30, estado.jugadores[rol].polvo)} ✨)</Boton></div>
      : <Espera2>¡Prepárate para recibir un beso!</Espera2>}
  </>
}

const TITULO_SORPRESA = ['Lluvia de estrellas', 'Ladrón de besos', 'El dragón de la distancia']
export function Juego({ lado, juego, rol, alCerrar }) {
  const { estado, enviar, error, sala, vivo } = juego
  const P = estado.pendiente, enLinea = sala.modo === 'linea', soy = rol === P.actor
  const n = (r) => estado.jugadores[r].nombre
  const c = TABLERO.find((x) => x.tipo === P.tipo), I = c.icono
  const sorpresa = P.tipo === 'sorpresa' ? +P.carta.split(':')[1] : null
  const abierto = useRef(true)
  useEffect(() => { abierto.current = true; return () => { abierto.current = false } }, [])
  // Si justo se está guardando otra cosa, insiste un momento para no perder el toque.
  const hacer = async (tipo, extra = {}, por = rol) => {
    for (let k = 0; k < 12; k++) {
      if (await enviar({ tipo, por, pid: P.id, ...(typeof extra === 'function' ? extra() : extra) })) return true
      if (!abierto.current) return false
      await pausa(220)
    }
    return false
  }
  const Pieza = P.tipo === 'sorpresa' ? [Estrellas, Beso, Dragon][sorpresa] ?? Beso : { conoces: Conoces, dibujo: Dibujo, latidos: Latidos }[P.tipo]
  const titulo = sorpresa == null ? c.nombre : TITULO_SORPRESA[sorpresa]
  const cambiar = ['conoces', 'dibujo'].includes(P.tipo) && !P.cambiada && !Object.keys(P.respuestas ?? {}).length
  const pie = !P.fin && soy && sorpresa !== 1 && <div className="mt-3 flex gap-2">{cambiar && <Boton estilo="claro" className="min-w-0 flex-1 px-2!" onClick={() => hacer('CAMBIAR')}>{P.tipo === 'dibujo' ? 'Otra palabra' : 'Otra pregunta'}</Boton>}<Boton estilo="claro" className="min-w-0 flex-1 px-2!" onClick={() => hacer('NO')}>Saltar</Boton></div>
  return (
    <Ventana carta lado={lado && P.tipo !== 'dibujo'} titulo={titulo} ancho={P.tipo === 'dibujo' ? 'max-w-lg bajo:max-w-3xl' : 'max-w-md'} alCerrar={alCerrar} cerrar="Ver el tablero">
      <div className="mb-3 flex items-center gap-3 pr-10 bajo:mb-2">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-vino text-[#f3d77f] ring-2 ring-oro ring-offset-2 ring-offset-pergamino bajo:size-9"><I size={22} aria-hidden="true" /></span>
        <div className="min-w-0"><Titulo className="text-2xl!">{titulo}</Titulo><p className="text-base leading-tight">Turno de {n(P.actor)}, juegan los dos</p></div>
      </div>
      <Pieza key={P.id} {...{ lado, estado, P, rol, enLinea, hacer, vivo, n, pie }} />
      {P.fin && <div className="mt-3 text-center" role="status"><p className="font-cuento text-2xl leading-tight text-balance">{P.fin.texto}</p>
        <p className="mt-1 text-lg font-bold">{P.fin.monto ? `+${P.fin.monto} ✨ para cada reino${P.fin.piedra ? ' y una piedra de luz' : ''}` : 'Nadie pierde puntos.'}</p></div>}
      {error && <p role="alert" className="mt-3 text-center font-bold text-vino">{error}</p>}
      {P.fin ? soy ? <Boton className="mt-4 w-full" onClick={() => hacer('SEGUIR')}>Seguir la aventura</Boton> : <Espera2>{n(P.actor)} continúa cuando estén listos.</Espera2>
        : P.tipo !== 'dibujo' && pie}
    </Ventana>
  )
}
