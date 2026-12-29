// Tablero y mundos en 3D.
import { useEffect, useRef } from 'react'
import { PIEDRAS, TABLERO } from './contenido.js'
import { CARAS, celda, COLOR, ORDEN } from './piezas.jsx'
import { PARA_DOS, ROLES } from './reglas.js'

// El tablero mide 13×13 unidades: esquinas de 2.5 y casillas de 2 × 2.5.

// `leer`: pausa con los dados quietos para ver los puntos antes de que la ficha avance.
export const TIEMPO = { dados: 1900, leer: 1300, paso: 430, llegar: 450 }
const corte = (n) => (n === 0 ? -6.5 : n === 6 ? 6.5 : 2 * n - 6)
const centro3D = (i) => { const [f, c] = celda(i); return [(corte(c) + corte(c + 1)) / 2, (corte(f) + corte(f + 1)) / 2] }
const casillaEn = (x, z) => TABLERO.findIndex((_, i) => { const [f, c] = celda(i); return x >= corte(c) && x <= corte(c + 1) && z >= corte(f) && z <= corte(f + 1) })
const giroCasilla = (i) => (i % 5 === 0 ? [-45, 45, 135, -135][i / 5] : [0, 90, 180, -90][Math.floor(i / 5)]) * (Math.PI / 180)
const suave = (k) => k * k * (3 - 2 * k)
export const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

const NOCHE = ['#0d1236', '#3a3568', '#a87a94']
const ALBA = ['#5c6fae', '#e9a58c', '#ffe3b0']
const ATARDECER = ['#2b2a63', '#a8577a', '#ffb98a']

