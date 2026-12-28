import { describe, expect, it } from 'vitest'
import { CARTAS, META, TABLERO, cartasDe, riqueza, textoCarta, valesDe, jugar, nuevaPartida, renta, resumen, revisarConexion } from '../src/App.jsx'

const partida = () => { const s = jugar(nuevaPartida({ princesa: 'Ana' }), { tipo: 'ENTRAR', por: 'principe', nombre: 'Leo' }); s.turno = 'princesa'; return s }
const ir = (s, casilla) => { // coloca a quien juega para caer justo en la casilla con un 1+1
  const n = structuredClone(s); n.jugadores[n.turno].pos = (casilla + 18) % 20
  if (casilla < 2) n.jugadores[n.turno].polvo -= 200 // compensa el premio de la salida
  return jugar(n, { tipo: 'TIRAR', por: n.turno, turno: n.turnos, dados: [1, 1] })
}
const resp = (s, tipo, extra) => jugar(s, { tipo, por: s.pendiente.actor, pid: s.pendiente.id, ...extra })

describe('tablero', () => {
  it('tiene 20 casillas con el reparto pedido', () => {
    const n = (t) => TABLERO.filter((c) => c.tipo === t).length
    expect([TABLERO.length, n('plan'), n('buho'), n('oraculo'), n('portal')]).toEqual([20, 8, 3, 3, 2])
    expect([0, 5, 10, 15].map((i) => TABLERO[i].tipo)).toEqual(['salida', 'torre', 'jardin', 'hechizo'])
    for (const modo of ['linea', 'local']) for (const m of ['buho', 'oraculo', 'torre']) expect(cartasDe(m, modo).length).toBeGreaterThanOrEqual(20)
    for (const c of TABLERO.filter((x) => x.precio)) expect([c.vales.length, c.juntos.length]).toEqual([4, 4])
  })
})

