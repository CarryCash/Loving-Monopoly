import { describe, expect, it } from 'vitest'
import { ASALTO, ASALTOS, AVISO, HECHIZO, LARGO, RECARGA, VIDA, VIDAS, avanzar, blancoEn, blancos, carrilDragon, combate, enAviso, nuevoCarruaje, pista, puntosTiro } from '../src/feria/reglas.js'

const media = (l) => l.reduce((a, b) => a + b, 0) / l.length
const ids = Array.from({ length: 200 }, (_, i) => 'juego' + i)
// ojo: cuánta distancia ve antes de decidir; 0 = no se mueve
function correr(id, ojo, dt = 1 / 60) {
  const cosas = pista(id), c = nuevoCarruaje()
  let pasos = 0
  while (c.d < LARGO) {
    if (++pasos > 20000) throw new Error('carrera sin fin')
    if (ojo) { const f = cosas.filter((o) => o.d > c.d && o.d < c.d + ojo); if (f.length) { const d = f[0].d, fila = f.filter((o) => o.d === d); const mal = fila.filter((o) => o.tipo === 'nube').map((o) => o.carril), bien = fila.find((o) => o.tipo === 'corazon'); c.carril = bien ? bien.carril : mal.includes(c.carril) ? [0, 1, 2].filter((k) => !mal.includes(k)).sort((a, b) => Math.abs(a - c.x) - Math.abs(b - c.x))[0] : c.carril } }
    avanzar(c, dt, cosas)
  }
  return c
}

describe('feria', () => {
  it('la pista es igual en los dos dispositivos y siempre tiene salida', () => {
    for (const id of ids) {
      expect(pista(id)).toEqual(pista(id))
      const filas = Map.groupBy(pista(id), (o) => o.d)
      for (const f of filas.values()) { expect(f.filter((o) => o.tipo === 'nube').length).toBeLessThan(3); expect(new Set(f.map((o) => o.carril)).size).toBe(f.length) }
    }
    expect(pista('a')).not.toEqual(pista('b'))
  })
  it('la carrera dura cerca de 30 segundos, premia esquivar y no depende de los cuadros por segundo', () => {
    const bien = ids.map((i) => correr(i, 11)), quieto = ids.map((i) => correr(i, 0))
    expect(Math.max(...bien.map((c) => c.choques))).toBe(0)
    const a = media(bien.map((c) => c.t)), b = media(quieto.map((c) => c.t))
    console.log('carrera', { bien: a, quieto: b })
    expect(a).toBeGreaterThan(22); expect(b).toBeLessThan(40); expect(b - a).toBeGreaterThan(4)
    for (const i of ids.slice(0, 40)) expect(Math.abs(correr(i, 11, 1 / 60).t - correr(i, 11, 1 / 20).t)).toBeLessThan(0.7)
  })
  it('el blanco no se sale y la puntería importa', () => {
    for (const id of ids.slice(0, 50)) for (const b of blancos(id)) for (let t = 0; t < 20; t += 0.1) expect(Math.abs(blancoEn(b, t))).toBeLessThanOrEqual(1)
    expect([0, 0.1, 0.18, 0.25, 0.32, 0.5].map(puntosTiro)).toEqual([10, 8, 6, 4, 2, 0])
  })
  it('la batalla se puede ganar con atención, pero no tocando al azar', () => {
    const golpes = (id, acierto) => { const { pasos } = combate(id); let g = 0; for (let t = 0; t < ASALTO * ASALTOS; t += RECARGA) if (!enAviso(t)) { const donde = Math.random() < acierto ? carrilDragon(pasos, t) : Math.floor(Math.random() * 3); g += carrilDragon(pasos, t + HECHIZO) === donde } return g }
    const atento = ids.map((i) => golpes(i, 0.85)), azar = ids.map((i) => golpes(i, 0))
    console.log('batalla', { atento: media(atento), azar: media(azar), fuegos: combate('a').fuegos.length })
    expect(atento.filter((g) => g >= VIDA).length / 200).toBeGreaterThan(0.85); expect(azar.filter((g) => g >= VIDA).length / 200).toBeLessThan(0.1)
    for (const id of ids) for (const f of combate(id).fuegos) expect(f.t % ASALTO - f.vuelo).toBeGreaterThan(AVISO - 0.01)
    expect(combate('a').fuegos.length).toBeGreaterThan(VIDAS * 2)
  })
})
