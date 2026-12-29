// Reglas puras: reciben un estado y una acción, y devuelven el estado nuevo.
import { CARTAS, cartasDe, frase, INICIO, META, modoDe, NIVELES, PIEDRAS, PREMIO_CARTA, PREMIO_PORTAL, PREMIO_PUENTE, RESCATE, RONDAS, SALIDA, TABLERO } from './contenido.js'
import { FERIA, resolver, revisarMarca } from './feria/reglas.js'

export const ROLES = ['princesa', 'principe']
export const TITULO = { princesa: 'Princesa', principe: 'Príncipe' }
export const otro = (r) => (r === 'princesa' ? 'principe' : 'princesa')
const uid = () => Math.random().toString(36).slice(2, 10)
export const valesDe = (s, i) => (s.modo === 'local' ? TABLERO[i].juntos : TABLERO[i].vales)
const barajar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const limpiar = (t, n = 160) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

export const ronda = (s) => Math.min(RONDAS, Math.floor(s.turnos / 2) + 1)
export const renta = (i, nivel) => Math.round((TABLERO[i].precio * [0.3, 0.6, 1, 1.5][nivel]) / 10) * 10
export const costoMejora = (i) => Math.round((TABLERO[i].precio * 0.5) / 10) * 10
export const invertido = (s, r) => Object.entries(s.planes).reduce((t, [i, p]) => (p.de === r ? t + TABLERO[i].precio + p.nivel * costoMejora(i) : t), 0)
// La fortuna (polvo + dominios) decide quién gana, tanto al llegar a la meta como en la última ronda.
export const riqueza = (s, r) => s.jugadores[r].polvo + invertido(s, r)

export function nuevaPartida(nombres = {}, cartas = [], { modo = 'linea', vistas = [] } = {}) {
  const jugador = (r) => ({ nombre: limpiar(nombres[r], 20), polvo: INICIO, pos: 0, espera: 0 })
  return {
    fase: 'sala', modo, vistas: [...vistas], cuentas: [], jugadores: { princesa: jugador('princesa'), principe: jugador('principe') },
    turno: 'princesa', turnos: 0, planes: {}, pendiente: null, piedras: 0, puente: false, tirada: null, mejoro: false,
    mazos: {}, regalos: [], cartas, promesas: [], diario: [], chat: [], final: null,
  }
}

const anotar = (s, texto) => { s.diario = [{ id: uid(), texto }, ...s.diario].slice(0, 25) }
// Único lugar donde cambia el polvo: cada movimiento queda escrito con su motivo y el saldo que deja.
function mover(s, r, monto, motivo) {
  if (!monto) return
  s.jugadores[r].polvo += monto
  s.cuentas = [...(s.cuentas ?? []), { id: uid(), r, monto, motivo, saldo: s.jugadores[r].polvo }].slice(-160)
}
const abrir = (s, tipo, actor, extra = {}) => { s.pendiente = { id: uid(), tipo, actor, ...extra } }
const prometer = (s, clase, da, recibe, texto) => s.promesas.push({ id: uid(), clase, da, recibe, texto, cumplida: false })

function empezar(s) {
  s.fase = 'juego'
  s.turno = Math.random() < 0.5 ? 'princesa' : 'principe'
  anotar(s, `La aventura comienza. Abre camino ${s.jugadores[s.turno].nombre}.`)
}

function encenderPiedra(s) {
  if (s.puente) return
  s.piedras += 1
  if (s.piedras >= PIEDRAS) {
    s.puente = true
    for (const r of ROLES) mover(s, r, PREMIO_PUENTE, 'Puente completo')
    anotar(s, `¡El puente está completo y la niebla se disipa! +${PREMIO_PUENTE} ✨ para cada reino.`)
  }
}

function terminar(s, motivo) {
  const [a, b] = ROLES.map((r) => riqueza(s, r))
  s.fase = 'final'
  s.pendiente = null
  s.final = { motivo, ganador: a === b ? null : a > b ? 'princesa' : 'principe', decreto: '' }
}

function pasarTurno(s) {
  s.pendiente = null
  if (ROLES.some((r) => riqueza(s, r) >= META)) return terminar(s, 'meta')
  for (;;) {
    s.turnos += 1
    if (s.turnos >= RONDAS * 2) return terminar(s, 'rondas')
    s.turno = otro(s.turno)
    s.mejoro = false
    const j = s.jugadores[s.turno]
    if (!j.espera) return
    j.espera -= 1
    anotar(s, `${j.nombre} espera un turno entre la niebla.`)
  }
}