// Cada mundo recibe las herramientas `u` y coloca lo que se ve en su isla.
const MUNDOS = {
  salida: { cielo: ALBA, suelo: '#8fa765', luz: '#fff0b8', hacer(u) {
    for (const x of [-2, 2]) { u.cil(0.35, 0.42, 3.4, '#efe3c4', x, 1.7, -1); u.esf(0.42, '#e0b84a', x, 3.55, -1) }
    u.toro(2, 0.24, '#e0b84a', 0, 3.4, -1, Math.PI); u.disco(1.75, '#fff3c0', 0, 2.1, -1.1); u.flores(26)
  } },
  'Playlist de los Reinos': { cielo: ['#171243', '#6a3a86', '#e58fa8'], suelo: '#4c3f78', luz: '#ffb7dc', hacer(u) {
    const d = u.cil(2.5, 2.5, 0.16, '#15131c', 0, 0.14, -0.4); for (const r of [1, 1.5, 2]) u.toro(r, 0.015, '#5d5870', 0, 0.23, -0.4).rotation.x = Math.PI / 2
    u.cil(0.75, 0.75, 0.04, '#e07a5f', 0, 0.24, -0.4); u.gira(d)
    for (const x of [-3.6, 3.6]) { u.caja(1.1, 2.4, 0.9, '#5b3421', x, 1.2, -1.6); for (const [y, r] of [[0.75, 0.38], [1.7, 0.25]]) { const c = u.cil(r, r * 0.7, 0.12, '#d4af37', x, y, -1.13); c.rotation.x = Math.PI / 2; u.late(c) } }
    u.simbolos(['♪', '♫', '♥'], 12, '#ffe08a')
  } },
  buho: { cielo: ['#081027', '#1d2f55', '#51668c'], suelo: '#33513f', luz: '#e9ff9c', hacer(u) {
    for (let k = 0; k < 11; k++) { const a = Math.PI * (0.95 + k * 0.11); u.arbol(Math.cos(a) * 4, Math.sin(a) * 3.3, 1.5 + (k % 3) * 0.45, '#24513d') }
    u.cil(0.4, 0.52, 1.7, '#6a4a33', 0, 0.85, -0.7); u.flota(u.img('buho', 1.2, 0, 1.76, -0.7), 0.06); u.simbolos(['✉', '♥'], 8, '#fff1cf')
  } },
  'Banquete de los Dos': { cielo: ATARDECER, suelo: '#75608a', luz: '#ffd890', hacer(u) {
    u.mesa(0, 0.6, '#f7efe0'); u.toro(1.45, 0.16, '#e0b84a', 0, 2.7, -2); u.disco(1.35, '#a8d4ff', 0, 2.7, -2.05); u.flores(12)
  } },
  oraculo: { cielo: ['#070b26', '#1c2768', '#5b58a8'], suelo: '#4d5b8c', luz: '#ffe9a0', hacer(u) {
    for (const [r, y] of [[2.6, 0.12], [2, 0.36], [1.4, 0.6]]) u.cil(r, r + 0.1, 0.26, '#d9d6ea', 0, y, -0.8)
    u.halo('#5f7dff', 5.5, 0, 1.9, -1.6); u.flota(u.img('oraculo', 1.9, 0, 0.75, -0.7), 0.05); u.simbolos(['✦', '★', '☾'], 14, '#ffe9a0')
  } },
  torre: { cielo: ['#2a3044', '#5f6780', '#a9afc0'], suelo: '#5b6660', luz: '#dfe6ff', hacer(u) {
    u.img('torreta', 5.6, 0, 0, -1.2); for (const x of [-3.7, 3.8]) u.arbol(x, -1.6, 1.8, '#46534f'); u.niebla(9)
  } },
  'Cine Bajo las Estrellas': { cielo: ['#070a20', '#20265a', '#6a5a92'], suelo: '#3f5a4a', luz: '#cfe2ff', hacer(u) {
    u.caja(5.2, 3.1, 0.18, '#3a1f14', 0, 2.5, -2); u.pantalla(4.8, 2.7, 0, 2.5, -1.89); for (const x of [-2, 2]) u.caja(0.18, 1.2, 0.18, '#3a1f14', x, 0.6, -2)
    for (const x of [-0.75, 0.75]) { u.caja(1.1, 0.4, 0.9, '#7c2338', x, 0.35, 1.1); u.caja(1.1, 0.95, 0.22, '#8c2f45', x, 0.75, 1.55) }
  } },
  portal: { cielo: ['#160f3d', '#5b2f86', '#4fb3c9'], suelo: '#4a6b74', luz: '#9ff3ff', hacer(u) {
    u.halo('#66e0ff', 8, 0, 2.6, -1.6); u.remolino(1.95, 0, 2.6, -1.2)
    for (const [r, c, v] of [[2.1, '#e0b84a', 0.35], [2.45, '#8fe8ff', -0.5]]) { const t = u.toro(r, 0.12, c, 0, 2.6, -1.2); u.anim((s) => { t.rotation.z = s * v }) ; for (let k = 0; k < 8; k++) { const b = u.esf(0.14, '#fff0b0', Math.cos(k * 0.785) * r, Math.sin(k * 0.785) * r, 0, t, true) ; b.name = 'gema' } }
    u.cil(1.9, 2.3, 0.4, '#8b8398', 0, 0.2, -1.2)
  } },
  'Noche de Juglares': { cielo: ['#12092b', '#5a1f55', '#d0627a'], suelo: '#4a2c4d', luz: '#ffd0e4', hacer(u) {
    u.cil(3, 3.2, 0.4, '#7a4a2e', 0, 0.2, -0.6); u.cil(0.35, 0.4, 0.06, '#c9a94b', 0, 0.43, -0.3); u.cil(0.035, 0.035, 1.7, '#d4af37', 0, 1.25, -0.3); u.esf(0.2, '#d8d8e0', 0, 2.2, -0.3)
    for (const [x, c] of [[-2.4, '#ff9ac4'], [0, '#ffe08a'], [2.4, '#8fc4ff']]) u.foco(x, c); u.simbolos(['♪', '♫'], 10, '#ffe08a')
  } },
  jardin: { cielo: ['#6fa3d8', '#bfd9ee', '#ffeccb'], suelo: '#7fae5b', luz: '#ffffff', hacer(u) {
    u.flores(70); for (const [x, z, h] of [[-3.7, -1.8, 2.2], [3.8, -1.5, 1.9], [-2.4, -3.4, 2.5], [2.3, -3.4, 2.3]]) u.arbol(x, z, h, '#5b9a4c', true)
    u.cil(1.35, 1.5, 0.4, '#e6dcc6', 0, 0.2, -1); u.cil(1.15, 1.15, 0.06, '#7cc4e4', 0, 0.41, -1); u.cil(0.16, 0.24, 1.3, '#e6dcc6', 0, 0.9, -1); u.cil(0.6, 0.25, 0.25, '#e6dcc6', 0, 1.6, -1)
  } },
  'El Gran Baile': { cielo: ['#1b1440', '#6d2f5c', '#f0a978'], suelo: '#8a5a3c', luz: '#ffe5a0', hacer(u) {
    u.ajedrez(3); u.img('palacio', 6.2, 0, 0.1, -3.2); u.toro(1.1, 0.06, '#e0b84a', 0, 4.4, 0.2).rotation.x = Math.PI / 2
    for (let k = 0; k < 8; k++) u.esf(0.13, '#fff0b0', Math.cos(k * 0.785) * 1.1, 4.55, 0.2 + Math.sin(k * 0.785) * 1.1, null, true)
  }, juntos: 1.1 },
  'Abrazo del Alba': { cielo: ['#7088c8', '#f5a58a', '#fff0b8'], suelo: '#a3ad68', luz: '#ffe9c0', hacer(u) {
    u.halo('#ffd27a', 13, 0, 2.6, -7); u.disco(1.9, '#fff2c2', 0, 2.4, -6.8); u.flores(48); u.simbolos(['♥'], 12, '#ff8f7a')
  }, juntos: 0.62 },
  conoces: { cielo: ['#141a4a', '#5a4a9a', '#e0a0c8'], suelo: '#6a6090', luz: '#e6dcff', hacer(u) {
    for (const [x, c] of [[-1.75, '#ffd3dc'], [1.75, '#cfe0ff']]) { const m = u.disco(1.35, c, x, 2.4, -1.65); m.scale.y = 1.25; const t = u.toro(1.4, 0.13, '#e0b84a', x, 2.4, -1.6); t.scale.y = 1.25; u.cil(0.5, 0.75, 0.5, '#8b6a3a', x, 0.35, -1.6) }
    u.simbolos(['?', '♥'], 10, '#ffe08a')
  } },
  dibujo: { cielo: ['#3a6ea8', '#a9c8e8', '#ffe3c4'], suelo: '#8fae74', luz: '#ffffff', hacer(u) {
    u.caja(3.9, 2.95, 0.14, '#8a5a34', 0, 2.55, -1.6); u.caja(3.6, 2.65, 0.1, '#fffdf5', 0, 2.55, -1.5); for (const x of [-1.5, 1.5]) u.caja(0.16, 1.3, 0.16, '#8a5a34', x, 0.6, -1.7)
    ;['#c22f3d', '#e08a2e', '#2f8f4e', '#2f5fb0'].forEach((c, k) => u.esf(0.3, c, -1.05 + k * 0.7, 2.1 + Math.sin(k * 1.4) * 0.5 + 0.4, -1.4)); u.flores(20); u.simbolos(['✦', '♥'], 8, '#fff1cf')
  } },
  latidos: { cielo: ['#2a0f34', '#8a2f55', '#ff9f8a'], suelo: '#8a4a5a', luz: '#ffc4c4', hacer(u) {
    u.halo('#ff6a7a', 9, 0, 2.7, -2.4); u.flores(18); u.simbolos(['♥'], 16, '#ff8f9a')
  }, juntos: 0.9 },
  sorpresa: { cielo: ['#1a1450', '#7a3a90', '#ffb37a'], suelo: '#5f6aa0', luz: '#ffe9b0', hacer(u) {
    // Rueda de la fortuna, dos carpas y una tarima para quien visita la feria
    const R = 1.75, Y = 2.75, Z = -2.2, partes = []
    u.toro(R, 0.08, '#e0b84a', 0, Y, Z)
    for (let k = 0; k < 4; k++) { const b = u.caja(R * 2, 0.07, 0.07, '#f3dfa0', 0, Y, Z); partes.push([b, k * Math.PI / 4]) }
    const cabinas = ['#8c2f45', '#3f5fae', '#e0b84a', '#4f8a6a', '#8c2f45', '#3f5fae', '#e0b84a', '#4f8a6a'].map((color) => u.esf(0.27, color, 0, Y, Z + 0.1))
    u.anim((t) => { const a = t * 0.22; partes.forEach(([b, f]) => { b.rotation.z = a + f }); cabinas.forEach((m, k) => { const f = a + k * Math.PI / 4; m.position.set(Math.cos(f) * R, Y + Math.sin(f) * R, Z + 0.1) }) })
    for (const l of [-1, 1]) { u.caja(0.14, 2.9, 0.14, '#6a4a33', l * 0.65, 1.35, Z - 0.2).rotation.z = l * 0.42; const color = l < 0 ? '#a83a55' : '#3f5fae'; u.cil(0.95, 1, 1.1, '#fff3dc', l * 3.3, 0.55, -1.6); u.cil(0.04, 1.25, 1, color, l * 3.3, 1.6, -1.6); u.esf(0.13, '#ffe08a', l * 3.3, 2.15, -1.6) }
    u.cil(0.95, 1.05, 0.5, '#8c2f45', 0, 0.25, 0); u.cil(1, 1, 0.08, '#e0b84a', 0, 0.52, 0); u.simbolos(['★', '♥', '✦', '♪'], 14, '#ffe08a')
    u.visita('beso', 'mapache', 1.4, 0, 0.58, 0.1); u.visita('batalla', 'dragon', 1.9, 0, 0.58, 0.1)
  } },
  hechizo: { cielo: ['#12082e', '#4b2380', '#a45fb4'], suelo: '#53407a', luz: '#d9a4ff', hacer(u) {
    u.halo('#b56bff', 7, 0, 2.3, -1.8); for (const y of [0.25, 4.05]) u.cil(1.35, 1.35, 0.26, '#d4af37', 0, y, -1)
    for (let k = 0; k < 3; k++) u.cil(0.07, 0.07, 3.7, '#d4af37', Math.cos(k * 2.1 + 0.5) * 1.15, 2.15, -1 + Math.sin(k * 2.1 + 0.5) * 1.15)
    u.vidrio(1, 0.1, 1.8, 0, 3.02, -1); u.vidrio(0.1, 1, 1.8, 0, 1.27, -1); u.cil(0.72, 0.05, 1.1, '#ffd977', 0, 2.75, -1); u.cil(0.05, 0.85, 0.65, '#ffd977', 0, 0.72, -1); u.cil(0.03, 0.03, 1.6, '#ffe9a8', 0, 1.6, -1)
  } },
  'Cena Real': { cielo: ['#10163f', '#4a3a78', '#d98f8a'], suelo: '#5f6f8a', luz: '#ffdf9a', hacer(u) {
    u.img('palacio-azul', 6.2, 0, 0.1, -3.2); u.mesa(0, 0.5, '#8c2f45'); u.flores(16)
  } },
  'Decreto de Sí a Todo': { cielo: ['#22102e', '#7a2742', '#f0b070'], suelo: '#7d2b40', luz: '#ffe08a', hacer(u) {
    u.cil(2.2, 2.4, 0.3, '#e9dfc6', 0, 0.15, -1); u.cil(1.6, 1.8, 0.3, '#e9dfc6', 0, 0.45, -1)
    u.caja(1.6, 0.35, 1.2, '#8c2f45', 0, 1.15, -1); u.caja(1.7, 2.5, 0.25, '#8c2f45', 0, 2.2, -1.6); u.caja(1.95, 0.22, 0.35, '#e0b84a', 0, 3.5, -1.6); for (const x of [-0.92, 0.92]) { u.caja(0.2, 1, 1.25, '#e0b84a', x, 1.1, -1); u.esf(0.2, '#e0b84a', x, 3.75, -1.6) } u.esf(0.28, '#ff6b7f', 0, 3.85, -1.6, null, true)
    for (const x of [-3.6, 3.6]) { u.cil(0.32, 0.38, 4, '#efe3c4', x, 2, -1.8); u.esf(0.45, '#e0b84a', x, 4.2, -1.8) } u.simbolos(['♛', '♥'], 9, '#ffe08a')
  } },
}
const mundoDe = (i) => MUNDOS[TABLERO[i].nombre] ?? MUNDOS[TABLERO[i].tipo]

