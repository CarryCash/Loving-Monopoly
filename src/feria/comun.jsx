// Lo que comparten los juegos a pantalla completa: ventana, cuadros por segundo y dibujos.
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { Icono } from '../piezas.jsx'
import { createPortal } from 'react-dom'
import './feria.css'

export const COLOR_REINO = { princesa: ['#a8324f', '#6b1d2f'], principe: ['#3f64b8', '#1f3468'] }

// Ocupa toda la pantalla y tapa el tablero, así ningún botón de abajo se puede tocar por error.
export function Escenario({ titulo, alSalir, children }) {
  const ref = useRef(null)
  useEffect(() => { const d = ref.current; d.showModal(); d.querySelector('canvas')?.focus(); return () => d.close() }, [])
  return createPortal(
    <dialog ref={ref} className="escenario" aria-label={titulo} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); alSalir() }} onKeyDown={(e) => { if (e.key === 'Escape') e.stopPropagation() }}>
      <div>
        <header><h2>{titulo}</h2><Icono icono={X} etiqueta="Salir del juego" onClick={alSalir} /></header>
        {children}
      </div>
    </dialog>, document.body)
}

// Botón que responde al instante al tocar, y también con el teclado.
export function Mando({ alTocar, etiqueta, className = '', children, ...p }) {
  return <button type="button" aria-label={etiqueta} className={`mando ${className}`} onPointerDown={(e) => { e.preventDefault(); alTocar() }} onKeyDown={(e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); alTocar() } }} {...p}>{children}</button>
}

const guardadas = {}
export function figura(n) { if (!guardadas[n]) { guardadas[n] = new Image(); guardadas[n].src = `/figuras/${n}.webp` } return guardadas[n] }
export function poner(c, n, x, y, alto, { alfa = 1, volteo = false } = {}) {
  const i = figura(n); if (!i.complete || !i.naturalWidth) return
  const w = alto * i.naturalWidth / i.naturalHeight
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); if (volteo) c.scale(-1, 1); c.drawImage(i, -w / 2, -alto, w, alto); c.restore()
}

// Llama a `cuadro(c, ancho, alto, dt)` en cada imagen. El tiempo se limita para que una pausa del celular no cuente.
export function Cuadros({ cuadro, etiqueta, alTocar }) {
  const ref = useRef(null), fn = useRef(cuadro); fn.current = cuadro
  useEffect(() => {
    const l = ref.current, c = l.getContext('2d')
    let id, antes = performance.now()
    const paso = (ahora) => {
      const w = l.clientWidth, h = l.clientHeight, k = Math.min(2, window.devicePixelRatio || 1)
      if (l.width !== Math.round(w * k) || l.height !== Math.round(h * k)) { l.width = Math.round(w * k); l.height = Math.round(h * k) }
      c.setTransform(k, 0, 0, k, 0, 0)
      const dt = Math.min(0.1, Math.max(0, (ahora - antes) / 1000)); antes = ahora
      if (w && h) fn.current(c, w, h, dt)
      id = requestAnimationFrame(paso)
    }
    id = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(id)
  }, [])
  return <canvas ref={ref} tabIndex={-1} role="img" aria-label={etiqueta} onPointerDown={(e) => { if (!alTocar) return; e.preventDefault(); const b = e.currentTarget.getBoundingClientRect(); alTocar((e.clientX - b.left) / b.width) }} />
}

export function letra(c, texto, x, y, tam, { color = '#fff6d8', borde = '#1a1030', cuento = true, ancho } = {}) {
  c.font = `${cuento ? '' : '700 '}${tam}px ${cuento ? "'IM Fell DW Pica', Georgia, serif" : "'Alegreya Sans', sans-serif"}`
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, tam * 0.16); c.strokeStyle = borde; c.fillStyle = color
  c.strokeText(texto, x, y, ancho); c.fillText(texto, x, y, ancho)
}
export function cuenta(c, t, w, h) {
  if (t < 0) { const n = Math.ceil(-t); letra(c, n > 3 ? '3' : String(n), w / 2, h * 0.42, Math.min(w, h) * (0.3 + 0.12 * (1 - (-t % 1)))) } else if (t < 0.7) letra(c, '¡Ya!', w / 2, h * 0.42, Math.min(w, h) * 0.26)
}
export function corazon(c, x, y, r, color) {
  c.beginPath(); c.moveTo(x, y + r * 0.95); c.bezierCurveTo(x - r * 1.5, y - r * 0.05, x - r * 0.85, y - r * 1.15, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.85, y - r * 1.15, x + r * 1.5, y - r * 0.05, x, y + r * 0.95); c.fillStyle = color; c.fill()
}
export function cielo(c, w, h, a, b, d) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(0, 0, w, h)
}
export function astros(c, w, h, n = 40) { c.fillStyle = '#fff3c9'; for (let i = 0; i < n; i++) { c.globalAlpha = 0.35 + (i % 4) * 0.15; c.fillRect((i * 61.8 % 100) / 100 * w, (i * 37.7 % 100) / 100 * h, 1.5 + (i % 3) * 0.5, 1.5 + (i % 3) * 0.5) } c.globalAlpha = 1 }
export const mezcla = (a, b, k) => a + (b - a) * k