export const textoCarta = (s, id) => {
  if (id.startsWith('n:')) return s.cartas.find((c) => c.id === id)?.texto ?? 'Esta carta se la llevó el viento. Cámbiala por otra.'
  const [lista, k] = id.split(':')
  return CARTAS[lista]?.[+k] ?? CARTAS.oraculo[0]
}

// Un mazo se rellena solo con cartas que la pareja aún no ha visto, ni en esta partida ni en las anteriores.
// Cuando ya salieron todas, ese mazo vuelve a empezar.
function llenar(s, mazo, evitar) {
  s.mazos[mazo] ??= []
  s.vistas ??= []
  if (s.mazos[mazo].length) return
  const todas = [...cartasDe(mazo, modoDe(s)), ...s.cartas.filter((c) => c.mazo === mazo).map((c) => c.id)]
  let nuevas = todas.filter((c) => !s.vistas.includes(c))
  if (!nuevas.length) { s.vistas = s.vistas.filter((c) => !todas.includes(c)); nuevas = todas.filter((c) => c !== evitar) }
  s.mazos[mazo] = barajar(nuevas)
}
function robar(s, mazo, evitar) {
  llenar(s, mazo, evitar)
  const id = s.mazos[mazo].pop()
  s.vistas.push(id)
  return id
}

export function caer(s, r) {
  const j = s.jugadores[r]
  // Un regalo escondido se abre primero; después sigue la casilla, así nunca hay dos cartas a la vez.
  const g = s.regalos?.find((x) => x.de !== r && x.casilla === j.pos)
  if (g) {
    s.regalos = s.regalos.filter((x) => x !== g)
    anotar(s, `${j.nombre} encuentra un regalo escondido.`)
    return abrir(s, 'regalo', r, { clase: g.clase, texto: g.texto })
  }
  const c = TABLERO[j.pos]
  anotar(s, `${j.nombre} llega a ${c.nombre}.`)
  if (c.tipo === 'plan') {
    const p = s.planes[j.pos]
    if (!p) return abrir(s, 'comprar', r, { casilla: j.pos })
    if (p.de !== r) return abrir(s, 'renta', r, { casilla: j.pos })
    if (p.nivel < 3) return abrir(s, 'mejorar', r, { casilla: j.pos })
    return pasarTurno(s)
  }
  if (c.tipo === 'buho' || c.tipo === 'oraculo') return abrir(s, 'carta', r, { mazo: c.tipo, carta: robar(s, c.tipo) })
  if (c.tipo === 'jardin') return abrir(s, 'jardin', r, { carta: robar(s, 'jardin') })
  if (c.tipo === 'torre') return abrir(s, 'torre', r, { carta: robar(s, 'torre') })
  if (['conoces', 'dibujo'].includes(c.tipo)) return abrir(s, c.tipo, r, { carta: robar(s, c.tipo) })
  if (c.tipo === 'salida') return pasarTurno(s)
  abrir(s, c.tipo, r)
}

function mejorar(s, r, i) {
  const p = s.planes[i]
  const costo = costoMejora(i)
  if (!p || p.de !== r || p.nivel >= 3 || s.jugadores[r].polvo < costo) return false
  mover(s, r, -costo, `Construir en ${TABLERO[i].nombre}`)
  p.nivel += 1
  anotar(s, `${s.jugadores[r].nombre} levanta: ${NIVELES[p.nivel]} en ${TABLERO[i].nombre}.`)
  return true
}

// Juegos en los que participan los dos a la vez. Todo ocurre dentro de `pendiente`.
export const PARA_DOS = ['conoces', 'dibujo', 'latidos', 'sorpresa']
export const LATIDOS = 8
export const ESTRELLAS = 12
export const TINTA = 3600 // números guardados como máximo en un dibujo
export const REGALOS = { flor: { nombre: 'Flor', costo: 30, premio: 50 }, nota: { nombre: 'Nota', costo: 20, premio: 20 } }
export const MAX_REGALOS = 2
export const pregunta = (s, P) => { const [q, ...opciones] = textoCarta(s, P.carta).split('|'); return { q: q.replaceAll('{n}', s.jugadores[P.actor].nombre), opciones } }
const llano = (t) => limpiar(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '')
export const sincronia = (a, b) => Math.round(100 * Math.min(a, b) / Math.max(a, b))