async function crearMotor(lienzo, { iconos, alTocar, alFallar }) {
  const [T, { OrbitControls }, { RoundedBoxGeometry }] = await Promise.all([
    import('three'), import('three/examples/jsm/controls/OrbitControls.js'), import('three/examples/jsm/geometries/RoundedBoxGeometry.js'),
  ])
  const movil = Math.min(window.innerWidth, window.innerHeight) < 600
  const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' })
  render.setPixelRatio(Math.min(window.devicePixelRatio, movil ? 1.6 : 2))
  render.shadowMap.enabled = true
  const camara = new T.PerspectiveCamera(50, 1, 0.1, 260)
  const control = new OrbitControls(camara, lienzo)
  Object.assign(control, { enableDamping: true, dampingFactor: 0.07, enablePan: false, minDistance: 8, rotateSpeed: 0.7 })

  // ── Texturas
  const cargador = new T.TextureLoader()
  const tx = {}
  await Promise.all(['princesa', 'principe', 'buho', 'oraculo', 'dragon', 'mapache', 'torreta', 'fortaleza', 'palacio', 'palacio-azul', 'nube1', 'nube2', 'nube3', 'madera', 'terreno'].map(async (n) => {
    tx[n] = await cargador.loadAsync(`/figuras/${n}.webp`)
    tx[n].colorSpace = T.SRGBColorSpace
    tx[n].anisotropy = 8
  }))
  await Promise.all(['400 30px "IM Fell DW Pica"', '700 30px "Alegreya Sans"'].map((f) => document.fonts.load(f))).catch(() => {})
  const pintar = (w, h, fn) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h)
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t
  }
  const brillo = pintar(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(0.25, '#ffffff99'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) })
  const sombra = pintar(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 62); r.addColorStop(0, '#000c'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) })
  const grano = pintar(512, 512, (g) => {
    g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, 512, 512)
    for (let k = 0; k < 70; k++) { const x = Math.random() * 512, y = Math.random() * 512, r = 30 + Math.random() * 70, d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, k % 2 ? '#ffffff55' : '#8c8c8c44'); d.addColorStop(1, '#0000'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2) }
    for (let k = 0; k < 5200; k++) { g.fillStyle = k % 2 ? '#ffffff66' : '#5a5a5a3d'; g.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 2 + Math.random() * 4) }
  })
  const simbolo = {}
  const texSimbolo = (s, color) => (simbolo[s + color] ??= pintar(96, 96, (g) => { g.font = '66px "Segoe UI Symbol", "Noto Sans Symbols 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 12; g.fillText(s + '\uFE0E', 48, 52) }))

  // ── Materiales y piezas compartidas
  const mats = {}
  const mat = (color, brilla) => (mats[color + brilla] ??= new T.MeshStandardMaterial({ color, roughness: 0.62, metalness: ['#e0b84a', '#d4af37', '#c9a94b'].includes(color) ? 0.45 : 0.03, ...(brilla ? { emissive: color, emissiveIntensity: 1.1 } : {}) }))
  const imagen = (n, alto) => {
    const t = tx[n], s = new T.Sprite(new T.SpriteMaterial({ map: t, alphaTest: 0.35, transparent: true }))
    s.center.set(0.5, 0); s.userData.base = [alto * t.image.width / t.image.height, alto]; s.scale.set(...s.userData.base, 1); return s
  }
  const halo = (color, tam, op = 0.8) => { const s = new T.Sprite(new T.SpriteMaterial({ map: brillo, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); s.scale.set(tam, tam, 1); return s }
  const nube = (k, tam, op, color = '#ffffff') => { const t = tx[`nube${1 + (k % 3)}`], s = new T.Sprite(new T.SpriteMaterial({ map: t, color, transparent: true, opacity: op, depthWrite: false })); s.scale.set(tam, tam * t.image.height / t.image.width, 1); return s }
  const domo = ([a, b, c]) => {
    const t = pintar(4, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, a); r.addColorStop(0.36, b); r.addColorStop(0.53, c); r.addColorStop(0.68, b); r.addColorStop(1, a); g.fillStyle = r; g.fillRect(0, 0, 4, 256) })
    return new T.Mesh(new T.SphereGeometry(120, 32, 24), new T.MeshBasicMaterial({ map: t, side: T.BackSide, depthWrite: false, fog: false }))
  }
  const estrellas = (n) => {
    const p = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { const y = Math.random() * 1.5 - 0.5, a = Math.random() * 6.283, r = Math.sqrt(Math.max(0, 1 - y * y)); p.set([Math.cos(a) * r * 110, y * 110, Math.sin(a) * r * 110], i * 3) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3))
    return new T.Points(g, new T.PointsMaterial({ map: brillo, size: 1.5, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: '#fff3d0' }))
  }
  const luces = (esc, calida = '#ffe0b4') => {
    esc.add(new T.HemisphereLight('#d5d4ff', '#8a6a5a', 2.1))
    const s = new T.DirectionalLight(calida, 2.6); s.position.set(7, 14, 8); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03
    Object.assign(s.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, far: 40 }); esc.add(s)
  }
  const pieza = (padre, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o }

  /* ── Escena del tablero ── */
  const esc = new T.Scene()
  esc.add(domo(NOCHE), estrellas(420)); luces(esc)
  const luna = new T.Sprite(new T.SpriteMaterial({ map: pintar(256, 256, (g) => { g.shadowColor = '#ffe9b0'; g.shadowBlur = 34; g.fillStyle = '#fff1c9'; g.beginPath(); g.arc(128, 128, 78, 0.5, 4.2); g.arc(162, 104, 72, 3.85, 0.85, true); g.fill() }), transparent: true, depthWrite: false })); luna.scale.set(20, 20, 1); luna.position.set(-46, 7, -78); esc.add(luna)
  const mar = new T.Group(); esc.add(mar)
  for (let i = 0, n = movil ? 34 : 60; i < n; i++) {
    const a = i * 2.399, r = 17 + 52 * (i / n), lejos = i / n
    const c = nube(i, 13 + 22 * lejos + (i % 5) * 1.5, 0.95, ['#ffffff', '#e8d6ef', '#ffe3d6', '#cfc8ea'][i % 4])
    c.position.set(Math.cos(a) * r, -5.5 + (i % 4) * 0.7 + lejos * (i % 3 === 0 ? 12 : 3), Math.sin(a) * r); mar.add(c)
  }
  const maderaDe = (rx, ry, color = '#ffffff') => { const t = tx.madera.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t, color, roughness: 0.75 }) }
  const mesaMat = maderaDe(4, 4, '#b9a6b4'); mesaMat.transparent = true
  mesaMat.alphaMap = pintar(256, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); const r = g.createRadialGradient(128, 128, 74, 128, 128, 127); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 256, 256) })
  const suelo = pieza(esc, new T.PlaneGeometry(38, 38), mesaMat, 0, -1.02, 0); suelo.rotation.x = -Math.PI / 2; suelo.castShadow = false
  const canto = new T.MeshStandardMaterial({ roughness: 0.6, map: pintar(2048, 128, (g, w, h) => {
    g.drawImage(tx.madera.image, 0, 0, 1024, 130, 0, 0, w, h); g.fillStyle = '#2a120866'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b250'; g.lineWidth = 5; g.lineCap = 'round'
    g.strokeRect(-9, 12, w + 18, h - 24); g.lineWidth = 4
    for (let x = 64; x < w; x += 128) for (const s of [1, -1]) { g.beginPath(); g.moveTo(x, 64); g.bezierCurveTo(x + s * 20, 24, x + s * 56, 34, x + s * 50, 62); g.arc(x + s * 38, 62, 12, 0, s * 4.4, s < 0); g.moveTo(x + s * 8, 76); g.quadraticCurveTo(x + s * 34, 102, x + s * 62, 84); g.stroke() }
  }) })
  const tapa = maderaDe(1.5, 1.5, '#a07860')
  const caja = pieza(esc, new T.BoxGeometry(14.6, 1, 14.6), [canto, canto, tapa, tapa, canto, canto], 0, -0.51, 0); caja.castShadow = false
  for (const s of [-1, 1]) { pieza(esc, new T.BoxGeometry(14.6, 0.2, 0.62), tapa, 0, 0.08, s * 6.98); pieza(esc, new T.BoxGeometry(0.62, 0.2, 13.4), tapa, s * 6.98, 0.08, 0); pieza(esc, new T.BoxGeometry(13.2, 0.05, 0.05), mat('#d4af37'), 0, 0.17, s * 6.6); pieza(esc, new T.BoxGeometry(0.05, 0.05, 13.2), mat('#d4af37'), s * 6.6, 0.17, 0) }

  // Casillas: se dibujan en un lienzo y se vuelven a pintar cuando cambia un dominio.
  const imgIcono = await Promise.all(iconos.map((svg) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` })))
  const LZ = 2048, U = LZ / 13
  const lienzoTab = document.createElement('canvas'); lienzoTab.width = lienzoTab.height = LZ
  const texTab = new T.CanvasTexture(lienzoTab); texTab.colorSpace = T.SRGBColorSpace; texTab.anisotropy = Math.min(16, render.capabilities.getMaxAnisotropy())
  const pintarCasillas = (estado) => {
    const g = lienzoTab.getContext('2d'); g.fillStyle = '#4a2c1c'; g.fillRect(0, 0, LZ, LZ); g.textAlign = 'center'; g.textBaseline = 'middle'
    TABLERO.forEach((c, i) => {
      const [x, z] = centro3D(i), esquina = i % 5 === 0, w = (esquina ? 2.5 : 2) * U - 7, h = 2.5 * U - 7, p = estado.planes[i]
      g.save(); g.translate((x + 6.5) * U, (z + 6.5) * U)
      const base = () => { const r = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); if (esquina) { r.addColorStop(0, '#f3dfa4'); r.addColorStop(1, '#d6b35c') } else { r.addColorStop(0, '#fbf3de'); r.addColorStop(1, '#e6d3ab') } return r }
      if (esquina) { g.fillStyle = base(); g.fillRect(-w / 2, -w / 2, w, w); g.strokeStyle = '#a8842299'; g.lineWidth = 4; g.strokeRect(-w / 2 + 12, -w / 2 + 12, w - 24, w - 24) }
      g.rotate(giroCasilla(i))
      if (!esquina) { g.fillStyle = base(); g.fillRect(-w / 2, -h / 2, w, h) }
      if (c.reino) { g.fillStyle = c.reino === 'espejo' ? '#3f5fae' : '#8c2f45'; g.fillRect(-w / 2, -h / 2, w, 66); g.fillStyle = '#d4af37'; g.fillRect(-w / 2, -h / 2 + 66, w, 5) }
      const fig = c.tipo === 'buho' || c.tipo === 'oraculo' ? tx[c.tipo].image : null
      if (fig) { const a = 185; g.drawImage(fig, -a * fig.width / fig.height / 2, -h / 2 + 24, a * fig.width / fig.height, a) }
      else if (imgIcono[i]) { const t = esquina ? 132 : 104; g.drawImage(imgIcono[i], -t / 2, esquina ? -t + 14 : -h / 2 + 92, t, t) }
      g.fillStyle = '#33241b'; g.font = `400 ${esquina ? 42 : 39}px "IM Fell DW Pica"`
      const lineas = []; for (const pal of c.nombre.split(' ')) { const u = lineas.at(-1); if (u && g.measureText(`${u} ${pal}`).width < w - (esquina ? 60 : 22)) lineas[lineas.length - 1] = `${u} ${pal}`; else lineas.push(pal) }
      const y0 = esquina ? 52 : fig ? 72 : 58; lineas.forEach((l, k) => g.fillText(l, 0, y0 + (k - (lineas.length - 1) / 2) * 39))
      if (c.precio) {
        if (p) { g.fillStyle = COLOR[p.de]; g.fillRect(-w / 2, h / 2 - 58, w, 58) }
        g.fillStyle = p ? '#fff' : '#6b1d2f'; g.font = '700 38px "Alegreya Sans"'; g.fillText(p ? estado.jugadores[p.de].nombre.slice(0, 13) : `${c.precio}`, 0, h / 2 - 28)
      }
      g.restore()
    })
    texTab.needsUpdate = true
  }
  const cara = pieza(esc, new T.PlaneGeometry(13, 13), new T.MeshStandardMaterial({ map: texTab, roughness: 0.8 }), 0, 0.01, 0); cara.rotation.x = -Math.PI / 2; cara.castShadow = false

  // Paisaje central con río
  const agua = new T.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform float t;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec2 p = v * 2.6; float a = n(p + vec2(t*.25, t*.5)) * .6 + n(p * 2.3 - vec2(t*.4, -t*.3)) * .4;
        vec3 c = mix(vec3(.10,.22,.42), vec3(.32,.55,.70), a); float b = n(p * vec2(3., 7.) + vec2(t*.7, -t*.5)); c += vec3(1.,.86,.66) * smoothstep(.62, 1., a * .55 + b * .5) * .75; gl_FragColor = vec4(c, 1.); }` })
  const rio = new T.Mesh(new T.PlaneGeometry(8, 8), agua); rio.rotation.x = -Math.PI / 2; rio.position.y = 0.025; esc.add(rio)
  const tierra = pieza(esc, new T.PlaneGeometry(8, 8), new T.MeshStandardMaterial({ map: tx.terreno, transparent: true, roughness: 1 }), 0, 0.05, 0); tierra.rotation.x = -Math.PI / 2; tierra.castShadow = false
  const arbol = (padre, x, z, h, color, redondo) => { pieza(padre, new T.CylinderGeometry(h * 0.05, h * 0.08, h * 0.4, 6), mat('#5b3a26'), x, h * 0.2, z); if (redondo) { pieza(padre, new T.IcosahedronGeometry(h * 0.34, 1), mat(color), x, h * 0.62, z); pieza(padre, new T.IcosahedronGeometry(h * 0.24, 1), mat(color), x + h * 0.2, h * 0.5, z + h * 0.1) } else for (let k = 0; k < 3; k++) pieza(padre, new T.ConeGeometry(h * (0.28 - k * 0.06), h * 0.36, 8), mat(color), x, h * (0.42 + k * 0.2), z) }
  for (const [x, z, h] of [[-3.6, 0.3, 0.8], [-3.1, 0.9, 0.6], [-3.6, 1.6, 0.9], [-1.5, -3.5, 0.7], [-3.6, -3.5, 0.8], [3.6, -3.5, 0.9], [1.5, -3.5, 0.65], [3.6, 3.4, 0.9], [3, 3.6, 0.6], [-3.5, 3.5, 0.8], [-2.8, 3.6, 0.55]]) arbol(esc, x, z, h, '#4c7146')
  for (const [n, x] of [['palacio', -2.65], ['palacio-azul', 2.65]]) {
    const m = pieza(esc, new T.IcosahedronGeometry(1.35, 2), new T.MeshStandardMaterial({ color: '#7f8a5c', roughness: 1, flatShading: true }), x, -0.05, -1.75); m.scale.set(1, 0.28, 0.8)
    const c = imagen(n, 3.1); c.position.set(x, 0.24, -1.65); esc.add(c)
  }
  const arco = (x) => 0.3 + 0.62 * (1 - (x / 1.75) ** 2)
  const Z = -1.5
  const forma = new T.Shape(); forma.moveTo(-1.75, 0); for (let k = 0; k <= 24; k++) { const x = -1.75 + k * 3.5 / 24; forma.lineTo(x, arco(x) - 0.06) } forma.lineTo(1.75, 0)
  for (const [x, r] of [[1.02, 0.26], [0, 0.55], [-1.02, 0.26]]) { forma.lineTo(x + r, 0); forma.absarc(x, 0, r, 0, Math.PI, false) }
  const piedraMat = mat('#b7a78f')
  pieza(esc, new T.ExtrudeGeometry(forma, { depth: 0.74, bevelEnabled: false }), piedraMat, 0, 0.03, Z - 0.37)
  const piedras = Array.from({ length: PIEDRAS }, (_, i) => {
    const x = -1.575 + i * 0.35, ang = Math.atan(-2 * 0.62 * x / 1.75 ** 2)
    const m = pieza(esc, new T.BoxGeometry(0.33, 0.09, 0.66), new T.MeshStandardMaterial({ color: '#8f8576', roughness: 0.7 }), x, arco(x) + 0.02, Z); m.rotation.z = ang
    for (const s of [-1, 1]) { pieza(esc, new T.BoxGeometry(0.07, 0.26, 0.07), piedraMat, x, arco(x) + 0.12, Z + s * 0.37); const b = pieza(esc, new T.BoxGeometry(0.38, 0.06, 0.1), piedraMat, x, arco(x) + 0.27, Z + s * 0.37); b.rotation.z = ang }
    const l = halo('#ffc94d', 0.95, 0); l.position.set(x, arco(x) + 0.14, Z); esc.add(l)
    return { m, l, x }
  })
  const paseo = ROLES.map((r) => { const s = imagen(r, 0.95); esc.add(s); return s })
  const bruma = Array.from({ length: 7 }, (_, k) => { const c = nube(k, 2.6 + (k % 3) * 0.5, 0); c.position.set(-1.7 + k * 0.57, 0.55 + (k % 2) * 0.35, Z + 0.55 - (k % 3) * 0.35); esc.add(c); return c })

  // Fichas: figura sobre pedestal de madera con aro dorado
  const fichas = Object.fromEntries(ROLES.map((r) => {
    const g = new T.Group(); esc.add(g)
    const s = new T.Mesh(new T.PlaneGeometry(1.7, 1.7), new T.MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = 0.03; esc.add(s)
    pieza(g, new T.CylinderGeometry(0.46, 0.54, 0.16, 32), tapa, 0, 0.1, 0); const a = pieza(g, new T.TorusGeometry(0.5, 0.03, 8, 40), mat('#d4af37'), 0, 0.12, 0); a.rotation.x = Math.PI / 2
    const f = imagen(r, 2.15); f.material.map = tx[r].clone(); f.position.y = 0.17; g.add(f)
    const aro = new T.Mesh(new T.RingGeometry(0.62, 0.78, 48), new T.MeshBasicMaterial({ color: '#ffe08a', transparent: true, depthWrite: false, side: T.DoubleSide })); aro.rotation.x = -Math.PI / 2; aro.position.y = 0.035; esc.add(aro)
    return [r, { g, s, f, aro, casilla: null, de: null, a: null, t0: -9 }]
  }))
  const lugar = (r, i) => { const [x, z] = centro3D(i), a = giroCasilla(i), d = r === 'princesa' ? -0.46 : 0.46; return new T.Vector3(x + Math.cos(a) * d - Math.sin(a) * 0.35, 0, z + Math.sin(a) * d + Math.cos(a) * 0.35) }

  // Mazos de cartas sobre el tablero, como los de Suerte y Arca Comunal
  for (const [n, titulo, fondo, x, z, giro] of [['buho', 'Retos', '#6b1d2f', -2.75, 0.35, 0.25], ['oraculo', 'Preguntas', '#24407e', 1.75, 2.75, -0.3]]) {
    const g = new T.Group(); g.position.set(x, 0.06, z); g.rotation.y = giro; esc.add(g)
    const dorso = new T.MeshStandardMaterial({ roughness: 0.6, map: pintar(256, 384, (c) => { c.fillStyle = '#fbf3de'; c.fillRect(0, 0, 256, 384); c.fillStyle = fondo; c.fillRect(14, 14, 228, 356); c.strokeStyle = '#e0b84a'; c.lineWidth = 6; c.strokeRect(28, 28, 200, 328); const im = tx[n].image, h = 220, w = h * im.width / im.height; c.drawImage(im, 128 - w / 2, 52, w, h); c.fillStyle = '#ffe9b0'; c.font = '400 46px "IM Fell DW Pica"'; c.textAlign = 'center'; c.fillText(titulo, 128, 326) }) })
    const canto2 = mat('#efe3c4')
    for (let k = 0; k < 6; k++) { const m = pieza(g, new T.BoxGeometry(1.05, 0.05, 1.55), [canto2, canto2, k === 5 ? dorso : canto2, canto2, canto2, canto2], (k % 2) * 0.03, 0.03 + k * 0.055, (k % 3) * 0.02); m.rotation.y = Math.sin(k * 4) * 0.05 }
  }

  // Construcciones de los dominios
  const obras = new T.Group(); esc.add(obras)
  const construir = (planes) => {
    obras.clear()
    for (const [i, p] of Object.entries(planes)) {
      const [x, z] = centro3D(+i), a = giroCasilla(+i), px = x + Math.sin(a) * 1.32, pz = z - Math.cos(a) * 1.32
      const b = pieza(obras, new T.CylinderGeometry(0.33, 0.38, 0.1, 28), mat(COLOR[p.de]), px, 0.06, pz); b.name = 'base'
      const enTira = (lado, fuera) => [x + Math.cos(a) * lado + Math.sin(a) * fuera, z + Math.sin(a) * lado - Math.cos(a) * fuera]
      const casita = (lado, w, h, largo, color, techo) => {
        const g = new T.Group(), [cx, cz] = enTira(lado, 0.98); g.position.set(cx, 0.02, cz); g.rotation.y = -a; obras.add(g)
        pieza(g, new T.BoxGeometry(largo, h, w), mat(color), 0, h / 2, 0)
        const f = new T.Shape(); f.moveTo(-w * 0.62, 0); f.lineTo(0, w * 0.55); f.lineTo(w * 0.62, 0); f.closePath()
        const t = pieza(g, new T.ExtrudeGeometry(f, { depth: largo * 1.12, bevelEnabled: false }), mat(techo), -largo * 0.56, h, 0); t.rotation.y = Math.PI / 2
      }
      if (p.nivel === 3) casita(-0.55, 0.42, 0.42, 0.72, '#c22f3d', '#8f1c2a'); else for (let k = 0; k < p.nivel; k++) casita(k ? 0.72 : -0.72, 0.34, 0.28, 0.36, '#2f8f4e', '#1f6b39')
      if (p.nivel) { const c = imagen(['', 'torreta', 'fortaleza', 'palacio'][p.nivel], [0, 1.25, 1.3, 1.85][p.nivel]); c.position.set(px, 0.1, pz); obras.add(c) }
      else { pieza(obras, new T.CylinderGeometry(0.025, 0.025, 0.95, 8), mat('#d4af37'), px, 0.55, pz); pieza(obras, new T.BoxGeometry(0.5, 0.3, 0.03), mat(COLOR[p.de]), px + 0.25, 0.85, pz); pieza(obras, new T.SphereGeometry(0.06, 12, 8), mat('#d4af37'), px, 1.05, pz) }
    }
  }

  // Dados: el resultado ya está decidido; la trayectoria rueda hasta mostrarlo.
  const VALOR = [2, 5, 1, 6, 3, 4] // +x −x +y −y +z −z
  const NORMAL = { 2: [1, 0, 0], 5: [-1, 0, 0], 1: [0, 1, 0], 6: [0, -1, 0], 3: [0, 0, 1], 4: [0, 0, -1] }
  const TD = 1.2
  const dadoMat = VALOR.map((v) => new T.MeshStandardMaterial({ roughness: 0.35, map: pintar(256, 256, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.fillStyle = v === 1 ? '#c01733' : '#14101c'; for (const q of CARAS[v]) { g.beginPath(); g.arc(62 + ((q - 1) % 3) * 66, 62 + Math.floor((q - 1) / 3) * 66, v === 1 ? 42 : 29, 0, 7); g.fill() } }) }))
  const dados = [0, 1].map((k) => { const m = pieza(esc, new RoundedBoxGeometry(TD, TD, TD, 4, 0.13), dadoMat); m.visible = false; return { m, k, t0: 0, fin: new T.Quaternion(), eje: new T.Vector3(1, 0, 0.3).normalize(), desde: new T.Vector3(), hasta: new T.Vector3() } })
  const lanzar = (valores) => dados.forEach((d, k) => {
    d.fin.setFromUnitVectors(new T.Vector3(...NORMAL[valores[k]]), new T.Vector3(0, 1, 0)).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (Math.random() - 0.5) * 0.7))
    const az = control.getAzimuthalAngle(); d.desde.set(Math.sin(az) * 9 + (k ? 1.4 : -1.4), 5, Math.cos(az) * 9); d.hasta.set(k ? 0.55 : -1.35, 0, 2.35 + (k ? 0.3 : -0.15))
    const v = d.hasta.clone().sub(d.desde); d.eje.set(v.z, 0, -v.x).normalize(); d.t0 = reloj() + k * 0.09; d.m.visible = true; d.quieto = false
  })
  const BOTES = [[0, 0.3, 5], [0.3, 0.55, 1.7], [0.55, 0.73, 0.75], [0.73, 0.85, 0.25]]
  const q1 = new T.Quaternion(), m4 = new T.Matrix4()
  const moverDado = (d, ahora) => {
    if (!d.m.visible || d.quieto) return
    const k = limitar((ahora - d.t0) / (calma ? 0.01 : TIEMPO.dados / 1000 - 0.15)), av = 1 - (1 - k) ** 2.3
    d.m.position.lerpVectors(d.desde, d.hasta, av)
    let y = 0; for (const [a, b, h] of BOTES) if (k >= a && k < b) { const u = (k - a) / (b - a); y = a === 0 ? h * (1 - u * u) : h * 4 * u * (1 - u) }
    d.m.quaternion.copy(q1.setFromAxisAngle(d.eje, 17 * (1 - Math.min(1, k / 0.94)) ** 1.7)).multiply(d.fin)
    const e = m4.makeRotationFromQuaternion(d.m.quaternion).elements; d.m.position.y = 0.06 + y + (TD / 2) * (Math.abs(e[1]) + Math.abs(e[5]) + Math.abs(e[9])) * (k < 1 ? 0.9 : 1); d.quieto = k >= 1
  }

  /* ── Mundos de las casillas ── */
  const mundos = {}
  const crearMundo = (i) => {
    const M = mundoDe(i), sc = new T.Scene(), g = new T.Group(), anims = [], visitas = []
    sc.add(domo(M.cielo), g); luces(sc, M.luz)
    if (!['jardin', 'salida'].includes(TABLERO[i].tipo)) sc.add(estrellas(240))
    for (let k = 0; k < (movil ? 16 : 26); k++) { const a = k * 2.399, r = 9 + k * 1.5, c = nube(k, 10 + k * 0.7, 0.92, k % 2 ? '#ffffff' : M.cielo[2]); c.position.set(Math.cos(a) * r, -4.6 + (k % 4) * 0.6 + k * 0.1, Math.sin(a) * r - 4); sc.add(c); anims.push((t) => { c.position.x += Math.sin(t * 0.15 + k) * 0.002 }) }
    pieza(g, new T.CylinderGeometry(5.2, 5, 0.5, 48), new T.MeshStandardMaterial({ color: M.suelo, map: grano, roughness: 0.95 }), 0, -0.25, 0)
    const roca = new T.ConeGeometry(5, 5.5, 22, 7); const rp = roca.attributes.position; for (let k = 0; k < rp.count; k++) { const f = 1 + 0.16 * Math.sin(rp.getX(k) * 2.7 + rp.getY(k) * 3.1) * Math.cos(rp.getZ(k) * 2.3 + rp.getY(k)); rp.setX(k, rp.getX(k) * f); rp.setZ(k, rp.getZ(k) * f) } roca.computeVertexNormals()
    const rm = pieza(g, roca, new T.MeshStandardMaterial({ color: '#7d6a62', roughness: 1, flatShading: true }), 0, -3.2, 0); rm.rotation.x = Math.PI
    const P = (geo, color, x, y, z, padre, brilla) => pieza(padre ?? g, geo, mat(color, brilla), x, y, z)
    const u = {
      anim: (f) => anims.push(f),
      gira: (o, v = 0.6) => anims.push((t) => { o.rotation.y = t * v }),
      late: (o) => anims.push((t) => { const s = 1 + 0.09 * Math.max(0, Math.sin(t * 7)); o.scale.set(s, 1, s) }),
      flota: (o, a) => { const y = o.position.y; anims.push((t) => { o.position.y = y + Math.sin(t * 1.7) * a }) },
      caja: (w, h, d, c, x, y, z) => P(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.15), c, x, y, z),
      cil: (a, b, h, c, x, y, z) => P(new T.CylinderGeometry(a, b, h, 36), c, x, y, z),
      esf: (r, c, x, y, z, padre, brilla) => P(new T.SphereGeometry(r, 20, 14), c, x, y, z, padre, brilla),
      toro: (r, g2, c, x, y, z, arcoT = Math.PI * 2) => P(new T.TorusGeometry(r, g2, 12, 60, arcoT), c, x, y, z),
      img: (n, h, x, y, z) => { const s = imagen(n, h); s.position.set(x, y, z); g.add(s); return s },
      // Figura que solo aparece mientras se juega a eso.
      visita: (juego, n, h, x, y, z) => { const s = u.img(n, h, x, y, z); s.visible = false; visitas.push([juego, s]); u.flota(s, 0.05) },
      halo: (c, tam, x, y, z) => { const s = halo(c, tam, 0.75); s.position.set(x, y, z); g.add(s); anims.push((t) => { s.material.opacity = 0.65 + 0.15 * Math.sin(t * 1.6) }); return s },
      disco: (r, c, x, y, z) => { const m = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, side: T.DoubleSide })); m.position.set(x, y, z); g.add(m); u.halo(c, r * 3.6, x, y, z - 0.1); return m },
      arbol: (x, z, h, c, redondo) => arbol(g, x, z, h, c, redondo),
      flores: (n) => { const cols = ['#e8788f', '#ffd977', '#ffffff', '#c79be8']; for (let k = 0; k < n; k++) { const a = k * 2.399, r = 1.9 + 3 * Math.sqrt((k + 0.5) / n), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.22 + (k % 3) * 0.08; P(new T.CylinderGeometry(0.015, 0.015, h, 5), '#4d7a3d', x, h / 2, z); P(new T.IcosahedronGeometry(0.09, 0), cols[k % 4], x, h, z) } },
      vela: (x, y, z) => { u.cil(0.06, 0.06, 0.4, '#fff6e0', x, y + 0.2, z); const l = halo('#ffc35c', 0.9, 0.9); l.position.set(x, y + 0.5, z); g.add(l); P(new T.SphereGeometry(0.05, 8, 8), '#ffe08a', x, y + 0.47, z, g, true); anims.push((t) => { const s = 0.85 + 0.12 * Math.sin(t * 9 + x * 9); l.scale.set(s, s, 1) }) },
      mesa: (x, z, mantel) => { u.cil(1.25, 1.35, 0.1, mantel, x, 1.05, z); u.cil(1.25, 1.42, 0.75, mantel, x, 0.66, z); for (const s of [-1, 1]) { u.cil(0.32, 0.26, 0.05, '#ffffff', x + s * 0.72, 1.13, z); u.esf(0.13, '#d9584f', x + s * 0.72, 1.24, z) } for (const s of [-0.22, 0, 0.22]) u.vela(x + s, 1.1 + (s ? 0 : 0.12), z - 0.1) },
      vidrio: (a, b, h, x, y, z) => { const m = new T.Mesh(new T.CylinderGeometry(a, b, h, 36, 1, true), new T.MeshStandardMaterial({ color: '#dcefff', transparent: true, opacity: 0.32, roughness: 0.05, side: T.DoubleSide, depthWrite: false })); m.position.set(x, y, z); g.add(m) },
      foco: (x, c) => { const m = new T.Mesh(new T.ConeGeometry(1.1, 6, 32, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false })); m.position.set(x, 3.3, -0.9); g.add(m); anims.push((t) => { m.rotation.z = Math.sin(t * 0.8 + x) * 0.18 }) },
      ajedrez: (r) => { const t = pintar(256, 256, (c) => { for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { c.fillStyle = (a + b) % 2 ? '#f6ead0' : '#a34b5e'; c.fillRect(a * 32, b * 32, 32, 32) } }); const m = pieza(g, new T.CircleGeometry(r * 1.2, 48), new T.MeshStandardMaterial({ map: t, roughness: 0.25 }), 0, 0.02, 0); m.rotation.x = -Math.PI / 2 },
      niebla: (n) => { for (let k = 0; k < n; k++) { const c = nube(k, 5 + (k % 3), 0.62, '#dfe4f2'), x0 = -5 + k * 1.25; c.position.set(x0, 0.7 + (k % 4) * 0.75, -2 + (k % 3) * 1.5); g.add(c); anims.push((t) => { c.position.x = x0 + Math.sin(t * 0.25 + k) * 0.9 }) } },
      remolino: (r, x, y, z) => { const m = new T.Mesh(new T.CircleGeometry(r, 64), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float t; void main(){ float r = length(v) * 2., a = atan(v.y, v.x); float s = .5 + .5 * sin(a * 3. + r * 11. - t * 2.4); vec3 c = mix(vec3(.16,.08,.42), vec3(.45,.92,1.), s * r); c += vec3(1.,.92,.75) * pow(1. - r, 3.); gl_FragColor = vec4(c, 1.); }' })); m.position.set(x, y, z); g.add(m); anims.push((t) => { m.material.uniforms.t.value = t }) },
      pantalla: (w, h, x, y, z) => { const t = pintar(512, 288, (c) => { const r = c.createLinearGradient(0, 0, 0, 288); r.addColorStop(0, '#38427e'); r.addColorStop(1, '#ffb48a'); c.fillStyle = r; c.fillRect(0, 0, 512, 288); c.fillStyle = '#fff3cc'; c.beginPath(); c.arc(256, 170, 46, 0, 7); c.fill(); c.fillStyle = '#2b1c3f'; c.beginPath(); c.moveTo(0, 288); c.quadraticCurveTo(120, 180, 250, 236); c.quadraticCurveTo(390, 170, 512, 288); c.fill(); for (const [n, px] of [['princesa', 206], ['principe', 252]]) { const im = tx[n].image; c.drawImage(im, px, 140, 100 * im.width / im.height, 100) } }); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); g.add(m); u.halo('#8fb0ff', 8, x, y, z - 0.4) },
      simbolos: (lista, n, color) => { for (let k = 0; k < n; k++) { const s = new T.Sprite(new T.SpriteMaterial({ map: texSimbolo(lista[k % lista.length], color), transparent: true, depthWrite: false })), a0 = k * 2.399, r = 2.4 + (k % 4) * 0.75, y0 = 1.4 + ((k * 0.73) % 3.6), e = 0.42 + (k % 3) * 0.14; s.scale.set(e, e, 1); g.add(s); const f = (t) => s.position.set(Math.cos(a0 + t * 0.16) * r, y0 + Math.sin(t * 0.9 + k) * 0.25, Math.sin(a0 + t * 0.16) * r * 0.7 - 0.4); f(0); anims.push(f) } },
    }
    M.hacer(u)
    const n = 60, pp = new Float32Array(n * 3); for (let k = 0; k < n; k++) pp.set([(Math.random() - 0.5) * 10, Math.random() * 6, (Math.random() - 0.5) * 8], k * 3)
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); const pts = new T.Points(pg, new T.PointsMaterial({ map: brillo, color: M.luz, size: 0.2, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); g.add(pts)
    anims.push((t, dt) => { for (let k = 0; k < n; k++) { pp[k * 3 + 1] = (pp[k * 3 + 1] + dt * (0.15 + (k % 5) * 0.05)) % 6; pp[k * 3] += Math.sin(t + k) * dt * 0.15 } pg.attributes.position.needsUpdate = true })
    const gente = Object.fromEntries(ROLES.map((r) => { const s = imagen(r, 2.5), so = new T.Mesh(new T.PlaneGeometry(1.9, 1.2), new T.MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false })); so.rotation.x = -Math.PI / 2; g.add(s, so); return [r, { s, so }] }))
    return { sc, anims, vestir(rol, juego) {
      for (const [j, s] of visitas) s.visible = j === juego
      const ambos = [...PARA_DOS, 'plan'].includes(TABLERO[i].tipo)
      for (const r of ROLES) { const { s, so } = gente[r], lado = r === 'princesa' ? -1 : 1, d = M.juntos ?? 2.25; s.visible = so.visible = ambos || r === rol; s.position.set(lado * d, 0.03, 1.5); so.position.set(lado * d, 0.04, 1.5) }
    } }
  }

  /* ── Cámara y ciclo ── */
  const t00 = performance.now()
  const reloj = () => (performance.now() - t00) / 1000
  let calma = false, activo = null, vertical = false, meta = null, props = null, tiradaVista, planesVistos = '', nombresVistos = '', cuadro = 0, previo = 0, seguir = false, fuerza = 3
  const casa = () => {
    const d = vertical ? limitar(14.3 / camara.aspect, 20, 40) : limitar(32 / camara.aspect, innerHeight <= 540 ? 15.5 : 18.5, 26), az = vertical ? 0.04 : 0.5, el = vertical ? 1.02 : 0.56
    return { p: new T.Vector3(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d), o: new T.Vector3(0, 0, vertical ? 0.4 : 0) }
  }
  const irA = (m, f = 3) => { meta = m; fuerza = f; control.enabled = false }
  const vistaMundo = () => ({ p: new T.Vector3(0, 3.6, vertical ? 14.5 : 11.5), o: new T.Vector3(0, 2, 0) })
  const encuadrar = () => {
    const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return
    vertical = w < h; camara.aspect = w / h; camara.fov = vertical ? 52 : 46
    render.setSize(w, h, false)
    // Deja libre el lado donde aparece la carta.
    if (activo) camara.setViewOffset(w, h, vertical ? 0 : w * 0.17, vertical ? h * 0.2 : 0, w, h)
    else camara.setViewOffset(w, h, vertical ? 0 : w * 0.03, vertical ? h * 0.03 : h * 0.045, w, h)
    camara.updateProjectionMatrix()
  }
  const colocar = (m) => { camara.position.copy(m.p); control.target.copy(m.o); control.update() }
  const observador = new ResizeObserver(() => { const antes = vertical; encuadrar(); if (antes !== vertical) irA(activo ? vistaMundo() : casa()) }); observador.observe(lienzo)
  encuadrar(); colocar({ p: new T.Vector3(-14, 26, 44), o: new T.Vector3(0, 6, 0) })

  const v = new T.Vector3()
  const ciclo = () => {
    cuadro = requestAnimationFrame(ciclo)
    const t = reloj(), dt = Math.min(0.05, t - previo); previo = t
    if (seguir && !activo && props?.moviendo) {
      const enDados = t - dados[0].t0 < (TIEMPO.dados + TIEMPO.leer - 200) / 1000, f = fichas[props.estado.tirada.por]
      v.copy(enDados ? dados[0].hasta : f.g.position).setY(0.6); if (enDados) v.x = -0.4
      // Los dados se miran casi desde arriba para que se lean los puntos.
      const c = casa(), dir = enDados ? new T.Vector3(1.4, 9.5, 5.5) : c.p.sub(c.o).multiplyScalar(vertical ? 0.55 : 0.66); meta = { p: v.clone().add(dir), o: v.clone() }; fuerza = 2.4
    }
    if (meta) {
      const k = calma ? 1 : 1 - Math.exp(-dt * fuerza); camara.position.lerp(meta.p, k); control.target.lerp(meta.o, k)
      if (camara.position.distanceTo(meta.p) < 0.06 && !(seguir && props?.moviendo)) { meta = null; control.enabled = true }
    }
    control.update(calma ? 0 : dt)
    if (activo) { if (!calma) activo.anims.forEach((f) => f(t, dt)); render.render(activo.sc, camara); return }
    if (!calma) { mar.rotation.y = t * 0.006; agua.uniforms.t.value = t }
    dados.forEach((d) => moverDado(d, t))
    for (const r of ROLES) {
      const f = fichas[r]; if (!f.a) continue
      const k = calma ? 1 : limitar((t - f.t0) / (TIEMPO.paso / 1000 - 0.05)), tras = t - f.t0 - TIEMPO.paso / 1000 + 0.05
      f.g.position.lerpVectors(f.de, f.a, suave(k)); const alto = Math.sin(Math.PI * k) * f.salto; f.g.position.y = alto
      const turno = props?.estado.turno === r && props.estado.fase === 'juego'
      let e = 1; if (!calma) e = k < 1 ? 1 + 0.1 * Math.sin(Math.PI * k) : 1 - 0.16 * Math.exp(-tras * 9) * Math.cos(tras * 22) + (turno ? 0.018 * Math.sin(t * 2.6) : 0)
      f.f.scale.set(f.f.userData.base[0] * (2 - e), f.f.userData.base[1] * e, 1)
      f.s.position.set(f.g.position.x, 0.03, f.g.position.z); f.s.material.opacity = 0.9 - alto * 0.45; f.s.scale.setScalar(1 + alto * 0.25)
      f.aro.visible = turno && k >= 1; f.aro.position.set(f.g.position.x, 0.035, f.g.position.z); f.aro.material.opacity = 0.65 + 0.3 * Math.sin(t * 3.4); f.aro.scale.setScalar(1 + 0.05 * Math.sin(t * 3.4))
    }
    bruma.forEach((c, k) => { c.position.x = -1.7 + k * 0.57 + (calma ? 0 : Math.sin(t * 0.4 + k * 1.7) * 0.25) })
    render.render(esc, camara)
  }

  // Un toque corto elige casilla; arrastrar gira el tablero.
  let abajo = null
  const alBajar = (e) => { abajo = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null; if (meta && !props?.moviendo) { meta = null; control.enabled = true } }
  const rayo = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const alSubir = (e) => {
    if (!abajo || activo || props?.moviendo || Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 9 || performance.now() - abajo[2] > 600) return
    const b = lienzo.getBoundingClientRect(); rayo.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), camara)
    if (rayo.ray.intersectPlane(plano, v)) { const i = casillaEn(v.x, v.z); if (i >= 0) alTocar(i) }
  }
  const alPerder = (e) => { e.preventDefault(); alFallar() }
  lienzo.addEventListener('pointerdown', alBajar, true); lienzo.addEventListener('pointerup', alSubir); lienzo.addEventListener('webglcontextlost', alPerder)
  ciclo()

  return {
    empezar: () => irA(casa(), 1.5),
    centrar: () => irA(activo ? vistaMundo() : casa(), 4),
    actualizar(p) {
      const primera = !props; props = p; calma = p.calma
      const { estado, pos, moviendo } = p
      const nombres = ROLES.map((r) => estado.jugadores[r].nombre).join('|'), planes = JSON.stringify(estado.planes)
      if (planes !== planesVistos || nombres !== nombresVistos) { planesVistos = planes; nombresVistos = nombres; pintarCasillas(estado); construir(estado.planes) }
      const id = estado.tirada?.id
      if (id !== tiradaVista) { tiradaVista = id; if (id) { lanzar(estado.tirada.dados); if (primera) dados.forEach((d) => { d.t0 = -99 }) } else dados.forEach((d) => { d.m.visible = false }) }
      for (const r of ROLES) {
        const f = fichas[r]; if (f.casilla === pos[r]) continue
        const a = lugar(r, pos[r]), nueva = f.casilla == null; f.de = nueva ? a : f.g.position.clone().setY(0); f.a = a; f.t0 = nueva ? -9 : reloj(); f.salto = nueva ? 0 : 1.15; f.casilla = pos[r]
        // La figura mira hacia donde avanza en pantalla.
        const dx = a.clone().project(camara).x - f.de.clone().project(camara).x; if (Math.abs(dx) > 0.01) { const m = f.f.material.map, der = r === 'princesa' ? dx > 0 : dx < 0; m.repeat.x = der ? -1 : 1; m.offset.x = der ? 1 : 0 }
      }
      const n = Math.min(PIEDRAS, estado.piedras), luz = new Set(ORDEN.slice(0, n))
      piedras.forEach(({ m, l }, k) => { const on = luz.has(k); m.material.color.set(on ? '#ffd76a' : '#8f8576'); m.material.emissive.set(on ? '#d99a1e' : '#000000'); l.material.opacity = on ? 0.6 : 0 })
      const pa = Math.ceil(n / 2), pb = Math.floor(n / 2), xs = n >= PIEDRAS ? [-0.24, 0.24] : [-1.75 + pa * 0.3, 1.75 - pb * 0.3]
      paseo.forEach((s, k) => s.position.set(xs[k], arco(xs[k]) + 0.05, Z)); bruma.forEach((c) => { c.material.opacity = 0.72 * (1 - n / PIEDRAS); c.visible = n < PIEDRAS })
      if (moviendo !== seguir) { seguir = moviendo; if (moviendo) control.enabled = false; else if (!activo) irA(casa(), 2.2) }
      const quiere = p.mundo == null ? null : p.mundo
      if ((activo?.i ?? null) !== quiere) {
        activo = quiere == null ? null : (mundos[quiere] ??= Object.assign(crearMundo(quiere), { i: quiere }))
        encuadrar(); Object.assign(control, activo ? { minDistance: 6, maxDistance: 18, maxPolarAngle: 1.6 } : { minDistance: 8, maxDistance: 46, maxPolarAngle: 1.45 })
        if (activo) { const m = vistaMundo(); colocar({ p: m.p.clone().multiplyScalar(1.45).setX(3), o: m.o }); irA(m, 1.8) } else { const c = casa(); colocar({ p: c.p.clone().multiplyScalar(1.3), o: c.o }); irA(c, 1.8) }
      }
      activo?.vestir(p.rolMundo, estado.pendiente?.juego)
    },
    destruir() {
      cancelAnimationFrame(cuadro); observador.disconnect(); control.dispose()
      lienzo.removeEventListener('pointerdown', alBajar, true); lienzo.removeEventListener('pointerup', alSubir); lienzo.removeEventListener('webglcontextlost', alPerder)
      for (const s of [esc, ...Object.values(mundos).map((m) => m.sc)]) s.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose() } })
      render.dispose()
    },
  }
}