describe('turnos', () => {
  it('compra, cobra y pasa el turno', () => {
    let s = ir(partida(), 1)
    s = resp(s, 'SI')
    expect(s.jugadores.princesa.polvo).toBe(880)
    expect(s.turno).toBe('principe')
    s = resp(ir(s, 1), 'PAGAR')
    expect(s.jugadores.principe.polvo).toBe(1000 - renta(1, 0))
    expect(s.jugadores.princesa.polvo).toBe(880 + renta(1, 0))
  })
  it('ignora a quien no le toca y las jugadas repetidas', () => {
    const s = partida()
    expect(jugar(s, { tipo: 'TIRAR', por: 'principe', turno: 0 })).toBe(s)
    const c = ir(s, 1)
    expect(jugar(c, { tipo: 'SI', por: 'principe', pid: c.pendiente.id })).toBe(c)
    const d = resp(c, 'SI')
    expect(jugar(d, { tipo: 'SI', por: 'princesa', pid: c.pendiente.id })).toBe(d)
    expect(jugar(d, { tipo: 'TIRAR', por: 'principe', turno: 0 })).toBe(d)
  })
  it('da 200 al pasar por la salida', () => {
    const s = partida(); s.jugadores.princesa.pos = 18
    expect(jugar(s, { tipo: 'TIRAR', por: 'princesa', turno: 0, dados: [1, 2] }).jugadores.princesa.polvo).toBe(1200)
  })
  it('el favor se pide, se rechaza, se acepta y enciende una piedra', () => {
    let s = resp(ir(partida(), 1), 'SI')
    s = resp(ir(s, 1), 'FAVOR')
    expect(s.pendiente.actor).toBe('princesa')
    s = resp(s, 'TEXTO', { texto: 'Una carta' })
    expect(s.pendiente.actor).toBe('principe')
    s = resp(s, 'NO')
    expect(s.pendiente.tipo).toBe('renta')
    s = resp(resp(resp(s, 'FAVOR'), 'TEXTO', { texto: 'Una canción' }), 'SI')
    expect(s.piedras).toBe(1)
    expect(s.promesas[0]).toMatchObject({ da: 'principe', recibe: 'princesa', texto: 'Una canción' })
    expect(resumen(s)).toContain('Una canción (de Leo para Ana)')
  })
  it('la torre y el hechizo hacen perder un turno', () => {
    let s = resp(ir(partida(), 5), 'NO')
    s = resp(ir(s, 10), 'SI')
    expect(s.turno).toBe('principe')
    expect(s.turnos).toBe(3)
    expect(resp(ir(partida(), 15), 'NO').jugadores.princesa.espera).toBe(1)
    expect(resp(ir(partida(), 5), 'PAGAR').jugadores.princesa.polvo).toBe(900)
  })
  it('la carta se cambia una vez y se puede saltar sin castigo', () => {
    let s = ir(partida(), 2)
    const primera = s.pendiente.carta
    s = resp(s, 'CAMBIAR')
    expect(s.pendiente.carta).not.toBe(primera)
    expect(resp(s, 'CAMBIAR')).toBe(s)
    s = resp(s, 'NO')
    expect([s.jugadores.princesa.polvo, s.piedras]).toEqual([1000, 0])
  })
  it('mejora hasta palacio, una vez por turno', () => {
    let s = resp(ir(partida(), 1), 'SI'); s.turno = 'princesa'
    const subir = (x) => jugar(x, { tipo: 'CONSTRUIR', por: 'princesa', casilla: 1, turno: x.turnos })
    s = subir(s); expect(s.planes[1].nivel).toBe(1)
    expect(subir(s)).toBe(s)
    for (const n of [2, 3]) { s.mejoro = false; s = subir(s); expect(s.planes[1].nivel).toBe(n) }
    s.mejoro = false; expect(subir(s)).toBe(s)
  })
  it('las cartas propias entran al mazo', () => {
    let s = jugar(partida(), { tipo: 'CARTA_NUEVA', por: 'principe', mazo: 'oraculo', texto: 'Nuestra broma' })
    const id = s.cartas[0].id
    expect(s.mazos.oraculo.slice(-5)).toContain(id)
    s = jugar(s, { tipo: 'CARTA_BORRAR', por: 'princesa', id })
    expect(s.mazos.oraculo).not.toContain(id)
  })
  it('gana quien llega a la meta y dicta el decreto', () => {
    let s = partida(); s.jugadores.princesa.polvo = META
    s = resp(ir(s, 10), 'SI')
    expect(s.final).toMatchObject({ motivo: 'meta', ganador: 'princesa' })
    expect(jugar(s, { tipo: 'DECRETO', por: 'principe', texto: 'x' })).toBe(s)
    s = jugar(s, { tipo: 'DECRETO', por: 'princesa', texto: 'Picnic' })
    expect(s.promesas.at(-1).texto).toBe('Picnic')
    expect(jugar(s, { tipo: 'REVANCHA', por: 'principe' })).toMatchObject({ fase: 'juego', promesas: [], turnos: 0 })
  })
})

it('el chat guarda los últimos 50 mensajes y pasa a la revancha', () => {
  let s = partida()
  delete s.chat // partidas guardadas antes de que existiera el chat
  for (let k = 0; k < 55; k++) s = jugar(s, { tipo: 'CHAT', por: k % 2 ? 'princesa' : 'principe', texto: `hola ${k}` })
  expect(s.chat).toHaveLength(50)
  expect(s.chat.at(-1)).toMatchObject({ de: 'principe', texto: 'hola 54' })
  expect(jugar(s, { tipo: 'CHAT', por: 'princesa', texto: '   ' })).toBe(s)
})

describe('conexión con Supabase', () => {
  const jwt = (role) => `x.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.y`
  it('limpia lo que se pegó', () => {
    expect(revisarConexion(' https://abc.supabase.co/rest/v1/ ', '"sb_publishable_1"')).toMatchObject({ url: 'https://abc.supabase.co', llave: 'sb_publishable_1' })
    expect(revisarConexion('abc.supabase.co', jwt('anon')).url).toBe('https://abc.supabase.co')
    expect(revisarConexion(undefined, undefined)).toEqual({ aviso: '' })
  })
  it('avisa de las confusiones y nunca acepta la llave secreta', () => {
    for (const k of ['sb_secret_1', jwt('service_role')]) { const c = revisarConexion('https://abc.supabase.co', k); expect(c.url).toBeUndefined(); expect(c.aviso).toMatch(/secreta/) }
    expect(revisarConexion('https://supabase.com/dashboard/project/abc', 'sb_publishable_1').aviso).toMatch(/panel/)
    expect(revisarConexion('hola mundo', 'sb_publishable_1').aviso).toMatch(/dirección/)
    expect(revisarConexion('https://abc.supabase.co', '').aviso).toMatch(/KEY/)
  })
})