const entero = (v, a, b) => Math.min(b, Math.max(a, Math.round(Number(v)) || 0))
function revisarTrazos(trazos) {
  if (!Array.isArray(trazos)) return null
  let queda = TINTA
  return trazos.slice(0, 150).map((t) => {
    const p = (Array.isArray(t?.p) ? t.p : []).slice(0, Math.max(0, queda)).map((v) => entero(v, 0, 1000))
    queda -= p.length
    return { c: entero(t?.c, 0, 9), p }
  }).filter((t) => t.p.length > 1)
}

// Cierra un juego: el resultado queda a la vista hasta que alguien siga.
// `monto` es un número igual para los dos o { princesa, principe } en las competencias.
function cerrarJuego(s, texto, monto, piedra, motivo) {
  const cada = typeof monto === 'object'
  for (const r of ROLES) mover(s, r, cada ? monto[r] : monto, motivo)
  s.pendiente.fin = { texto, monto, piedra: Boolean(piedra && !s.puente) }
  anotar(s, `${motivo}: ${texto}${cada ? ` ${ROLES.map((r) => `${s.jugadores[r].nombre} +${monto[r]} ✨`).join(', ')}.` : monto ? ` +${monto} ✨ para cada reino.` : ''}`)
  if (piedra) encenderPiedra(s)
}

// Devuelve 'pasa' si termina el turno, 'sigue' si el juego continúa y null si la acción no vale.
function jugarEntreDos(s, r, a) {
  const P = s.pendiente, soy = r === P.actor, yo = s.jugadores[r]
  if (P.fin) return a.tipo === 'SEGUIR' && soy ? 'pasa' : null
  if (a.tipo === 'NO') { if (!soy) return null; anotar(s, `${yo.nombre} deja este juego para otra vuelta.`); return 'pasa' }
  if (P.tipo === 'sorpresa' && a.tipo === 'CAMBIAR') {
    if (!soy || !P.juego || P.marcas || ROLES.every((x) => P.listos?.[x])) return null
    abrir(s, 'sorpresa', r)
    return 'sigue'
  }
  if (a.tipo === 'CAMBIAR') {
    if (!soy || P.cambiada || !['conoces', 'dibujo'].includes(P.tipo) || Object.keys(P.respuestas ?? {}).length) return null
    abrir(s, P.tipo, r, { carta: robar(s, P.tipo, P.carta), cambiada: true })
    return 'sigue'
  }
  const los2 = (campo, valor) => { if (P[campo]?.[r] != null) return false; P[campo] = { ...P[campo], [r]: valor }; return true }
  const ambos = (campo) => ROLES.every((x) => P[campo]?.[x] != null)
  switch (`${P.tipo}/${a.tipo}`) {
    case 'conoces/RESPONDER': {
      const { opciones } = pregunta(s, P)
      if (!Number.isInteger(a.opcion) || !opciones[a.opcion] || !los2('respuestas', a.opcion)) return null
      if (ambos('respuestas')) {
        const ok = P.respuestas.princesa === P.respuestas.principe
        cerrarJuego(s, ok ? '¡Coincidieron! Se conocen muy bien.' : 'Esta vez no coincidieron. Ahora ya lo saben.', ok ? 50 : 0, ok, 'Espejo de los Dos')
      }
      return 'sigue'
    }
    case 'dibujo/TRAZOS': {
      const t = revisarTrazos(a.trazos)
      if (!soy || !t) return null
      P.trazos = t; P.rev = entero(a.rev, 0, 1e9)
      return 'sigue'
    }
    case 'dibujo/ADIVINAR': {
      const palabra = llano(textoCarta(s, P.carta)), intento = llano(a.texto)
      if (soy || !intento) return null
      P.intentos = [...(P.intentos ?? []), limpiar(a.texto, 40)].slice(-4)
      if (` ${intento} `.includes(` ${palabra} `)) cerrarJuego(s, `¡Era ${textoCarta(s, P.carta)}!`, 50, true, 'Pincel Encantado')
      return 'sigue'
    }
    case 'dibujo/LISTO': {
      if (!soy) return null
      const t = revisarTrazos(a.trazos); if (t) P.trazos = t
      cerrarJuego(s, `¡Era ${textoCarta(s, P.carta)}!`, 50, true, 'Pincel Encantado')
      return 'sigue'
    }
    case 'latidos/RITMO':
      if (!(a.ms > 0) || !los2('ritmos', entero(a.ms, 150, 3000))) return null
      if (ambos('ritmos')) {
        const k = sincronia(P.ritmos.princesa, P.ritmos.principe)
        P.sincronia = k
        cerrarJuego(s, `Latieron con ${k} % de sincronía.`, k >= 60 ? Math.round(k / 10) * 10 : 20, k >= 80, 'Dos Latidos')
      }
      return 'sigue'
  }
  // La Feria (se llama 'sorpresa' por dentro para no romper partidas guardadas): primero se elige y luego se juega.
  if (P.tipo !== 'sorpresa') return null
  if (!P.juego) {
    if (a.tipo !== 'ELEGIR' || !soy || !Object.hasOwn(FERIA, a.juego)) return null
    abrir(s, 'sorpresa', r, { juego: a.juego })
    anotar(s, `${yo.nombre} elige ${FERIA[a.juego].nombre}.`)
    return 'sigue'
  }
  if (a.tipo === 'LISTO') return FERIA[P.juego].aLaVez && los2('listos', true) ? 'sigue' : null
  if (a.tipo === 'MARCA') {
    const m = revisarMarca(P.juego, a.marca)
    if (!m || !los2('marcas', m)) return null
    if (ambos('marcas')) { const f = resolver(P.juego, P.marcas, (x) => s.jugadores[x].nombre); cerrarJuego(s, f.texto, f.monto, f.piedra, FERIA[P.juego].nombre) }
    return 'sigue'
  }
  switch (`${P.juego}/${a.tipo}`) {
    case 'estrellas/ATRAPAR': {
      if (!soy) return null
      const k = entero(a.cuantas, 1, ESTRELLAS)
      cerrarJuego(s, k === 1 ? 'Una estrella para cada reino.' : `${k} estrellas para cada reino.`, k * 5, false, 'Lluvia de estrellas')
      return 'sigue'
    }
    case 'beso/SI':
      if (!soy) return null
      cerrarJuego(s, 'El beso volvió a su lugar y el ladrón huyó.', 40, true, 'Ladrón de besos')
      return 'sigue'
    case 'beso/PAGAR':
      if (!soy) return null
      mover(s, r, -Math.min(30, yo.polvo), 'Rescate de un beso')
      return 'pasa'
  }
  return null
}

