// Tiro al corazón: cinco flechas contra un blanco que se mueve cada vez más rápido.
import { useEffect, useRef, useState } from 'react'
import { sonar } from '../sonido.js'
import { ANCHO_BLANCO, FLECHAS, VUELO, blancoEn, blancos, puntosTiro } from './reglas.js'
import { Cuadros, Escenario, Mando, astros, cielo, corazon, letra, poner } from './comun.jsx'

const AROS = [[1.1, '#fff3dc'], [0.9, '#f6b8b0'], [0.65, '#e8788f'], [0.4, '#c22f3d'], [0.18, '#ffd76a']]

export function Tiro({ id, rol, n, puntosRival, emitir, alTerminar, alSalir }) {
  const m = useRef(null)
  m.current ??= { b: blancos(id), t: 0, i: 0, vuela: null, puntos: [], pausa: 0, dx: 0, clavada: null }
  const e = m.current, otra = rol === 'princesa' ? 'principe' : 'princesa'
  const [puntos, setPuntos] = useState([])
  const tirar = () => { if (e.vuela != null || e.pausa > 0 || e.i >= FLECHAS) return; e.vuela = 0; sonar('carta') }
  useEffect(() => {
    const tecla = (ev) => { if (ev.key === ' ' && !ev.repeat) { ev.preventDefault(); tirar() } }
    window.addEventListener('keydown', tecla); return () => window.removeEventListener('keydown', tecla)
  }, [])
  const cuadro = (c, w, h, dt) => {
    if (e.pausa > 0) { e.pausa -= dt; if (e.pausa <= 0) { e.clavada = null; e.i++; e.t = 0; if (e.i >= FLECHAS) alTerminar({ puntos: e.puntos }) } } else if (e.i < FLECHAS) e.t += dt
    const i = Math.min(e.i, FLECHAS - 1), x = blancoEn(e.b[i], e.t)
    if (e.vuela != null) {
      e.vuela += dt
      if (e.vuela >= VUELO) {
        // Se mide en el instante exacto de la llegada, no en el del cuadro.
        const dx = blancoEn(e.b[i], e.t - (e.vuela - VUELO)), p = puntosTiro(dx)
        e.vuela = null; e.pausa = 1; e.clavada = { dx: -dx, p };
        e.puntos = [...e.puntos, p]; setPuntos(e.puntos); emitir({ puntos: e.puntos, a: e.puntos.length * 20 }); sonar(p >= 8 ? 'piedra' : p ? 'moneda' : 'viento'); navigator.vibrate?.(p ? 25 : 60)
      }
    }
    const cx = w / 2, amp = Math.min(w * 0.36, 330), R = Math.min(amp * ANCHO_BLANCO, h * 0.17), by = h * 0.34, ay = h * 0.9
    cielo(c, w, h, '#1b1f5c', '#9a5a8c', '#ffc48f'); astros(c, w, h * 0.45)
    for (let k = 0; k < 3; k++) poner(c, `nube${k + 1}`, w * (0.1 + k * 0.42), h * (0.6 + (k % 2) * 0.05), h * 0.16, { alfa: 0.8 })
    c.fillStyle = '#4c6a58'; c.beginPath(); c.ellipse(cx, h * 1.02, w * 0.8, h * 0.28, 0, 0, 7); c.fill()
    c.strokeStyle = '#e9c45c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, by - R * 1.9); c.quadraticCurveTo(cx, by - R * 1.5, w, by - R * 1.9); c.stroke()
    // El blanco se dibuja al tamaño con el que se cuentan los puntos
    const bx = cx + x * amp, ex = amp * ANCHO_BLANCO
    c.beginPath(); c.moveTo(bx, by - R * 1.62); c.lineTo(bx, by - R * 0.4); c.lineWidth = 2; c.stroke()
    c.save(); c.translate(bx, by); c.scale(ex / R, 1); for (const [k, color] of AROS) corazon(c, 0, 0, R * k * 0.93, color); c.restore()
    const flecha = (fx, fy, s = 1) => { c.save(); c.translate(fx, fy); c.scale(s, s); c.strokeStyle = '#6a4326'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 62); c.stroke(); corazon(c, 0, -3, 8, '#ffe28a'); c.fillStyle = '#c22f3d'; for (const l of [-1, 1]) { c.beginPath(); c.moveTo(0, 46); c.lineTo(l * 8, 56); c.lineTo(l * 8, 68); c.lineTo(0, 60); c.fill() } c.restore() }
    const s = Math.min(1, h / 520)
    c.setLineDash([3, 9]); c.strokeStyle = '#fff6d855'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, ay - 70 * s); c.lineTo(cx, by + R); c.stroke(); c.setLineDash([])
    poner(c, rol, cx - Math.min(92, w * 0.24), h * 0.98, h * 0.3, { volteo: rol === 'principe' })
    c.strokeStyle = '#8a5a2c'; c.lineWidth = 7 * s; c.beginPath(); c.arc(cx, ay + 18 * s, 62 * s, Math.PI * 1.13, Math.PI * 1.87); c.stroke()
    const tensa = e.vuela == null && e.pausa <= 0
    c.strokeStyle = '#fff6d8'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 57 * s, ay - 6 * s); c.lineTo(cx, ay + (tensa ? 24 : -6) * s); c.lineTo(cx + 57 * s, ay - 6 * s); c.stroke()
    if (tensa && e.i < FLECHAS) flecha(cx, ay - 40 * s, s)
    if (e.vuela != null) { const k = e.vuela / VUELO; flecha(cx, ay - 40 * s + (by - ay + 40 * s) * k, s * (1 - 0.35 * k)) }
    if (e.clavada) { if (e.clavada.p) flecha(bx + e.clavada.dx * amp, by, s * 0.65); letra(c, e.clavada.p === 10 ? '¡Al centro! +10' : e.clavada.p ? `+${e.clavada.p}` : 'Pasó de largo', cx, h * 0.6, Math.min(40, w * 0.1)) }
    else if (!e.puntos.length && e.vuela == null) letra(c, 'Suelta cuando pase por el centro', cx, h * 0.58, Math.min(24, w * 0.058))
  }
  const total = (l) => l.reduce((a, b) => a + b, 0)
  return <Escenario titulo="Tiro al corazón" alSalir={alSalir}>
    <p className="tanteo" role="status"><span>{n(rol)}: <b>{total(puntos)}</b> <small>({puntos.length} de {FLECHAS})</small></span>{puntosRival && <span>{n(otra)}: <b>{total(puntosRival)}</b> <small>({puntosRival.length} de {FLECHAS})</small></span>}</p>
    <div className="cancha"><Cuadros cuadro={cuadro} etiqueta="Blanco con forma de corazón que se mueve de lado a lado" alTocar={tirar} />
      <div className="mandos uno"><Mando etiqueta="Soltar flecha" alTocar={tirar}>Soltar flecha</Mando></div></div>
  </Escenario>
}
