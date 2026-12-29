// Juegos sencillos de la Feria: lluvia de estrellas y ladrón de besos.
import { useEffect, useMemo, useState } from 'react'
import { Star } from 'lucide-react'
import { Boton, Espera2 } from '../piezas.jsx'
import { ESTRELLAS, otro } from '../reglas.js'
import { sonar } from '../sonido.js'

const Visitante = ({ n }) => <img src={`/figuras/${n}.webp`} alt="" className="mx-auto my-2 h-28 shrink-0 bajo:my-0 bajo:h-12" />

export function Estrellas({ P, rol, hacer, n }) {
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

export function Beso({ lado, estado, P, rol, enLinea, hacer, n }) {
  if (P.fin) return lado ? <p className="text-center text-5xl" aria-hidden="true">💋</p> : <Visitante n="mapache" />
  return <>
    {!lado && <Visitante n="mapache" />}
    <p className="text-lg leading-snug">Este mapache ladrón se llevó un beso de {n(P.actor)}. {enLinea ? `Para recuperarlo, ${n(P.actor)} debe mandar uno a la cámara.` : `Para recuperarlo, ${n(P.actor)} debe darle uno de verdad a ${n(otro(P.actor))}.`}</p>
    {rol === P.actor ? <div className="mt-4 space-y-2.5"><Boton className="w-full" onClick={() => hacer('SI')}>Beso recuperado. +40 ✨</Boton><Boton estilo="claro" className="w-full" onClick={() => hacer('PAGAR')}>Dejar que escape (−{Math.min(30, estado.jugadores[rol].polvo)} ✨)</Boton></div>
      : <Espera2>¡Prepárate para recibir un beso!</Espera2>}
  </>
}
