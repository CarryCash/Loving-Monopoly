import { expect, it } from 'vitest'
import { FERIA } from '../src/feria/reglas.js'
import { PIEDRAS, RONDAS } from '../src/contenido.js'
import { PARA_DOS, REGALOS, ROLES, jugar, nuevaPartida, otro, riqueza } from '../src/reglas.js'

const partida = () => { const s = jugar(nuevaPartida({ princesa: 'Ana' }), { tipo: 'ENTRAR', por: 'principe', nombre: 'Leo' }); s.turno = 'princesa'; return s }
const resp = (s, tipo, extra) => jugar(s, { tipo, por: s.pendiente.actor, pid: s.pendiente.id, ...extra })

it('cientos de partidas al azar terminan sin errores y con cuentas sanas', () => {
  const N = Number(process.env.PARTIDAS) || 800
  let puentes = 0, metas = 0, rondas = 0, piedras = 0
  for (let k = 0; k < N; k++) {
    let s = partida(), pasos = 0
    while (s.fase === 'juego') {
      if (++pasos > 500) throw new Error('partida sin fin: ' + JSON.stringify(s.pendiente))
      if (Math.random() < 0.08) { const g = jugar(s, { tipo: 'REGALO', por: ROLES[pasos % 2], casilla: Math.floor(Math.random() * 20), clase: Object.keys(REGALOS)[pasos % 2], texto: 'hola' }); s = g }
      let p = s.pendiente
      let n
      if (!p) {
        const i = Object.keys(s.planes).find((x) => s.planes[x].de === s.turno && s.planes[x].nivel < 3)
        n = i && !s.mejoro && s.jugadores[s.turno].polvo > 500 ? jugar(s, { tipo: 'CONSTRUIR', por: s.turno, casilla: +i, turno: s.turnos }) : s
        if (n === s) n = jugar(s, { tipo: 'TIRAR', por: s.turno, turno: s.turnos })
      } else if (PARA_DOS.includes(p.tipo)) {
        const azar = () => Math.floor(Math.random() * 3), pide = (por, tipo, extra) => { const x = jugar(s, { tipo, por, pid: p.id, ...extra }); if (x !== s) s = x }
        n = s
        if (p.tipo === 'sorpresa') { s = jugar(s, { tipo: 'ELEGIR', por: p.actor, pid: p.id, juego: Object.keys(FERIA)[Math.floor(Math.random() * 5)] }); p = s.pendiente }
        for (const por of ROLES) for (const [tipo, extra] of [['RESPONDER', { opcion: azar() }], ['LISTO'], ['RITMO', { ms: 500 + azar() * 90 }], ['ATRAPAR', { cuantas: azar() * 4 }], ['SI'], ['MARCA', { marca: { ms: 26000 + azar() * 3000, golpes: 8 + azar() * 4, fallos: azar(), puntos: [azar(), 8, 6, 10, 4] } }]]) pide(por, tipo, extra)
        expect(s.pendiente.fin).toBeTruthy()
        n = jugar(s, { tipo: 'SEGUIR', por: p.actor, pid: p.id })
      } else {
        const saltar = Math.random() < 0.1
        const t = { comprar: 'SI', mejorar: 'SI', renta: Math.random() < 0.6 ? 'FAVOR' : 'PAGAR', 'favor-pedir': 'TEXTO', 'favor-aceptar': 'SI', carta: saltar ? 'NO' : 'SI', torre: 'SI', hechizo: saltar ? 'NO' : 'TEXTO', portal: 'TEXTO', jardin: 'SI', regalo: 'SI' }[p.tipo]
        n = resp(s, t, { texto: 'algo' })
        if (n === s) n = resp(s, 'NO')
      }
      expect(n).not.toBe(s)
      s = n
      for (const r of ROLES) if (!(s.jugadores[r].polvo >= 0) || !(riqueza(s, r) >= 0)) throw new Error('saldo inválido')
      for (const r of ROLES) { const c = s.cuentas.filter((x) => x.r === r); if (1000 + c.reduce((t, x) => t + x.monto, 0) !== s.jugadores[r].polvo || (c.length && c.at(-1).saldo !== s.jugadores[r].polvo)) throw new Error('las cuentas no cuadran') }
      if (s.piedras > PIEDRAS) throw new Error('piedras de más')
    }
    puentes += s.puente; metas += s.final.motivo === 'meta'; piedras += s.piedras; rondas += Math.min(RONDAS, s.turnos / 2)
    if (s.final.ganador) expect(ROLES).toContain(otro(s.final.ganador))
  }
  console.log({ puente: puentes / N, porMeta: metas / N, piedras: piedras / N, rondas: rondas / N })
}, 60000)