export function Mundo3D({ alTocar, alListo, alFallar, motorRef, ...props }) {
  const lienzo = useRef(null)
  const iconos = useRef(null)
  const ultimo = useRef(null)
  const tocar = useRef(alTocar)
  ultimo.current = props
  tocar.current = alTocar
  useEffect(() => {
    let vivo = true, motor
    const svgs = [...iconos.current.children].map((s) => s.outerHTML)
    crearMotor(lienzo.current, { iconos: svgs, alTocar: (i) => tocar.current(i), alFallar: () => vivo && alFallar() }).then((m) => {
      if (!vivo) return m.destruir()
      motor = motorRef.current = m; m.actualizar(ultimo.current); alListo()
    }).catch((e) => { console.error('Tablero 3D no disponible:', e); if (vivo) alFallar() })
    return () => { vivo = false; motorRef.current = null; motor?.destruir() }
  }, [])
  useEffect(() => { motorRef.current?.actualizar(props) })
  return <>
    <canvas ref={lienzo} className="fixed inset-0 size-full touch-none outline-none" aria-label="Tablero en tres dimensiones. Arrastra para girarlo, acerca con dos dedos y toca una casilla para visitarla." />
    <div ref={iconos} hidden>{TABLERO.map((c, i) => <c.icono key={i} width={128} height={128} color={c.reino === 'espejo' ? '#2f4a8a' : '#6b1d2f'} strokeWidth={1.5} />)}</div>
  </>
}
