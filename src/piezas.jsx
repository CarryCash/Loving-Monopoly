// Piezas visuales compartidas.
import { Crown, Gift, Heart, Star, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { INICIO, META, NIVELES, PIEDRAS, RONDAS, TABLERO } from './contenido.js'
import { costoMejora, invertido, renta, riqueza, ROLES } from './reglas.js'

export const calmado = () => document.documentElement.classList.contains('calma')

export function Cielo() {
  const estrellas = useMemo(() => Array.from({ length: 90 }, (_, i) => ({ x: (i * 61.8) % 100, y: (i * 37.7 + (i % 7) * 9) % 100, r: 0.5 + (i % 4) * 0.35, d: (i % 9) * 0.6 })), [])
  return (
    <div className="cielo" aria-hidden="true">
      <svg width="100%" height="100%">{estrellas.map((e, i) => <circle key={i} cx={`${e.x}%`} cy={`${e.y}%`} r={e.r} fill={i % 5 ? '#fff' : '#ffe08a'} opacity=".8" style={{ animationDelay: `${e.d}s` }} />)}</svg>
      {[[-14, 58, 70], [48, 66, 78], [8, 80, 90], [62, 4, 42], [-18, 16, 40]].map(([x, y, w], i) => <img key={i} src={`/figuras/nube${1 + (i % 3)}.webp`} alt="" className="deriva" style={{ left: `${x}%`, top: `${y}%`, width: `max(${w}vw, ${w * 7}px)`, animationDelay: `${i * -7}s` }} />)}
    </div>
  )
}

export const ESTILOS = {
  oro: 'bg-gradient-to-b from-[#f0d274] to-[#c79a2b] text-[#2c1a0c] border-[#fbe9a8] hover:brightness-110 shadow-md',
  vino: 'bg-vino text-pergamino border-[#a4495f] hover:brightness-125',
  claro: 'bg-transparent text-tinta border-[#a88422] hover:bg-[#d4af3726]',
  noche: 'bg-noche2/80 text-pergamino border-oro/50 hover:bg-[#2a3a66]',
}
export const Boton = ({ estilo = 'oro', className = '', icono: I, children, ...p }) => (
  <button type="button" {...p} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 py-2 text-lg font-bold leading-tight transition disabled:opacity-45 ${ESTILOS[estilo]} ${className}`}>
    {I && <I size={19} className="shrink-0" aria-hidden="true" />}{children}
  </button>
)
export const Icono = ({ icono: I, etiqueta, className = '', ...p }) => (
  <button type="button" aria-label={etiqueta} title={etiqueta} {...p} className={`grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-white/10 ${className}`}><I size={21} aria-hidden="true" /></button>
)
export const CAMPO = 'w-full rounded-lg border border-[#a88422] bg-white/80 px-3 py-2.5 text-lg text-tinta placeholder:text-[#7d6b58]'

// `lado`: panel junto a la escena 3D, que sigue viva y se puede girar mientras se lee.
export function Ventana({ titulo, alCerrar, carta, lado, ancho = 'max-w-md', cerrar = 'Cerrar', children }) {
  const ref = useRef(null)
  useEffect(() => { const d = ref.current; if (lado) d.show(); else d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className={`${carta ? 'carta' : ''} ${lado ? 'lado' : ''}`} aria-label={titulo} onCancel={(e) => { e.preventDefault(); alCerrar() }} onKeyDown={(e) => { if (lado && e.key === 'Escape') alCerrar() }}>
      <div className={`pergamino marco relative w-[calc(100vw-24px)] ${ancho} ${lado ? 'max-h-[64dvh] lg:max-h-[88dvh]' : 'max-h-[88dvh]'} overflow-y-auto rounded-2xl p-6 pt-7 shadow-2xl`}>
        <Icono icono={X} etiqueta={cerrar} onClick={alCerrar} className="absolute! right-2 top-2 z-10 hover:bg-black/10!" />
        {children}
      </div>
    </dialog>
  )
}
export const Titulo = ({ children, className = '' }) => <h2 className={`font-cuento text-[1.75rem] leading-tight text-balance ${className}`}>{children}</h2>

export const CARAS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }
const GIRO = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] }
const LADO = { 1: 'rotateY(0deg)', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' }
export function Dado({ valor, vueltas }) {
  const [x, y] = GIRO[valor]
  return (
    <div className="dado" aria-hidden="true">
      <div className="cubo" style={{ transform: `translateZ(calc(var(--d) / -2)) rotateX(${x + vueltas * 360}deg) rotateY(${y + vueltas * 720}deg)` }}>
        {Object.entries(CARAS).map(([n, puntos]) => (
          <div key={n} className="cara" style={{ transform: `${LADO[n]} translateZ(calc(var(--d) / 2))` }}>
            {Array.from({ length: 9 }, (_, i) => (puntos.includes(i + 1) ? <i key={i} /> : <span key={i} />))}
          </div>
        ))}
      </div>
    </div>
  )
}

// El puente: cada piedra acerca a los dos personajes hacia el centro.
export const ORDEN = [0, 9, 1, 8, 2, 7, 3, 6, 4, 5]
const punto = (t) => ({ x: 62 + 276 * t, y: 196 - 150 * t * (1 - t) })
function Puente({ piedras, cuadrado, className = '' }) {
  const n = Math.min(piedras, PIEDRAS)
  const completo = n >= PIEDRAS
  const luz = new Set(ORDEN.slice(0, n))
  const tP = completo ? 0.43 : Math.ceil(n / 2) * 0.078 - 0.03
  const tR = completo ? 0.57 : 1.03 - Math.floor(n / 2) * 0.078
  const persona = (r, t) => {
    const p = punto(t)
    return <g className="caminante" style={{ transform: `translate(${p.x - 32}px, ${p.y - 86}px)` }}><image href={`/figuras/${r}.webp`} width="64" height="88" preserveAspectRatio="xMidYMax meet" /></g>
  }
  const castillo = (x, color, techo) => (
    <g transform={`translate(${x} 0)`} fill={color}>
      <path d="M0 340V150h14v-10h8v10h14v-34h8v-8h8v8h8v34h16v190Z" /><path d="m-3 152 13-34 13 34Zm33-40 18-46 18 46Zm26 40 12-30 12 30Z" fill={techo} />
      <g fill="#ffd977"><rect x="6" y="168" width="7" height="12" rx="3.500" /><rect x="44" y="130" width="8" height="13" rx="4" /><rect x="60" y="172" width="7" height="12" rx="3.500" /><rect x="28" y="188" width="7" height="12" rx="3.500" /></g>
    </g>
  )
  return (
    <svg viewBox={cuadrado ? '0 -62 400 400' : '0 0 400 270'} preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={completo ? 'El puente está completo: los dos se han reencontrado' : `Puente del Reencuentro: ${n} de ${PIEDRAS} piedras encendidas`}>
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1430" /><stop offset=".7" stopColor={completo ? '#6b3a4f' : '#26305c'} /><stop offset="1" stopColor={completo ? '#c9755c' : '#3a3560'} /></linearGradient>
        <radialGradient id="niebla"><stop offset="0" stopColor="#e6e6f2" stopOpacity=".85" /><stop offset=".55" stopColor="#c9cce2" stopOpacity=".45" /><stop offset="1" stopColor="#c9cce2" stopOpacity="0" /></radialGradient>
        <radialGradient id="luna"><stop offset="0" stopColor="#fff3c4" /><stop offset=".35" stopColor="#ffe9a3" stopOpacity=".5" /><stop offset="1" stopColor="#ffe9a3" stopOpacity="0" /></radialGradient>
      </defs>
      <rect y="-62" width="400" height="332" fill="url(#cielo)" />
      <circle cx="200" cy="58" r="60" fill="url(#luna)" /><circle cx="200" cy="58" r="17" fill="#fff0bd" />
      <g fill="#ffe9a8" stroke="#ffe9a8" strokeWidth=".6"><path d="m95 40 28 18 22-12 20 26M250 34l26 14 8 24 32-8" fill="none" opacity=".4" />{[[95, 40], [123, 58], [145, 46], [165, 72], [250, 34], [276, 48], [284, 72], [316, 64]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" />)}</g>
      <path d="M0 236q50-9 100 0t100 0 100 0 100 0v34H0Z" fill="#17264f" /><path d="M0 248q40-7 80 0t80 0 80 0 80 0 80 0v92H0Z" fill="#101c3d" />
      {castillo(-6, '#4a1826', '#8c2f45')}{castillo(330, '#1c2c5c', '#3b5aa8')}
      <path d="M46 214Q200 116 354 214v18h-26q-16-34-40-34t-38 34h-14q-14-46-36-46t-36 46h-14q-14-34-38-34t-40 34H46Z" fill="#4c4668" stroke="#2c2847" strokeWidth="2" />
      {Array.from({ length: PIEDRAS }, (_, i) => { const p = punto((i + 0.5) / PIEDRAS); const ang = Math.atan2(-150 * (1 - 2 * ((i + 0.5) / PIEDRAS)), 276) * 57.3; return <rect key={i} className={`piedra ${luz.has(i) ? 'luz' : ''}`} x={p.x - 13} y={p.y - 2} width="26" height="13" rx="4" transform={`rotate(${ang} ${p.x} ${p.y})`} fill="#6f6a8c" stroke="#3b3658" strokeWidth="1.500" /> })}
      {persona('princesa', tP)}{persona('principe', tR)}
      <g className="bruma" opacity={completo ? 0 : 0.95 - n * 0.075}>
        {[[200, 150, 85, 48], [160, 190, 90, 38], [245, 185, 90, 40], [200, 222, 150, 34], [120, 226, 100, 26], [290, 228, 100, 26]].map(([x, y, a, b], i) => <ellipse key={i} cx={x} cy={y} rx={a} ry={b} fill="url(#niebla)" />)}
      </g>
      {completo && <path transform="translate(0 -21)" d="M200 74c-7-11-23-4-17 8 4 8 17 16 17 16s13-8 17-16c6-12-10-19-17-8Z" fill="#e07a5f" stroke="#ffe08a" strokeWidth="1.500" />}
    </svg>
  )
}

// Casilla → celda de la cuadrícula 6×6. La Salida está abajo a la derecha y se avanza hacia la izquierda.
export const celda = (i) => (i <= 5 ? [5, 5 - i] : i <= 10 ? [10 - i, 0] : i <= 15 ? [0, i - 10] : [i - 15, 5])
const borde = (n) => ((n === 0 ? 0 : n === 6 ? 6.5 : n + 0.25) / 6.5) * 100
export const COLOR = { princesa: '#e07a5f', principe: '#2f4a8a' }

export function Tablero({ estado, pos, tirando, vueltas, alTocar }) {
  const juntos = pos.princesa === pos.principe
  return (
    <div className="tablero @container relative aspect-square w-full rounded-xl p-[2%]">
      <div className="relative size-full">
        <div className="grid size-full gap-[3px]" style={{ gridTemplate: '1.25fr repeat(4, 1fr) 1.25fr / 1.25fr repeat(4, 1fr) 1.25fr' }}>
          {TABLERO.map((c, i) => {
            const [f, col] = celda(i)
            const p = estado.planes[i]
            const I = c.icono
            return (
              <button key={i} type="button" onClick={() => alTocar(i)} style={{ gridArea: `${f + 1} / ${col + 1}` }}
                aria-label={`${c.nombre}${p ? `, de ${estado.jugadores[p.de].nombre}, ${NIVELES[p.nivel]}` : c.precio ? `, ${c.precio} de polvo` : ''}`}
                className={`casilla ${i % 5 ? '' : 'esquina'} relative flex min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden rounded-[5px] px-0.5 pb-0.5 text-center`}>
                {c.reino && <span className="absolute inset-x-0 top-0 h-[14%]" style={{ background: COLOR_REINO[c.reino] }} />}
                {p && <span className="absolute inset-x-0 bottom-0 flex h-[24%] items-center justify-center gap-px text-white" style={{ background: COLOR[p.de] }}>{p.nivel ? <Casitas nivel={p.nivel} className="h-[clamp(11px,2.6cqw,20px)]" /> : <Crown className="h-[70%] w-auto" strokeWidth={2.4} />}</span>}
                <I className={`${i % 5 ? 'size-[34%] @min-[560px]:size-[27%]' : 'size-[38%]'} ${p ? '-mt-[8%]' : c.precio ? 'mt-[8%]' : ''} shrink-0 ${c.reino === 'espejo' ? 'text-[#2f4a8a]' : 'text-vino'}`} strokeWidth={1.6} />
                <span className="hidden w-full font-cuento text-[clamp(11px,1.95cqw,16px)] leading-[1.02] @min-[560px]:block">{c.nombre}</span>
                {c.precio && !p && <span className="text-[clamp(11px,1.7cqw,14px)] font-bold leading-none tabular-nums">{c.precio}</span>}
              </button>
            )
          })}
          <div className="relative overflow-hidden rounded-lg border border-oro/60" style={{ gridArea: '2 / 2 / 6 / 6' }}>
            <Puente cuadrado piedras={estado.piedras} className="absolute inset-0 size-full" />
            {estado.tirada && <div className="absolute inset-x-0 bottom-[4%] flex justify-center gap-[4%]" style={{ '--d': 'clamp(26px, 8.5cqw, 58px)' }}><Dado valor={estado.tirada.dados[0]} vueltas={vueltas} /><Dado valor={estado.tirada.dados[1]} vueltas={-vueltas} /></div>}
          </div>
        </div>
        {ROLES.map((r) => {
          const [f, col] = celda(pos[r])
          const x = (borde(col) + borde(col + 1)) / 2 + (juntos ? (r === 'princesa' ? -3.6 : 3.6) : 0)
          return (
            <div key={r} className={`ficha ${estado.fase === 'juego' && estado.turno === r ? 'turno' : ''}`} style={{ left: `${x}%`, top: `${borde(f + 1) - 0.6}%`, width: '10.5%', zIndex: 5 + f }}>
              <div key={`${pos[r]}-${tirando}`} className="salto"><img src={`/figuras/${r}-ficha.webp`} alt={`Ficha de ${estado.jugadores[r].nombre}`} className="block w-full" /></div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function Retrato({ rol, className = 'size-14' }) {
  return <span className={`${className} block shrink-0 overflow-hidden rounded-full border-2 border-oro bg-gradient-to-b from-[#3b4d85] to-noche2`}><img src={`/figuras/${rol}.webp`} alt="" className="w-full scale-[1.5] origin-[52%_2%]" /></span>
}

// Piezas como las del Monopoly: casitas, hotel, escrituras y billetes.
export function Casitas({ nivel, className = 'h-5' }) {
  if (!nivel) return null
  if (nivel === 3) return <svg viewBox="0 0 34 24" className={`${className} inline-block w-auto`} aria-hidden="true"><path d="M2 10 8 3h18l6 7v13H2Z" fill="#c22f3d" stroke="#6d1420" strokeWidth="1.500" strokeLinejoin="round" /><path d="M2 10h30" stroke="#6d1420" strokeWidth="1.500" /><path d="M7 13h4v4H7zm8 0h4v10h-4zm8 0h4v4h-4z" fill="#ffe08a" /></svg>
  return <span className="inline-flex gap-0.5" aria-hidden="true">{Array.from({ length: nivel }, (_, k) => <svg key={k} viewBox="0 0 24 24" className={`${className} w-auto`}><path d="M3 11 12 3l9 8v12H3Z" fill="#2f8f4e" stroke="#164d28" strokeWidth="1.500" strokeLinejoin="round" /><path d="M10 15h4v8h-4z" fill="#ffe08a" /></svg>)}</span>
}
const COLOR_REINO = { espejo: '#3f5fae', promesa: '#8c2f45' }

export function Escritura({ estado, i, mini, className = '' }) {
  const c = TABLERO[i], p = estado.planes[i]
  const banda = <div className="escritura-banda" style={{ background: COLOR_REINO[c.reino] }}>{!mini && <p className="text-sm leading-tight">Escritura de dominio</p>}<h3 className={`font-cuento leading-tight text-balance ${mini ? 'text-lg' : 'text-2xl'}`}>{c.nombre}</h3></div>
  if (mini) return <div className={`escritura ${className}`}>{banda}<div className="flex items-center justify-between gap-2 px-2 py-1.5"><span className="flex h-5 items-center">{p?.nivel ? <Casitas nivel={p.nivel} /> : 'Terreno'}</span><b className="tabular-nums">{renta(i, p?.nivel ?? 0)} ✨</b></div></div>
  return (
    <div className={`escritura ${className}`}>
      {banda}
      <table className="w-full leading-tight"><caption className="sr-only">Pago al caer aquí</caption><tbody>{NIVELES.map((n, k) => (
        <tr key={n} className={p?.nivel === k ? 'bg-[#d4af3755] font-bold' : ''}><th scope="row" className="py-1 pl-3 text-left font-[inherit]"><span className="inline-flex items-center gap-2">{n}<Casitas nivel={k} /></span></th><td className="pr-3 text-right font-bold tabular-nums">{renta(i, k)} ✨</td></tr>
      ))}</tbody></table>
      <p className="mx-3 mt-1 border-t border-[#33241b55] py-1.5 text-center text-base leading-tight">{p ? `De ${estado.jugadores[p.de].nombre}` : `Precio: ${c.precio} ✨`}. Construir cuesta {costoMejora(i)} ✨</p>
    </div>
  )
}

const signo = (m) => `${m > 0 ? '+' : '−'}${Math.abs(m).toLocaleString('es')} ✨`
export const Billete = ({ m, nombre }) => (
  <li className={`billete ${m.monto > 0 ? 'entra' : 'sale'}`}><span className="shrink-0 whitespace-nowrap text-2xl font-bold tabular-nums">{signo(m.monto)}</span><span className="min-w-0 leading-tight"><b className="block truncate">{nombre}</b>{m.motivo}</span></li>
)

// Bienes de cada reino: fortuna, escrituras y cada movimiento de puntos.
export function Bienes({ estado, rol, propio, alCerrar }) {
  const escondidos = propio ? (estado.regalos ?? []).filter((g) => g.de === rol).length : 0
  const j = estado.jugadores[rol]
  const mias = Object.keys(estado.planes).filter((i) => estado.planes[i].de === rol)
  const cuentas = (estado.cuentas ?? []).filter((m) => m.r === rol).reverse()
  return (
    <Ventana titulo={`Bienes de ${j.nombre}`} alCerrar={alCerrar} ancho="max-w-lg">
      <div className="flex items-center gap-3 pr-10"><Retrato rol={rol} /><Titulo>Bienes de {j.nombre}</Titulo></div>
      <dl className="mt-4 rounded-xl bg-[#d4af3730] p-3 text-lg leading-snug">
        {[['Polvo para gastar', j.polvo], ['Valor de sus dominios', invertido(estado, rol)]].map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt>{k}</dt><dd className="tabular-nums">{v.toLocaleString('es')} ✨</dd></div>)}
        <div className="mt-1.5 flex justify-between gap-3 border-t border-[#a88422] pt-1.5 text-xl font-bold"><dt>Fortuna total</dt><dd className="tabular-nums">{riqueza(estado, rol).toLocaleString('es')} ✨</dd></div>
      </dl>
      <p className="mt-2 leading-snug">Gana quien llegue a {META.toLocaleString('es')} ✨ de fortuna o tenga más al terminar la ronda {RONDAS}. Comprar no te quita fortuna: el polvo se convierte en dominio.</p>
      {escondidos > 0 && <p className="mt-2 flex items-center gap-2"><Gift size={20} className="shrink-0 text-vino" aria-hidden="true" />{escondidos === 1 ? 'Tienes 1 regalo escondido.' : `Tienes ${escondidos} regalos escondidos.`}</p>}
      <h3 className="mt-5 font-cuento text-xl">Escrituras</h3>
      {mias.length ? <div className="mt-2 grid grid-cols-2 gap-2.5">{mias.map((i) => <Escritura key={i} mini estado={estado} i={+i} />)}</div> : <p>Todavía no tiene dominios.</p>}
      <h3 className="mt-5 font-cuento text-xl">Movimientos</h3>
      {cuentas.length ? <ul className="mt-1 divide-y divide-[#a88422]/30">{cuentas.map((m) => (
        <li key={m.id} className="flex items-baseline gap-3 py-1.5 leading-snug"><span className="min-w-0 flex-1">{m.motivo}</span><b className={`tabular-nums ${m.monto > 0 ? 'text-[#256b3c]' : 'text-vino'}`}>{signo(m.monto)}</b><span className="w-16 text-right tabular-nums">{m.saldo.toLocaleString('es')}</span></li>
      ))}</ul> : <p>Empieza con {INICIO.toLocaleString('es')} ✨. Aquí se anotará cada punto que entre o salga.</p>}
    </Ventana>
  )
}

const CaraDado = ({ valor }) => <span className="cara-dado">{Array.from({ length: 9 }, (_, i) => (CARAS[valor].includes(i + 1) ? <i key={i} className={valor === 1 ? 'as' : ''} /> : <span key={i} />))}</span>
export const Resultado = ({ dados: [a, b] }) => (
  <div className="resultado" role="img" aria-label={`Dados: ${a} y ${b}, total ${a + b}`}><CaraDado valor={a} /><CaraDado valor={b} /><b className="font-cuento text-4xl tabular-nums">= {a + b}</b></div>
)

export function Jugador({ estado, rol, activo, enLinea, yo, alAbrir }) {
  const j = estado.jugadores[rol]
  return (
    <button type="button" onClick={alAbrir} title={`Ver escrituras y movimientos de ${j.nombre}`} className={`pointer-events-auto flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl text-left hover:brightness-115 border p-2 bajo:rounded-xl bajo:p-1.5 transition ${activo ? 'border-oro bg-[#4a3038]/90' : 'border-white/25 bg-noche/70'}`}>
      <Retrato rol={rol} className="size-12 lg:size-14 bajo:size-9" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 font-cuento text-lg leading-tight bajo:text-base bajo:leading-none"><span className="truncate">{j.nombre}</span>
          {enLinea != null && <span title={enLinea ? 'En línea' : 'Sin conexión'} className={`size-2.5 shrink-0 rounded-full ${enLinea ? 'bg-emerald-400' : 'bg-white/30'}`} />}</p>
        <p className="text-xl font-bold leading-tight tabular-nums text-[#f3d77f] bajo:text-base">{j.polvo.toLocaleString('es')} ✨</p>
        <p className="truncate text-sm leading-tight text-white/85 tabular-nums">Fortuna {riqueza(estado, rol).toLocaleString('es')}{yo ? ' · Tú' : ''}{j.espera ? ' · en la niebla' : ''}</p>
      </div>
    </button>
  )
}

export function Escribir({ etiqueta, ideas, ejemplo, boton, alEnviar, ocupado }) {
  const [t, setT] = useState('')
  return (
    <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); if (t.trim()) alEnviar(t) }}>
      <label className="block font-bold">{etiqueta}<textarea rows={2} maxLength={160} value={t} onChange={(e) => setT(e.target.value)} placeholder={ejemplo} className={`${CAMPO} mt-1 resize-none font-normal`} /></label>
      {ideas && <div className="flex flex-wrap gap-2">{ideas.map((i) => <button key={i} type="button" onClick={() => setT(i)} className="rounded-full border border-[#a88422]/60 px-3 py-1.5 text-left text-base leading-tight hover:bg-[#d4af3730]">{i}</button>)}</div>}
      <Boton type="submit" disabled={!t.trim() || ocupado} className="w-full">{boton}</Boton>
    </form>
  )
}

export function Destellos() {
  const lista = useMemo(() => Array.from({ length: 28 }, (_, i) => ({ x: (i * 37) % 100, d: (i % 10) * 0.28, t: 12 + (i % 4) * 6 })), [])
  return <div aria-hidden="true">{lista.map((d, i) => { const I = i % 3 ? Star : Heart; return <I key={i} className="destello" size={d.t} fill="currentColor" style={{ left: `${d.x}%`, animationDelay: `${d.d}s` }} /> })}</div>
}

export const Espera2 = ({ children }) => <p role="status" className="mt-3 rounded-lg bg-[#d4af3730] p-2.5 text-center text-lg leading-snug">{children}</p>