// Recibe un estado y una acción { tipo, por, ... } y devuelve el estado nuevo.
// Si la acción no es válida devuelve el MISMO objeto, así las jugadas repetidas no hacen nada.
export function jugar(prev, a) {
  const s = structuredClone(prev)
  const r = a.por
  if (!ROLES.includes(r)) return prev
  const yo = s.jugadores[r]
  const el = s.jugadores[otro(r)]
  const P = s.pendiente

  switch (a.tipo) {
    case 'ENTRAR': {
      const nombre = limpiar(a.nombre, 20)
      if (!nombre) return prev
      yo.nombre = nombre
      // Quien entra suma las cartas que ya vio en otras partidas.
      if (Array.isArray(a.vistas)) s.vistas = [...new Set([...(s.vistas ?? []), ...a.vistas.filter((x) => typeof x === 'string').slice(0, 400)])]
      if (s.fase === 'sala' && el.nombre) empezar(s)
      return s
    }
    case 'CHAT': {
      const texto = limpiar(a.texto)
      if (!texto) return prev
      s.chat = [...(s.chat ?? []), { id: uid(), de: r, texto }].slice(-50)
      return s
    }
    case 'CARTA_NUEVA': {
      const texto = limpiar(a.texto)
      if (!texto || !['buho', 'oraculo'].includes(a.mazo) || s.cartas.length >= 60) return prev
      const c = { id: `n:${uid()}`, mazo: a.mazo, texto }
      llenar(s, a.mazo)
      s.cartas.push(c)
      // Las cartas propias salen pronto: se mezclan entre las próximas del mazo.
      const m = s.mazos[a.mazo]
      m.splice(Math.max(0, m.length - Math.floor(Math.random() * 5)), 0, c.id)
      return s
    }
    case 'CARTA_BORRAR':
      if (!s.cartas.some((c) => c.id === a.id)) return prev
      s.cartas = s.cartas.filter((c) => c.id !== a.id)
      for (const m of Object.keys(s.mazos)) s.mazos[m] = s.mazos[m].filter((id) => id !== a.id)
      return s
    case 'PROMESA': {
      const p = s.promesas.find((x) => x.id === a.id)
      if (!p) return prev
      p.cumplida = !p.cumplida
      return s
    }
    case 'DECRETO': {
      const texto = limpiar(a.texto)
      if (s.fase !== 'final' || s.final.decreto || !texto || (s.final.ganador && s.final.ganador !== r)) return prev
      s.final.decreto = texto
      prometer(s, 'decreto', s.final.ganador ? otro(r) : 'ambos', s.final.ganador ? r : 'ambos', texto)
      return s
    }
    case 'REVANCHA': {
      if (s.fase !== 'final') return prev
      const n = nuevaPartida({ princesa: s.jugadores.princesa.nombre, principe: s.jugadores.principe.nombre }, s.cartas, { modo: modoDe(s), vistas: s.vistas })
      n.chat = s.chat ?? []
      empezar(n)
      return n
    }
  }

  if (s.fase !== 'juego') return prev

  if (a.tipo === 'TIRAR' || a.tipo === 'CONSTRUIR') {
    if (P || s.turno !== r || a.turno !== s.turnos) return prev
    if (a.tipo === 'CONSTRUIR') {
      if (s.mejoro || !mejorar(s, r, a.casilla)) return prev
      s.mejoro = true
      return s
    }
    const dados = a.dados ?? [1, 2].map(() => 1 + Math.floor(Math.random() * 6))
    const desde = yo.pos
    const total = desde + dados[0] + dados[1]
    yo.pos = total % TABLERO.length
    s.tirada = { id: uid(), por: r, dados, desde }
    if (total >= TABLERO.length) {
      mover(s, r, SALIDA, 'Pasar por el Portal del Alba')
      anotar(s, `${yo.nombre} cruza el Portal del Alba: +${SALIDA} ✨.`)
    }
    caer(s, r)
    return s
  }

  if (a.tipo === 'REGALO') {
    const g = Object.hasOwn(REGALOS, a.clase) && REGALOS[a.clase], texto = limpiar(a.texto), mios = (s.regalos ?? []).filter((x) => x.de === r)
    if (!g || !TABLERO[a.casilla] || (a.clase === 'nota' && !texto) || yo.polvo < g.costo || mios.length >= MAX_REGALOS || mios.some((x) => x.casilla === a.casilla)) return prev
    mover(s, r, -g.costo, 'Regalo secreto')
    s.regalos = [...(s.regalos ?? []), { id: uid(), de: r, casilla: a.casilla, clase: a.clase, texto: a.clase === 'nota' ? texto : '' }]
    return s
  }

  if (P && P.id === a.pid && PARA_DOS.includes(P.tipo)) {
    const que = jugarEntreDos(s, r, a)
    if (!que) return prev
    if (que === 'pasa') pasarTurno(s)
    return s
  }

  // Desde aquí solo responde quien tiene la carta abierta.
  if (!P || P.id !== a.pid || P.actor !== r) return prev
  const c = P.casilla != null ? TABLERO[P.casilla] : null

  switch (`${P.tipo}/${a.tipo}`) {
    case 'comprar/SI':
      if (yo.polvo < c.precio) return prev
      mover(s, r, -c.precio, `Comprar ${c.nombre}`)
      s.planes[P.casilla] = { de: r, nivel: 0 }
      anotar(s, `${yo.nombre} suma ${c.nombre} a su reino.`)
      break
    case 'mejorar/SI':
      if (!mejorar(s, r, P.casilla)) return prev
      break
    case 'comprar/NO': case 'mejorar/NO': case 'jardin/SI':
      break
    case 'renta/PAGAR': {
      const monto = Math.min(yo.polvo, renta(P.casilla, s.planes[P.casilla].nivel))
      mover(s, r, -monto, `Pago por ${c.nombre}`)
      mover(s, otro(r), monto, `Cobro por ${c.nombre}`)
      anotar(s, `${yo.nombre} paga ${monto} ✨ a ${el.nombre}.`)
      break
    }
    case 'renta/FAVOR':
      abrir(s, 'favor-pedir', otro(r), { casilla: P.casilla })
      return s
    case 'favor-pedir/TEXTO': {
      const texto = limpiar(a.texto)
      if (!texto) return prev
      abrir(s, 'favor-aceptar', otro(r), { casilla: P.casilla, texto })
      return s
    }
    case 'favor-aceptar/NO':
      abrir(s, 'renta', r, { casilla: P.casilla })
      return s
    case 'favor-aceptar/SI':
      prometer(s, 'favor', r, otro(r), P.texto)
      anotar(s, `${yo.nombre} concede un Favor Real a ${el.nombre}.`)
      encenderPiedra(s)
      break
    case 'carta/SI':
      mover(s, r, PREMIO_CARTA, P.mazo === 'buho' ? 'Reto cumplido' : 'Pregunta respondida')
      anotar(s, `${yo.nombre} ${P.mazo === 'buho' ? 'cumple el reto del búho' : 'responde al oráculo'}: +${PREMIO_CARTA} ✨.`)
      encenderPiedra(s)
      break
    case 'carta/CAMBIAR': case 'torre/CAMBIAR':
      if (P.cambiada) return prev
      abrir(s, P.tipo, r, { mazo: P.mazo, carta: robar(s, P.mazo ?? 'torre', P.carta), cambiada: true })
      return s
    case 'carta/NO':
      anotar(s, `${yo.nombre} deja pasar la carta. No pasa nada.`)
      break
    case 'torre/PAGAR':
      if (yo.polvo < RESCATE) return prev
      mover(s, r, -RESCATE, 'Rescate de la Torre')
      anotar(s, `${yo.nombre} paga ${RESCATE} ✨ y sale de la niebla.`)
      break
    case 'torre/SI':
      anotar(s, `${yo.nombre} rompe la niebla con una misión de amor.`)
      break
    case 'torre/NO': case 'hechizo/NO':
      yo.espera += 1
      anotar(s, `${yo.nombre} perderá su próximo turno.`)
      break
    case 'hechizo/TEXTO': {
      const texto = limpiar(a.texto)
      if (!texto) return prev
      prometer(s, 'deseo', r, otro(r), texto)
      anotar(s, `${yo.nombre} regala un deseo a ${el.nombre}.`)
      break
    }
    case 'portal/TEXTO': {
      const texto = limpiar(a.texto)
      if (!texto) return prev
      prometer(s, 'lugar', 'ambos', 'ambos', texto)
      mover(s, r, PREMIO_PORTAL, 'Destino anotado')
      anotar(s, `Un nuevo destino en el mapa: ${texto}. +${PREMIO_PORTAL} ✨ para ${yo.nombre}.`)
      break
    }
    case 'regalo/SI':
      mover(s, r, REGALOS[P.clase].premio, P.clase === 'flor' ? 'Flor de tu pareja' : 'Nota de tu pareja')
      if (P.texto) prometer(s, 'nota', otro(r), r, P.texto)
      s.pendiente = null
      caer(s, r)
      return s
    case 'portal/NO':
      break
    default:
      return prev
  }
  pasarTurno(s)
  return s
}

