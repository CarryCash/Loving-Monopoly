// Carrera de carruajes: tres carriles, nubes que frenan y corazones que impulsan.
import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { sonar } from '../sonido.js'
import { LARGO, avanzar, nuevoCarruaje, pista, segundos } from './reglas.js'
import { COLOR_REINO, Cuadros, Escenario, Mando, astros, cielo, corazon, cuenta, figura, letra, mezcla, poner } from './comun.jsx'

const FONDO = 0.09 // qué tan rápido se aleja el camino
const VISTA = 62

function carruaje(c, rol, x, y, s, giro, alfa = 1) {
  const [claro, oscuro] = COLOR_REINO[rol], cara = figura(rol)
  c.save(); c.globalAlpha = alfa; c.translate(x, y); c.scale(s, s)
  c.fillStyle = '#0006'; c.beginPath(); c.ellipse(0, 0, 46, 9, 0, 0, 7); c.fill()
  for (const l of [-1, 1]) {
    c.save(); c.translate(l * 36, -17); c.scale(0.5, 1)
    c.strokeStyle = '#8a6116'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.stroke(); c.strokeStyle = '#f0cf6a'; c.lineWidth = 3; c.stroke()
    c.beginPath(); for (let k = 0; k < 4; k++) { const a = giro + k * Math.PI / 4; c.moveTo(-Math.cos(a) * 16, -Math.sin(a) * 16); c.lineTo(Math.cos(a) * 16, Math.sin(a) * 16) } c.stroke(); c.restore()
  }
  const g = c.createLinearGradient(-32, 0, 32, 0); g.addColorStop(0, oscuro); g.addColorStop(0.45, claro); g.addColorStop(1, oscuro)
  c.fillStyle = g; c.strokeStyle = '#e9c45c'; c.lineWidth = 3
  c.beginPath(); c.moveTo(-23, -14); c.bezierCurveTo(-42, -40, -36, -70, -20, -80); c.lineTo(20, -80); c.bezierCurveTo(36, -70, 42, -40, 23, -14); c.closePath(); c.fill(); c.stroke()
  c.fillStyle = '#e9c45c'; c.beginPath(); c.moveTo(-26, -79); c.quadraticCurveTo(0, -100, 26, -79); c.closePath(); c.fill()
  corazon(c, 0, -98, 8, '#ffe28a')
  c.save(); c.beginPath(); c.arc(0, -52, 20, 0, 7); c.fillStyle = '#26305e'; c.fill(); c.clip()
  if (cara.complete && cara.naturalWidth) { const w = cara.naturalWidth; c.drawImage(cara, w * 0.17, 0, w * 0.66, w * 0.66, -21, -74, 42, 42) }
  c.restore(); c.beginPath(); c.arc(0, -52, 20, 0, 7); c.stroke()
  c.restore()
}

