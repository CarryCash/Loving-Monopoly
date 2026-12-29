// Batalla con el dragón: una persona ataca, la otra cubre con el escudo, y en cada asalto cambian.
// En línea cada dispositivo decide solo lo que le toca a su jugador, así una conexión lenta no arruina un golpe.
import { useEffect, useRef, useState } from 'react'
import { Shield, WandSparkles } from 'lucide-react'
import { sonar } from '../sonido.js'
import { ASALTO, ASALTOS, HECHIZO, RECARGA, VIDA, VIDAS, asaltoEn, ataca, carrilDragon, combate, enAviso } from './reglas.js'
import { Cuadros, Escenario, Mando, astros, cielo, corazon, cuenta, letra, mezcla, poner } from './comun.jsx'

const LADOS = ['izquierda', 'centro', 'derecha']
const cero = () => ({ golpes: 0, fallos: 0, bloqueos: 0 })

// `mios`: los personajes que se manejan en este dispositivo (uno en línea, dos en una sola pantalla).
export function Batalla({ id, actor, otro, mios, n, rivalRef, marcaRival, emitir, alTerminar, alSalir }) {
  const m = useRef(null)
  m.current ??= { ...combate(id), t: -3, escudo: 1, hechizos: [], recarga: 0, sigue: 0, cuentas: { [actor]: cero(), [otro]: cero() }, efectos: [], dx: 1, ex: 1, golpe: 0, susto: 0, fin: 0, ultimo: -9, visto: 0, pitido: 4, hechizoRival: 0 }
  const e = m.current, enLinea = mios.length === 1
  const [papel, setPapel] = useState({ atacante: actor, asalto: 0, espera: true })
  const atacanteEn = (t) => ataca(asaltoEn(t), actor, otro)
  const cubreEn = (t) => (atacanteEn(t) === actor ? otro : actor)
  const total = (k) => {
    const suyo = enLinea ? Math.max(marcaRival?.[k] ?? 0, rivalRef.current?.[k] ?? 0) : 0
    return mios.reduce((s, r) => s + e.cuentas[r][k], 0) + suyo
  }
  const avisar = (extra) => { e.ultimo = e.t; if (enLinea) emitir({ ...e.cuentas[mios[0]], escudo: e.escudo, a: Math.round(Math.max(0, e.t) / (ASALTOS * ASALTO) * 100), ...extra }) }
  const cubrir = (carril) => { if (e.fin || !mios.includes(cubreEn(e.t))) return; if (e.escudo !== carril) sonar('paso'); e.escudo = carril; avisar() }
  const atacar = (carril) => {
    if (e.fin || enAviso(e.t) || e.recarga > 0 || !mios.includes(atacanteEn(e.t))) return
    e.recarga = RECARGA; e.hechizos.push({ t: e.t, carril, de: atacanteEn(e.t), mio: true }); sonar('carta'); avisar({ hechizo: carril })
  }
  const tocar = (carril) => (mios.includes(atacanteEn(e.t)) && enLinea ? atacar(carril) : enLinea ? cubrir(carril) : null)
  useEffect(() => {
    const tecla = (ev) => {
      const k = ev.key.toLowerCase(), uno = ['1', '2', '3'].indexOf(k), a = 'asd'.indexOf(k), b = 'jkl'.indexOf(k)
      if (enLinea && uno >= 0) tocar(uno)
      // En una pantalla: ASD para la izquierda y JKL para la derecha, como los botones.
      if (!enLinea && (a >= 0 || b >= 0)) { const r = a >= 0 ? 'princesa' : 'principe'; (atacanteEn(e.t) === r ? atacar : cubrir)(a >= 0 ? a : b) }
    }
    window.addEventListener('keydown', tecla); return () => window.removeEventListener('keydown', tecla)
  }, [])

  const cuadro = (c, w, h, dt) => {
    e.t += dt; e.recarga = Math.max(0, e.recarga - dt); e.golpe = Math.max(0, e.golpe - dt); e.susto = Math.max(0, e.susto - dt)
    if (e.t < 0 && Math.ceil(-e.t) < e.pitido) { e.pitido = Math.ceil(-e.t); sonar('carta') }
    const a = asaltoEn(e.t), atacante = atacanteEn(e.t), cubre = cubreEn(e.t), espera = enAviso(e.t)
    if (papel.atacante !== atacante || papel.asalto !== a || papel.espera !== espera) setPapel({ atacante, asalto: a, espera })
    const rival = enLinea ? rivalRef.current : null
    if (rival && rival.visto !== e.visto) {
      e.visto = rival.visto
      if (rival.hechizo != null && !mios.includes(atacante)) e.hechizos.push({ t: e.t, carril: rival.hechizo, de: atacante })
    }
    if (!mios.includes(cubre) && rival?.escudo != null) e.escudo = rival.escudo
    if (!e.fin) {
      // Hechizos que llegan
      for (const x of e.hechizos) if (!x.listo && e.t - x.t >= HECHIZO) {
        x.listo = true
        if (carrilDragon(e.pasos, x.t + HECHIZO) === x.carril) { e.golpe = 0.3; e.efectos.push({ t: e.t, x: x.carril, texto: '¡Zas!', arriba: true }); sonar('moneda'); if (x.mio) { e.cuentas[x.de].golpes++; avisar() } }
      }
      e.hechizos = e.hechizos.filter((x) => !x.listo)
      // Fuego que cae
      while (e.sigue < e.fuegos.length && e.fuegos[e.sigue].t <= e.t) {
        const f = e.fuegos[e.sigue++], quien = cubreEn(f.t - 0.01)
        if (!mios.includes(quien) && !rival) continue
        const bien = e.escudo === f.carril
        e.efectos.push({ t: e.t, x: f.carril, texto: bien ? '¡Bloqueado!' : '¡Auch!' })
        if (!bien) e.susto = 0.35
        if (mios.includes(quien)) { e.cuentas[quien][bien ? 'bloqueos' : 'fallos']++; sonar(bien ? 'paso' : 'viento'); if (!bien) navigator.vibrate?.(80); avisar() }
      }
      if (e.t - e.ultimo > 1) avisar()
      if (total('golpes') >= VIDA || total('fallos') >= VIDAS || e.t >= ASALTOS * ASALTO) {
        e.fin = e.t; const gana = total('golpes') >= VIDA; e.texto = gana ? '¡Vencieron al dragón!' : 'El dragón se aleja…'; e.gana = gana; sonar(gana ? 'magia' : 'viento'); avisar()
        const marcas = Object.fromEntries(mios.map((r) => [r, { ...e.cuentas[r] }])); setTimeout(() => alTerminar(marcas), 1500)
      }
    }

    // Dibujo
    // En horizontal el marcador va en la esquina, para no tapar al dragón.
    const bajo = h < 330, cx = w / 2, col = bajo ? Math.min(w * 0.2, 170) : Math.min(w * 0.3, 210), px = (k) => cx + (k - 1) * col, suelo = h * 0.96
    const alto = bajo ? h * 0.42 : Math.min(h * 0.25, w * 0.46), hd = bajo ? h * 0.46 : alto * 1.25, yd = bajo ? h * 0.05 + hd : h * 0.17 + hd
    e.dx += (carrilDragon(e.pasos, e.t) - e.dx) * Math.min(1, dt * 11); e.ex += (e.escudo - e.ex) * Math.min(1, dt * 16)
    c.save(); if (e.susto > 0) c.translate(Math.sin(e.t * 70) * 5, 0)
    cielo(c, w, h, '#1a1040', '#7a3560', '#ff9a62'); astros(c, w, h * 0.4)
    for (let k = 0; k < 3; k++) poner(c, `nube${k + 1}`, w * (0.05 + k * 0.45) + Math.sin(e.t * 0.3 + k) * 14, h * 0.5, h * 0.2, { alfa: 0.55 })
    c.fillStyle = '#4a3a5c'; c.beginPath(); c.ellipse(cx, h * 1.08, w * 0.85, h * 0.34, 0, 0, 7); c.fill()
    for (let k = 0; k < 3; k++) { c.fillStyle = '#ffffff16'; c.beginPath(); c.ellipse(px(k), suelo - 4, col * 0.42, h * 0.035, 0, 0, 7); c.fill() }
    const huida = e.fin ? (e.t - e.fin) : 0
    c.save(); if (e.golpe > 0) c.filter = 'brightness(1.8)'
    poner(c, 'dragon', Math.min(w - hd * 0.47, Math.max(hd * 0.47, px(e.dx))) + (e.golpe > 0 ? Math.sin(e.t * 80) * 6 : 0), yd + Math.sin(e.t * 2.4) * 6 - (e.fin && !e.gana ? huida * h * 0.5 : 0) + (e.gana ? huida * 14 : 0), hd, { alfa: espera && !e.fin ? 0.75 : 1 }); c.restore()
    // El carril del próximo fuego se marca en el suelo antes de caer
    for (let i = e.sigue; i < e.fuegos.length && !e.fin; i++) {
      const f = e.fuegos[i], k = 1 - (f.t - e.t) / f.vuelo; if (k < 0) break
      c.strokeStyle = `rgba(255,120,60,${0.35 + 0.5 * k})`; c.lineWidth = 3; c.beginPath(); c.ellipse(px(f.carril), suelo - 4, col * 0.42 * (1.3 - 0.4 * k), h * 0.035, 0, 0, 7); c.stroke()
      const fx = mezcla(px(e.dx), px(f.carril), Math.min(1, k * 1.3)), fy = mezcla(yd - hd * 0.45, suelo - h * 0.2, k * k), r = mezcla(8, h * 0.05, k)
      const g = c.createRadialGradient(fx, fy, 1, fx, fy, r * 1.8); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#ffc13d'); g.addColorStop(0.7, '#ff5a2a'); g.addColorStop(1, '#ff5a2a00'); c.fillStyle = g; c.beginPath(); c.arc(fx, fy, r * 1.8, 0, 7); c.fill()
    }
    // Quien cubre va adelante con el escudo; quien ataca, detrás.
    const xc = px(e.ex)
    poner(c, atacante, xc + (atacante === 'princesa' ? -1 : 1) * alto * 0.42, suelo - h * 0.015, alto * 0.94, { volteo: atacante === 'principe' })
    poner(c, cubre, xc, suelo, alto)
    const sy = suelo - alto * 0.34, sr = alto * 0.27
    c.beginPath(); c.moveTo(xc - sr, sy - sr * 0.7); c.quadraticCurveTo(xc, sy - sr * 1.15, xc + sr, sy - sr * 0.7); c.quadraticCurveTo(xc + sr, sy + sr * 0.6, xc, sy + sr * 1.15); c.quadraticCurveTo(xc - sr, sy + sr * 0.6, xc - sr, sy - sr * 0.7); c.closePath()
    c.fillStyle = '#ffe9a8e0'; c.fill(); c.strokeStyle = '#e0b84a'; c.lineWidth = 4; c.stroke(); corazon(c, xc, sy, sr * 0.36, '#c22f3d')
    for (const x of e.hechizos) { const k = Math.min(1, (e.t - x.t) / HECHIZO), hx = mezcla(xc, px(x.carril), k), hy = mezcla(suelo - alto, yd - hd * 0.4, k); c.save(); c.shadowColor = '#b58cff'; c.shadowBlur = 18; corazon(c, hx, hy, 13, '#e2c9ff'); c.restore() }
    e.efectos = e.efectos.filter((x) => e.t - x.t < 0.7)
    for (const x of e.efectos) { c.globalAlpha = 1 - (e.t - x.t) / 0.7; letra(c, x.texto, px(x.x), Math.max(16, (x.arriba ? yd - hd * 1.03 : suelo - alto * 1.12) - (e.t - x.t) * (bajo ? 12 : 30)), bajo ? 17 : Math.min(26, w * 0.062), { color: x.texto === '¡Auch!' ? '#ffb3a6' : '#fff6d8' }); c.globalAlpha = 1 }
    c.restore()
    // Vida del dragón y corazones de la pareja
    const bw = bajo ? 150 : Math.min(w - 32, 460), bx = bajo ? 16 : cx - bw / 2, mx = bx + bw / 2, vida = Math.max(0, 1 - total('golpes') / VIDA)
    c.fillStyle = '#0f172acc'; c.beginPath(); c.roundRect(bx - 6, 6, bw + 12, 44, 12); c.fill()
    c.fillStyle = '#ffffff2e'; c.fillRect(bx + 6, 14, bw - 12, 9); c.fillStyle = '#d6455d'; c.fillRect(bx + 6, 14, (bw - 12) * vida, 9)
    for (let k = 0; k < VIDAS; k++) corazon(c, mx + (k - (VIDAS - 1) / 2) * 22, 37, 7, k < VIDAS - total('fallos') ? '#ff5c7c' : '#ffffff30')
    if (e.fin) letra(c, e.texto, cx, h * 0.5, Math.min(44, w * 0.095))
    else if (e.t < 0) cuenta(c, e.t, w, h * 1.1)
    else if (espera) { letra(c, a ? '¡Cambio!' : `Asalto 1 de ${ASALTOS}`, cx, h * 0.55, Math.min(40, w * 0.1)); letra(c, `${n(atacante)} ataca, ${n(cubre)} cubre`, cx, h * 0.55 + 36, Math.min(24, w * 0.056), { cuento: false }) }
  }

  const panel = (r) => {
    const es = papel.atacante === r, I = es ? WandSparkles : Shield
    return <fieldset key={r} className={`papel ${es ? 'ataque' : 'escudo'}`}><legend><I size={17} aria-hidden="true" />{enLinea ? (es ? 'Ataca donde esté el dragón' : 'Cubre donde caerá el fuego') : `${n(r)}: ${es ? 'ataca' : 'cubre'}`}</legend>
      {LADOS.map((l, k) => <Mando key={l} etiqueta={`${es ? 'Atacar' : 'Cubrir'} ${l}`} alTocar={() => (es ? atacar : cubrir)(k)}><I size={enLinea ? 30 : 22} aria-hidden="true" /></Mando>)}</fieldset>
  }
  return <Escenario titulo="Batalla con el dragón" alSalir={alSalir}>
    <div className="cancha baja"><Cuadros cuadro={cuadro} etiqueta="El dragón se mueve entre tres lugares y lanza fuego" alTocar={(x) => tocar(Math.min(2, Math.floor(x * 3)))} />
      <div className="mandos papeles">{(enLinea ? mios : ['princesa', 'principe']).map(panel)}</div></div>
  </Escenario>
}