describe('cartas sin repetir', () => {
  const caerEn = (s, casilla) => resp(ir(s, casilla), 'SI')
  it('no hay textos duplicados', () => {
    const todos = Object.values(CARTAS).flat().map((x) => x.toLowerCase())
    expect(new Set(todos).size).toBe(todos.length)
  })
  it('la torre pide una misión distinta cada vez y se puede cambiar', () => {
    let s = partida(); const vistas = []
    for (let k = 0; k < 20; k++) { s.turnos = 0; const c = ir(s, 5); vistas.push(textoCarta(c, c.pendiente.carta)); s = resp(c, 'SI') }
    expect(new Set(vistas).size).toBe(20)
    const c = ir(partida(), 5), d = resp(c, 'CAMBIAR')
    expect(d.pendiente).toMatchObject({ tipo: 'torre', cambiada: true })
    expect(d.pendiente.carta).not.toBe(c.pendiente.carta)
  })
  it('recuerda lo visto en revanchas y salas nuevas, y vuelve a empezar al agotarse', () => {
    let s = partida(); const total = cartasDe('oraculo', 'linea').length, vistas = []
    for (let k = 0; k < total; k++) {
      if (k === 20) { s.fase = 'final'; s = jugar(s, { tipo: 'REVANCHA', por: 'princesa' }) }
      if (k === 35) s = jugar(nuevaPartida({ princesa: 'Ana' }), { tipo: 'ENTRAR', por: 'principe', nombre: 'Leo', vistas: s.vistas })
      s.turnos = 0; s.piedras = 0; s.puente = false
      for (const r of ['princesa', 'principe']) s.jugadores[r].polvo = 500
      const c = ir(s, 4); vistas.push(c.pendiente.carta); s = resp(c, 'NO')
    }
    expect(new Set(vistas).size).toBe(total)
    s.turnos = 0
    expect(vistas).toContain(ir(s, 4).pendiente.carta)
  })
  it('a distancia no salen planes de comida o películas en persona', () => {
    const lejos = nuevaPartida(), cerca = nuevaPartida({}, [], { modo: 'local' })
    expect(valesDe(lejos, 6)).not.toEqual(valesDe(cerca, 6))
    expect(cartasDe('buho', 'linea').some((c) => c.startsWith('buhoJuntos'))).toBe(false)
    expect(cartasDe('buho', 'local').every((c) => c.startsWith('buhoJuntos'))).toBe(true)
  })
  it('sigue una partida guardada antes de estos cambios', () => {
    let s = partida(); for (const k of ['modo', 'vistas', 'cuentas']) delete s[k]
    s.mazos = { buho: ['buho:3'], oraculo: [] }
    s = caerEn(s, 2); s = caerEn(s, 5); s = caerEn(s, 10)
    expect(s.cuentas).toHaveLength(1)
  })
})

describe('puntos', () => {
  it('comprar y construir no cambian la fortuna; pagar la pasa de un reino al otro', () => {
    let s = resp(ir(partida(), 18), 'SI')
    expect([s.jugadores.princesa.polvo, riqueza(s, 'princesa')]).toEqual([720, 1000])
    s = resp(ir(s, 18), 'PAGAR')
    expect([riqueza(s, 'princesa'), riqueza(s, 'principe')]).toEqual([1080, 920])
    expect(s.cuentas.slice(-2)).toMatchObject([{ r: 'principe', monto: -80, saldo: 920 }, { r: 'princesa', monto: 80, saldo: 800 }])
  })
  it('la meta cuenta polvo y dominios, y gana la fortuna mayor', () => {
    const s = partida(); s.jugadores.princesa.polvo = META - 250; s.planes[13] = { de: 'princesa', nivel: 0 }; s.planes[1] = { de: 'princesa', nivel: 0 }
    expect(resp(ir(s, 10), 'SI').final).toMatchObject({ motivo: 'meta', ganador: 'princesa' })
  })
})