// `rivalEn(t)` devuelve { d, x } de la otra persona, o null si todavía no hay noticias.
export function Carrera({ id, rol, n, rivalEn, emitir, alTerminar, alSalir, rastro }) {
  const m = useRef(null)
  m.current ??= { c: nuevoCarruaje(), cosas: pista(id), t: -3, tomadas: new Set(), avisos: [], fin: 0, ultimo: -9, pitido: 4 }
  const e = m.current, otra = rol === 'princesa' ? 'principe' : 'princesa'
  const girar = (k) => { if (!e.fin) { const antes = e.c.carril; e.c.carril = Math.min(2, Math.max(0, antes + k)); if (antes !== e.c.carril) sonar('paso') } }
  useEffect(() => {
    const tecla = (ev) => { const k = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[ev.key]; if (k) { ev.preventDefault(); girar(k) } }
    window.addEventListener('keydown', tecla); return () => window.removeEventListener('keydown', tecla)
  }, [])

  const cuadro = (c, w, h, dt) => {
    const y = e.c
    e.t += dt
    if (e.t < 0 && Math.ceil(-e.t) < e.pitido) { e.pitido = Math.ceil(-e.t); sonar('carta') }
    if (e.t >= 0 && !e.fin) {
      for (const i of avanzar(y, dt, e.cosas)) {
        const o = e.cosas[i]; e.tomadas.add(i)
        if (o.tipo === 'corazon') { sonar('moneda'); e.avisos.push({ t: e.t, texto: '¡Impulso!' }) } else { sonar('viento'); navigator.vibrate?.(60); e.avisos.push({ t: e.t, texto: '¡Puf!' }) }
      }
      rastro?.push([y.t, y.d, y.x])
      if (y.d >= LARGO) { e.fin = e.t; sonar('magia'); setTimeout(() => alTerminar({ ms: Math.round(y.t * 1000), corazones: y.corazones }), 1300) }
    }
    if (e.t - e.ultimo > 0.15) { e.ultimo = e.t; emitir({ d: Math.round(y.d * 10) / 10, x: Math.round(y.x * 100) / 100, a: Math.round(y.d / LARGO * 100) }) }

    const hz = h * 0.36, base = h * 0.93, cx = w / 2, carril = Math.min(w * 0.3, h * 0.34), esc = Math.min(w / 390, h / 430) * 1.15
    const en = (rel, x) => { const p = 1 / (1 + Math.max(-7, rel) * FONDO); return [cx + (x - 1) * carril * p, hz + (base - hz) * p, p] }
    cielo(c, w, hz + 4, '#141a4a', '#6b4a8c', '#ffb48a'); astros(c, w, hz * 0.7)
    poner(c, 'palacio', cx, hz + 6, h * (0.1 + 0.16 * y.d / LARGO))
    c.fillStyle = '#4c6a58'; c.fillRect(0, hz, w, h - hz)
    for (let k = 0; k < 14; k++) { const a = k * 10 - (y.d * 1 % 20); if (k % 2 || a < -7) continue; const y1 = en(a, 1)[1], y2 = en(a + 10, 1)[1]; c.fillStyle = '#557663'; c.fillRect(0, y2, w, y1 - y2) }
    const cam = (x1, x2, color) => { c.fillStyle = color; c.beginPath(); for (const [r, x] of [[-4, x1], [VISTA * 3, x1], [VISTA * 3, x2], [-4, x2]]) { const q = en(r, x); c.lineTo(q[0], q[1]) } c.closePath(); c.fill() }
    cam(-0.68, 2.68, '#e0b84a'); cam(-0.56, 2.56, '#6d5a83')
    for (let r = -(y.d % 8); r < VISTA; r += 8) for (const x of [0.5, 1.5]) { const [x1, y1, p] = en(r, x), [x2, y2, q] = en(r + 4, x); c.fillStyle = '#f7e6b3'; c.beginPath(); c.moveTo(x1 - 3 * p, y1); c.lineTo(x1 + 3 * p, y1); c.lineTo(x2 + 3 * q, y2); c.lineTo(x2 - 3 * q, y2); c.fill() }

    // De lejos a cerca, para que lo cercano tape lo lejano
    const cola = []
    for (let r = Math.ceil(y.d / 15) * 15; r < Math.min(LARGO, y.d + VISTA); r += 15) for (const l of [-1.05, 3.05]) cola.push([r - y.d, () => { const [px, py, p] = en(r - y.d, l); c.fillStyle = '#4a3222'; c.fillRect(px - 2 * p, py - 60 * p * esc, 4 * p, 60 * p * esc); c.fillStyle = '#ffe39a'; c.beginPath(); c.arc(px, py - 62 * p * esc, 8 * p * esc, 0, 7); c.fill() }])
    e.cosas.forEach((o, i) => { const r = o.d - y.d; if (r > VISTA || r < -4 || e.tomadas.has(i)) return; cola.push([r, () => { const [px, py, p] = en(r, o.carril); if (o.tipo === 'nube') poner(c, `nube${1 + i % 3}`, px, py + 6 * p, 62 * p * esc); else { c.save(); c.shadowColor = '#ff9ab0'; c.shadowBlur = 12 * p; corazon(c, px, py - (30 + 5 * Math.sin(e.t * 5)) * p * esc, 19 * p * esc, '#ff5c7c'); c.restore() } }]) })
    if (LARGO - y.d < VISTA) cola.push([LARGO - y.d + 0.1, () => { const [a, py, p] = en(LARGO - y.d, -0.7), b = en(LARGO - y.d, 2.7)[0], al = 150 * p * esc; c.fillStyle = '#e0b84a'; c.fillRect(a, py - al, 8 * p, al); c.fillRect(b - 8 * p, py - al, 8 * p, al); for (let k = 0; k < 12; k++) for (let f = 0; f < 2; f++) { c.fillStyle = (k + f) % 2 ? '#fff8e4' : '#6b1d2f'; c.fillRect(a + (b - a) * k / 12, py - al + f * 14 * p * esc, (b - a) / 12 + 1, 14 * p * esc + 1) } }])
    const ri = rivalEn?.(e.t)
    if (ri && ri.d - y.d < VISTA && ri.d - y.d > -5) cola.push([ri.d - y.d, () => { const [px, py, p] = en(ri.d - y.d, ri.x); carruaje(c, otra, px, py, p * esc, -ri.d * 0.6, 0.72); if (p > 0.3) letra(c, n(otra), px, py - 118 * p * esc, Math.max(12, 17 * p), { cuento: false }) }])
    cola.push([0, () => { const [px, py] = en(0, y.x); c.save(); c.translate(px, py); c.rotate((y.carril - y.x) * 0.1); if (y.golpe > 0) c.translate(Math.sin(e.t * 60) * 3, 0); if (y.turbo > 0) { c.fillStyle = '#ffd86a88'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc((k - 2) * 16, 6 + (e.t * 90 + k * 13) % 26, 5, 0, 7); c.fill() } } carruaje(c, rol, 0, 0, esc, -y.d * 0.6); c.restore() }])
    cola.sort((a, b) => b[0] - a[0]).forEach(([, f]) => f())

    // Avance de los dos
    const bx = 18, bw = w - 36
    c.fillStyle = '#0f172acc'; c.beginPath(); c.roundRect(bx - 8, 8, bw + 16, 46, 14); c.fill()
    c.fillStyle = '#ffffff30'; c.fillRect(bx + 8, 21, bw - 16, 5)
    for (const [r, d] of [[otra, ri?.d], [rol, y.d]]) if (d != null) { const px = bx + 8 + (bw - 16) * d / LARGO; c.beginPath(); c.arc(px, 23, 9, 0, 7); c.fillStyle = COLOR_REINO[r][0]; c.fill(); c.strokeStyle = r === rol ? '#ffe28a' : '#fff'; c.lineWidth = 2; c.stroke() }
    letra(c, `${segundos(Math.max(0, y.t * 1000))}     ♥ ${y.corazones}`, w / 2, 42, 15, { cuento: false })
    e.avisos = e.avisos.filter((a) => e.t - a.t < 0.8)
    for (const a of e.avisos) { c.globalAlpha = 1 - (e.t - a.t) / 0.8; letra(c, a.texto, w / 2, mezcla(h * 0.5, h * 0.38, (e.t - a.t) / 0.8), 30); c.globalAlpha = 1 }
    if (e.fin) { letra(c, '¡Llegaste!', w / 2, h * 0.36, Math.min(56, w * 0.13)); letra(c, segundos(y.t * 1000), w / 2, h * 0.36 + 46, 28) } else cuenta(c, e.t, w, h)
  }
  return <Escenario titulo="Carrera de carruajes" alSalir={alSalir}>
    <div className="cancha"><Cuadros cuadro={cuadro} etiqueta="Camino de tres carriles con nubes y corazones" alTocar={(x) => girar(x < 0.5 ? -1 : 1)} />
      <div className="mandos dos"><Mando etiqueta="Ir a la izquierda" alTocar={() => girar(-1)}><ChevronLeft size={34} /></Mando><Mando etiqueta="Ir a la derecha" alTocar={() => girar(1)}><ChevronRight size={34} /></Mando></div></div>
  </Escenario>
}