export const CLASES = { nota: 'Notas secretas', favor: 'Favores Reales', deseo: 'Deseos regalados', lugar: 'Lugares por conocer', decreto: 'Decreto Real' }

export function resumen(s) {
  const n = (r) => s.jugadores[r].nombre || TITULO[r]
  const L = ['💌 *Libro de Promesas*', '_Dos Reinos, Un Destino_', '']
  for (const r of ROLES) {
    const mios = Object.entries(s.planes).filter(([, p]) => p.de === r)
    if (mios.length) L.push(`👑 *Vales de ${n(r)}*`, ...mios.map(([i, p]) => `• ${TABLERO[i].nombre}: ${valesDe(s, +i)[p.nivel]}`), '')
  }
  for (const clase of Object.keys(CLASES)) {
    const lista = s.promesas.filter((p) => p.clase === clase)
    if (lista.length) L.push(`${{ nota: '💝', favor: '🤝', deseo: '🌠', lugar: '🗺️', decreto: '📜' }[clase]} *${CLASES[clase]}*`, ...lista.map((p) => `${p.cumplida ? '✅' : '•'} ${p.texto}${p.da === 'ambos' ? '' : ` (de ${n(p.da)} para ${n(p.recibe)})`}`), '')
  }
  if (L.length === 3) L.push('Todavía no hay promesas. ¡La aventura apenas empieza!', '')
  L.push(s.puente ? '🌉 ¡Completamos el Puente del Reencuentro!' : `🌉 Piedras de luz: ${s.piedras} de ${PIEDRAS}`)
  if (s.final) L.push(s.final.ganador ? `🏆 Ganó ${n(s.final.ganador)}` : '🏆 Empate: ganaron los dos')
  L.push('', `_${frase('final', s.turnos + Math.min(PIEDRAS, s.piedras))}_`)
  return L.join('\n')
}
