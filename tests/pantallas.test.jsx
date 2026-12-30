// Dibuja cada carta y cada juego de muchas partidas al azar: ninguna situación debe romper la pantalla.
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Evento } from '../src/App.jsx'
import { TABLERO } from '../src/contenido.js'
import { FERIA } from '../src/feria/reglas.js'
import { Juego } from '../src/juegos.jsx'
import { jugar, nuevaPartida, otro, PARA_DOS, ROLES } from '../src/reglas.js'

const nada = () => {}
function dibujar(estado) {
  const P = estado.pendiente
  for (const lado of [true, false]) for (const rol of ROLES) {
    if (PARA_DOS.includes(P.tipo)) for (const modo of ['local', 'linea']) renderToString(<Juego lado={lado} rol={rol} alCerrar={nada} juego={{ estado, enviar: nada, error: '', sala: { modo }, vivo: { emitir: nada, oir: () => nada } }} />)
    else renderToString(<Evento lado={lado} estado={estado} puedo={P.actor === rol} ocupado={false} enviar={nada} alCerrar={nada} />)
  }
}
const partida = (modo) => jugar(nuevaPartida({ princesa: 'Ana' }, [], { modo }), { tipo: 'ENTRAR', por: 'principe', nombre: 'Leo' })
const azar = (l) => l[Math.floor(Math.random() * l.length)]

// Todas las respuestas posibles; las que no valen devuelven el mismo estado.
const respuestas = (s) => {
  const P = s.pendiente, marca = { ms: 30000, corazones: 3, puntos: [10, 8, 6, 4, 0], golpes: 12, fallos: 1, bloqueos: 5 }
  const base = ['SI', 'NO', 'PAGAR', 'FAVOR', 'CAMBIAR', 'SEGUIR', 'LISTO'].map((tipo) => ({ tipo }))
  const extra = [{ tipo: 'TEXTO', texto: 'Un abrazo' }, { tipo: 'RESPONDER', opcion: 0 }, { tipo: 'RESPONDER', opcion: 1 }, { tipo: 'TRAZOS', trazos: [{ c: 1, p: [1, 1, 9, 9] }], rev: 1 }, { tipo: 'ADIVINAR', texto: 'casa' }, { tipo: 'RITMO', ms: 600 }, { tipo: 'ATRAPAR', cuantas: 4 }, { tipo: 'MARCA', marca }, ...Object.keys(FERIA).map((juego) => ({ tipo: 'ELEGIR', juego }))]
  return [...base, ...extra].flatMap((a) => ROLES.map((por) => ({ ...a, por, pid: P.id })))
}

describe('pantallas', () => {
  it.each(TABLERO.map((c, i) => [i, c.nombre]))('un regalo escondido en la casilla %i (%s) se puede abrir', (i) => {
    const s = partida('local'), r = s.turno
    s.regalos = [{ id: 'g', de: otro(r), casilla: i, clase: 'nota', texto: 'Te quiero' }]
    s.jugadores[r].pos = (i + TABLERO.length - 2) % TABLERO.length
    const n = jugar(s, { tipo: 'TIRAR', por: r, turno: s.turnos, dados: [1, 1] })
    expect(n.pendiente.tipo).toBe('regalo')
    dibujar(n)
  })

  it('los dos en la misma casilla, con y sin dueño', () => {
    for (const modo of ['local', 'linea']) for (let i = 0; i < TABLERO.length; i++) for (const nivel of TABLERO[i].precio ? [null, 0, 1, 2, 3] : [null]) for (const mio of [true, false]) {
      const s = partida(modo), r = s.turno
      if (nivel != null) s.planes[i] = { de: mio ? r : otro(r), nivel }
      s.jugadores[otro(r)].pos = i
      s.jugadores[r].pos = (i + TABLERO.length - 2) % TABLERO.length
      const n = jugar(s, { tipo: 'TIRAR', por: r, turno: s.turnos, dados: [1, 1] })
      expect(n.jugadores[r].pos).toBe(n.jugadores[otro(r)].pos)
      if (n.pendiente) dibujar(n)
    }
  })

  it('partidas al azar, con regalos', () => {
    for (let k = 0; k < 6; k++) {
      let s = partida(k % 2 ? 'local' : 'linea')
      for (let paso = 0; paso < 400 && s.fase === 'juego'; paso++) {
        if (Math.random() < 0.15) s = jugar(s, { tipo: 'REGALO', por: azar(ROLES), casilla: Math.floor(Math.random() * TABLERO.length), clase: azar(['flor', 'nota']), texto: 'Hola' })
        if (!s.pendiente) { s = jugar(s, { tipo: 'TIRAR', por: s.turno, turno: s.turnos }); continue }
        try { dibujar(s) } catch (e) { throw new Error(`${s.pendiente.tipo} en ${TABLERO[s.jugadores[s.pendiente.actor].pos].nombre}: ${e.message}`) }
        const n = respuestas(s).map((a) => jugar(s, a)).filter((x) => x !== s)
        expect(n.length).toBeGreaterThan(0)
        s = azar(n)
      }
    }
  }, 60000)
})
