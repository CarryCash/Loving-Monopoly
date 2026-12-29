// Reglas puras de la Feria: pistas, blancos, asaltos y premios. Sin pantalla y sin red.
// Cada recorrido sale del id del juego, así los dos dispositivos ven exactamente lo mismo.

export const FERIA = {
  carrera: { nombre: 'Carrera de carruajes', corto: 'Esquiva nubes y llega antes', aLaVez: true },
  batalla: { nombre: 'Batalla con el dragón', corto: 'Uno ataca y otro cubre', aLaVez: true },
  tiro: { nombre: 'Tiro al corazón', corto: 'Cinco flechas, un blanco' },
  estrellas: { nombre: 'Lluvia de estrellas', corto: 'Atrapa todas las que puedas' },
  beso: { nombre: 'Ladrón de besos', corto: 'Recupera un beso robado' },
}
export const CON_MARCA = ['carrera', 'batalla', 'tiro']

export function azarDe(texto) {
  let h = 1779033703
  for (const c of String(texto)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353) >>> 0
  return () => { h = (h + 0x6d2b79f5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

/* Carrera: una pista de tres carriles */
export const LARGO = 345
const VELOCIDAD = 10
export function pista(id) {
  const azar = azarDe(id), cosas = []
  let libre = 1
  for (let d = 26; d < LARGO - 10; d += 12) {
    // Siempre queda un carril libre a un solo paso del anterior.
    const cerca = [0, 1, 2].filter((c) => Math.abs(c - libre) <= 1)
    libre = cerca[Math.floor(azar() * cerca.length)]
    const nubes = [0, 1, 2].filter((c) => c !== libre && azar() < 0.72)
    for (const carril of nubes) cosas.push({ d, carril, tipo: 'nube' })
    if (azar() < 0.55) cosas.push({ d, carril: libre, tipo: 'corazon' })
  }
  return cosas
}
export const nuevoCarruaje = () => ({ t: 0, d: 0, x: 1, carril: 1, turbo: 0, golpe: 0, corazones: 0, choques: 0, sigue: 0 })
// Avanza el carruaje y devuelve lo que tocó en este paso.
export function avanzar(c, dt, cosas) {
  const v = VELOCIDAD * (c.golpe > 0 ? 0.35 : c.turbo > 0 ? 1.45 : 1), antes = c.d
  c.d = Math.min(LARGO, c.d + v * dt)
  c.t += v ? (c.d - antes) / v : dt
  c.turbo = Math.max(0, c.turbo - dt); c.golpe = Math.max(0, c.golpe - dt)
  c.x += Math.sign(c.carril - c.x) * Math.min(Math.abs(c.carril - c.x), dt * 7)
  const toco = []
  while (c.sigue < cosas.length && cosas[c.sigue].d <= c.d) {
    const o = cosas[c.sigue]
    if (Math.abs(o.carril - c.x) < 0.5) {
      toco.push(c.sigue)
      if (o.tipo === 'corazon') { c.corazones++; c.turbo = 1; c.golpe = 0 } else { c.choques++; c.golpe = 0.9; c.turbo = 0 }
    }
    c.sigue++
  }
  return toco
}

/* Tiro: un corazón que va y viene, cada vez más rápido */
export const FLECHAS = 5
export const VUELO = 0.4
const ANCHO = 0.3
export function blancos(id) {
  const azar = azarDe(id)
  return Array.from({ length: FLECHAS }, (_, i) => ({ w: 1.5 + i * 0.4, f: azar() * 6.28, g: azar() * 6.28 }))
}
export const blancoEn = (b, t) => 0.78 * Math.sin(b.w * t + b.f) + 0.22 * Math.sin(b.w * 1.7 * t + b.g)
export const puntosTiro = (dx) => [[0.18, 10], [0.4, 8], [0.65, 6], [0.9, 4], [1.1, 2]].find(([k]) => Math.abs(dx) / ANCHO <= k)?.[1] ?? 0
export const ANCHO_BLANCO = ANCHO

/* Batalla: cuatro asaltos; en cada uno se cambian los papeles */
export const ASALTOS = 4
export const AVISO = 2 // segundos para leer quién hace qué
export const ASALTO = 10
export const VIDA = 22
export const VIDAS = 6
export const RECARGA = 0.75
export const HECHIZO = 0.35
export const asaltoEn = (t) => Math.min(ASALTOS - 1, Math.max(0, Math.floor(t / ASALTO)))
export const enAviso = (t) => t < 0 || t % ASALTO < AVISO
export const ataca = (asalto, actor, otro) => (asalto % 2 ? otro : actor)
export function combate(id) {
  const azar = azarDe(id), fuegos = [], pasos = [{ t: 0, carril: 1 }]
  for (let a = 0; a < ASALTOS; a++) {
    const vuelo = 1.35 - a * 0.15
    for (let u = AVISO + 1.4; u < ASALTO - 0.2; u += 1.35) fuegos.push({ t: a * ASALTO + u, vuelo, carril: Math.floor(azar() * 3) })
  }
  for (let t = AVISO; t < ASALTOS * ASALTO;) { const antes = pasos.at(-1).carril; pasos.push({ t, carril: (antes + 1 + Math.floor(azar() * 2)) % 3 }); t += 1.2 + azar() * 0.8 }
  return { fuegos, pasos }
}
export const carrilDragon = (pasos, t) => { let c = 1; for (const p of pasos) { if (p.t > t) break; c = p.carril } return c }

/* Resultados */
const entero = (v, a, b) => Math.min(b, Math.max(a, Math.round(Number(v)) || 0))
export function revisarMarca(juego, m) {
  if (!m || typeof m !== 'object') return null
  if (juego === 'carrera') return m.ms > 0 ? { ms: entero(m.ms, 15000, 180000), corazones: entero(m.corazones, 0, 40) } : null
  if (juego === 'tiro') return Array.isArray(m.puntos) && m.puntos.length === FLECHAS ? { puntos: m.puntos.map((p) => entero(p, 0, 10)) } : null
  if (juego === 'batalla') return { golpes: entero(m.golpes, 0, 60), fallos: entero(m.fallos, 0, 30), bloqueos: entero(m.bloqueos, 0, 30) }
  return null
}
export const suma = (m) => m.puntos.reduce((a, b) => a + b, 0)
export const segundos = (ms) => `${(ms / 1000).toLocaleString('es', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s`
// En las competencias los dos ganan algo; quien llega primero, más.
export function resolver(juego, marcas, nombre) {
  const [a, b] = ['princesa', 'principe'], x = marcas[a], y = marcas[b]
  if (juego === 'batalla') {
    const gana = x.golpes + y.golpes >= VIDA
    return { texto: gana ? '¡Vencieron al dragón entre los dos!' : 'El dragón escapó, pero ya les tiene respeto.', monto: gana ? 70 : 30, piedra: gana }
  }
  const dif = juego === 'carrera' ? y.ms - x.ms : suma(x) - suma(y)
  if (!dif) return { texto: '¡Empate perfecto!', monto: 60, piedra: false }
  const g = dif > 0 ? a : b
  return { texto: juego === 'carrera' ? `¡${nombre(g)} llegó primero!` : `¡${nombre(g)} tuvo mejor puntería!`, monto: { [a]: g === a ? 70 : 40, [b]: g === b ? 70 : 40 }, piedra: false }
}
