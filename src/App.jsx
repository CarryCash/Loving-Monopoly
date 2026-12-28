// Dos Reinos, Un Destino
// Índice: 1) Contenido  2) Reglas  3) Sonido  4) Salas en línea  5) Piezas visuales  6) Pantallas
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  ArrowLeft, Bird, BookHeart, Castle, Check, CloudFog, Copy, Crown, Dices, Flower2, Heart, HeartHandshake, Hourglass,
  Mail, Map as MapIcon, Music, PenLine, Plus, Settings, Share2, Sparkles, Star, Sunrise, Trash2, Users, Utensils, Clapperboard,
  Mic2, Volume2, VolumeX, Wifi, WifiOff, X,
} from 'lucide-react'

/* ───────────────────────── 1) CONTENIDO ───────────────────────── */

export const RONDAS = 15
export const META = 2500
export const PIEDRAS = 10
const INICIO = 1000
const SALIDA = 200
const RESCATE = 100
const PREMIO_CARTA = 50
const PREMIO_PORTAL = 50
const PREMIO_PUENTE = 100
export const NIVELES = ['Terreno', 'Torreta', 'Fortaleza', 'Palacio Real']
const REINOS = { espejo: 'Reino del Espejo Mágico', promesa: 'Promesas del Reencuentro' }

// `vales` va de menor a mayor: terreno, torreta, fortaleza y palacio.
export const TABLERO = [
  { tipo: 'salida', nombre: 'El Portal del Alba', icono: Sunrise, texto: `Cada vez que pasas o caes aquí recibes ${SALIDA} ✨.` },
  { tipo: 'plan', reino: 'espejo', nombre: 'Playlist de los Reinos', icono: Music, precio: 120, vales: [
    'Escuchar juntos una canción que elija quien cobra el vale', 'Armar una playlist de 5 canciones a dos manos', 'Una playlist de 10 canciones, contando por qué va cada una', 'Una noche entera escuchando nuestra playlist en llamada'] },
  { tipo: 'buho', nombre: 'Búho Mensajero', icono: Bird, texto: 'Un reto para cumplir por llamada o mensaje. Al cumplirlo se enciende una piedra del puente.' },
  { tipo: 'plan', reino: 'espejo', nombre: 'Banquete Virtual', icono: Utensils, precio: 140, vales: [
    'Merendar algo rico juntos por videollamada', 'Cenar el mismo plato por videollamada', 'Cocinar la misma receta a la vez en llamada', 'Cena elegante por videollamada, con velas y bien vestidos'] },
  { tipo: 'oraculo', nombre: 'Oráculo de la Estrella', icono: Star, texto: 'Una pregunta para conversar. Al responderla se enciende una piedra del puente.' },
  { tipo: 'torre', nombre: 'La Torre de la Niebla', icono: CloudFog, texto: `La distancia te atrapa. Sales pagando ${RESCATE} ✨ o diciendo 3 cosas que amas de tu pareja.` },
  { tipo: 'plan', reino: 'espejo', nombre: 'Cine Bajo las Estrellas', icono: Clapperboard, precio: 160, vales: [
    'Ver juntos un capítulo a la vez', 'Ver una película elegida por quien cobra el vale', 'Película con los mismos snacks en los dos reinos', 'Maratón de películas en llamada hasta que alguien se duerma'] },
  { tipo: 'portal', nombre: 'Portal de los Sueños', icono: MapIcon, texto: 'Anoten un lugar que quieran conocer juntos algún día.' },
  { tipo: 'plan', reino: 'espejo', nombre: 'Noche de Juglares', icono: Mic2, precio: 180, vales: [
    'Cantar un coro por llamada', 'Karaoke de 3 canciones por videollamada', 'Noche de karaoke y juegos en línea', 'Un concierto privado con canciones dedicadas'] },
  { tipo: 'buho', nombre: 'Búho Mensajero', icono: Bird, texto: 'Un reto para cumplir por llamada o mensaje. Al cumplirlo se enciende una piedra del puente.' },
  { tipo: 'jardin', nombre: 'Jardín del Descanso', icono: Flower2, texto: 'Casilla segura: aquí solo se viene a conversar.' },
  { tipo: 'plan', reino: 'promesa', nombre: 'El Gran Baile', icono: Sparkles, precio: 200, vales: [
    'Bailar una canción lenta cuando nos veamos', 'Bailar tres canciones, donde sea que estemos', 'Salir a bailar una noche', 'Una noche elegante de baile, de principio a fin'] },
  { tipo: 'oraculo', nombre: 'Oráculo de la Estrella', icono: Star, texto: 'Una pregunta para conversar. Al responderla se enciende una piedra del puente.' },
  { tipo: 'plan', reino: 'promesa', nombre: 'Abrazo del Alba', icono: HeartHandshake, precio: 220, vales: [
    'Un abrazo de un minuto entero al reencontrarnos', 'Un abrazo de 10 minutos sin celulares', 'Un abrazo de media hora', 'Ver juntos un amanecer abrazados'] },
  { tipo: 'portal', nombre: 'Portal del Horizonte', icono: MapIcon, texto: 'Anoten un lugar que quieran conocer juntos algún día.' },
  { tipo: 'hechizo', nombre: 'Hechizo de Distancia', icono: Hourglass, texto: 'Pierdes un turno o regalas un deseo a tu pareja.' },
  { tipo: 'plan', reino: 'promesa', nombre: 'Cena Real', icono: Utensils, precio: 240, vales: [
    'Un postre invitado', 'Una comida en su lugar favorito', 'Una cena preparada en casa', 'Una cena especial, con todo invitado'] },
  { tipo: 'buho', nombre: 'Búho Mensajero', icono: Bird, texto: 'Un reto para cumplir por llamada o mensaje. Al cumplirlo se enciende una piedra del puente.' },
  { tipo: 'plan', reino: 'promesa', nombre: 'Decreto de Sí a Todo', icono: Crown, precio: 280, vales: [
    'Elegir el próximo plan sin negociar', 'Una hora de sí a los planes', 'Una tarde de sí a los planes', 'Un día entero de sí a los planes'] },
  { tipo: 'oraculo', nombre: 'Oráculo de la Estrella', icono: Star, texto: 'Una pregunta para conversar. Al responderla se enciende una piedra del puente.' },
]

export const MAZOS = {
  buho: [
    'Manda una foto de tu reino: lo que ves ahora mismo desde donde estás.',
    'Canta o recita un verso de una canción que te recuerde a tu pareja.',
    'Envía un audio de 15 segundos diciendo lo que más extrañas.',
    'Cambia tu estado de WhatsApp por algo dedicado a tu pareja durante 1 hora.',
    'Inventa un título real para tu pareja y anúncialo con voz de heraldo.',
    'Describe a tu pareja usando solo tres emojis y explica por qué.',
    'Busca la foto más antigua que tengan juntos y cuenta qué recuerdas de ese día.',
    'Imita cómo contesta tu pareja el teléfono.',
    'Escribe un poema de cuatro versos en dos minutos y léelo en voz alta.',
    'Enseña un objeto de tu cuarto que te recuerde a tu pareja.',
    'Dibuja a tu pareja en un minuto y muéstrale el retrato real.',
    'Cuenta un chiste malo. Si tu pareja se ríe, el búho queda satisfecho.',
    'Pon de fondo una canción y bailen los dos 20 segundos frente a la cámara.',
    'Haz tu mejor pose de la realeza y deja que tu pareja tome una captura.',
    'Di "te quiero" en tres idiomas o con tres voces distintas.',
    'Narra cómo se conocieron como si fuera el inicio de un cuento de hadas.',
    'Manda un mensaje de buenas noches para que lo abra antes de dormir.',
    'Cuéntale algo bonito que le hayas contado a alguien sobre tu pareja.',
    'Quédense mirando 20 segundos por la cámara sin hablar. Quien ríe, manda un beso.',
    'Prepara una bebida o un snack y brinden por el próximo encuentro.',
  ],
  oraculo: [
    'Si pudieras aparecer en mi castillo durante una hora, ¿qué haríamos?',
    '¿Cuál es tu recuerdo favorito de nosotros hasta hoy?',
    '¿En qué momento supiste que esto era especial?',
    '¿Qué cosa pequeña hago que te hace sentir querido o querida?',
    '¿Cómo imaginas el primer día después de reencontrarnos?',
    '¿Qué costumbre nuestra te gustaría conservar cuando vivamos cerca?',
    '¿Qué canción pondrías en la escena de nuestro reencuentro?',
    '¿Qué has aprendido de ti en esta relación?',
    '¿Qué te ayuda más cuando me extrañas mucho?',
    '¿Qué tradición te gustaría inventar solo para nosotros?',
    '¿Qué sueño tuyo te gustaría que yo apoyara más?',
    '¿Cómo sería un domingo perfecto juntos?',
    '¿Qué fue lo primero que te llamó la atención de mí?',
    '¿Qué aventura te da un poco de miedo, pero la harías conmigo?',
    'Si nuestro amor fuera un cuento, ¿qué título tendría?',
    '¿Qué te hizo reír más de todo lo que hemos vivido?',
    '¿Qué te gustaría que hiciéramos más seguido a distancia?',
    '¿De qué te sientes orgulloso u orgullosa cuando piensas en nosotros?',
    '¿Qué lugar de tu ciudad quieres enseñarme primero?',
    '¿Qué le dirías a nuestro yo del primer día?',
  ],
}

const TEMAS_JARDIN = [
  '¿Qué fue lo mejor de tu día?', '¿Qué te tiene con ilusión esta semana?', '¿Hay algo en lo que te pueda ayudar hoy?',
  '¿Qué comerías ahora mismo si estuviéramos juntos?', '¿Qué cosa sencilla te hizo sonreír últimamente?',
]
const IDEAS_FAVOR = [
  'Un audio de buenos días mañana', 'Elegir la próxima película', 'Una carta escrita a mano', 'Una llamada solo para escuchar',
  'Un masaje cuando nos veamos', 'Una foto bonita del día, tres días seguidos',
]

/* ───────────────────────── 2) REGLAS ───────────────────────── */

export const ROLES = ['princesa', 'principe']
const TITULO = { princesa: 'Princesa', principe: 'Príncipe' }
export const otro = (r) => (r === 'princesa' ? 'principe' : 'princesa')
const uid = () => Math.random().toString(36).slice(2, 10)
const barajar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const limpiar = (t, n = 160) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

export const ronda = (s) => Math.min(RONDAS, Math.floor(s.turnos / 2) + 1)
export const renta = (i, nivel) => Math.round((TABLERO[i].precio * [0.3, 0.6, 1, 1.5][nivel]) / 10) * 10
export const costoMejora = (i) => Math.round((TABLERO[i].precio * 0.5) / 10) * 10
export const invertido = (s, r) => Object.entries(s.planes).reduce((t, [i, p]) => (p.de === r ? t + TABLERO[i].precio + p.nivel * costoMejora(i) : t), 0)
export const riqueza = (s, r) => s.jugadores[r].polvo + invertido(s, r)

export function nuevaPartida(nombres = {}, cartas = []) {
  const jugador = (r) => ({ nombre: limpiar(nombres[r], 20), polvo: INICIO, pos: 0, espera: 0 })
  return {
    fase: 'sala', jugadores: { princesa: jugador('princesa'), principe: jugador('principe') },
    turno: 'princesa', turnos: 0, planes: {}, pendiente: null, piedras: 0, puente: false, tirada: null, mejoro: false,
    mazos: { buho: [], oraculo: [] }, cartas, promesas: [], diario: [], final: null,
  }
}

const anotar = (s, texto) => { s.diario = [{ id: uid(), texto }, ...s.diario].slice(0, 25) }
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
    for (const r of ROLES) s.jugadores[r].polvo += PREMIO_PUENTE
    anotar(s, `¡El puente está completo y la niebla se disipa! +${PREMIO_PUENTE} ✨ para cada reino.`)
  }
}

function terminar(s, motivo) {
  const [a, b] = ROLES.map((r) => (motivo === 'meta' ? s.jugadores[r].polvo : riqueza(s, r)))
  s.fase = 'final'
  s.pendiente = null
  s.final = { motivo, ganador: a === b ? null : a > b ? 'princesa' : 'principe', decreto: '' }
}

function pasarTurno(s) {
  s.pendiente = null
  if (ROLES.some((r) => s.jugadores[r].polvo >= META)) return terminar(s, 'meta')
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

export const textoCarta = (s, id) => (id.startsWith('n:') ? s.cartas.find((c) => c.id === id)?.texto ?? 'Esta carta se la llevó el viento. Cámbiala por otra.' : MAZOS[id.split(':')[0]][+id.split(':')[1]])

function robar(s, mazo, evitar) {
  if (!s.mazos[mazo].length) {
    const propias = s.cartas.filter((c) => c.mazo === mazo).map((c) => c.id)
    s.mazos[mazo] = barajar([...MAZOS[mazo].map((_, i) => `${mazo}:${i}`), ...propias].filter((c) => c !== evitar))
  }
  return s.mazos[mazo].pop()
}

export function caer(s, r) {
  const j = s.jugadores[r]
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
  if (c.tipo === 'jardin') return abrir(s, 'jardin', r, { tema: Math.floor(Math.random() * TEMAS_JARDIN.length) })
  if (c.tipo === 'salida') return pasarTurno(s)
  abrir(s, c.tipo, r)
}

function mejorar(s, r, i) {
  const p = s.planes[i]
  const costo = costoMejora(i)
  if (!p || p.de !== r || p.nivel >= 3 || s.jugadores[r].polvo < costo) return false
  s.jugadores[r].polvo -= costo
  p.nivel += 1
  anotar(s, `${s.jugadores[r].nombre} levanta: ${NIVELES[p.nivel]} en ${TABLERO[i].nombre}.`)
  return true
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
      if (s.fase === 'sala' && el.nombre) empezar(s)
      return s
    }
    case 'CARTA_NUEVA': {
      const texto = limpiar(a.texto)
      if (!texto || !MAZOS[a.mazo] || s.cartas.length >= 60) return prev
      const c = { id: `n:${uid()}`, mazo: a.mazo, texto }
      s.cartas.push(c)
      // Las cartas propias salen pronto: se mezclan entre las próximas del mazo.
      if (!s.mazos[a.mazo].length) s.mazos[a.mazo] = barajar(MAZOS[a.mazo].map((_, i) => `${a.mazo}:${i}`))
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
      const n = nuevaPartida({ princesa: s.jugadores.princesa.nombre, principe: s.jugadores.principe.nombre }, s.cartas)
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
      yo.polvo += SALIDA
      anotar(s, `${yo.nombre} cruza el Portal del Alba: +${SALIDA} ✨.`)
    }
    caer(s, r)
    return s
  }

  // Desde aquí solo responde quien tiene la carta abierta.
  if (!P || P.id !== a.pid || P.actor !== r) return prev
  const c = P.casilla != null ? TABLERO[P.casilla] : null

  switch (`${P.tipo}/${a.tipo}`) {
    case 'comprar/SI':
      if (yo.polvo < c.precio) return prev
      yo.polvo -= c.precio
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
      yo.polvo -= monto
      el.polvo += monto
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
      yo.polvo += PREMIO_CARTA
      anotar(s, `${yo.nombre} ${P.mazo === 'buho' ? 'cumple el reto del búho' : 'responde al oráculo'}: +${PREMIO_CARTA} ✨.`)
      encenderPiedra(s)
      break
    case 'carta/CAMBIAR':
      if (P.cambiada) return prev
      abrir(s, 'carta', r, { mazo: P.mazo, carta: robar(s, P.mazo, P.carta), cambiada: true })
      return s
    case 'carta/NO':
      anotar(s, `${yo.nombre} deja pasar la carta. No pasa nada.`)
      break
    case 'torre/PAGAR':
      if (yo.polvo < RESCATE) return prev
      yo.polvo -= RESCATE
      anotar(s, `${yo.nombre} paga ${RESCATE} ✨ y sale de la niebla.`)
      break
    case 'torre/SI':
      anotar(s, `${yo.nombre} rompe la niebla con tres verdades de amor.`)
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
      yo.polvo += PREMIO_PORTAL
      anotar(s, `Un nuevo destino en el mapa: ${texto}. +${PREMIO_PORTAL} ✨ para ${yo.nombre}.`)
      break
    }
    case 'portal/NO':
      break
    default:
      return prev
  }
  pasarTurno(s)
  return s
}

const CLASES = { favor: 'Favores Reales', deseo: 'Deseos regalados', lugar: 'Lugares por conocer', decreto: 'Decreto Real' }

export function resumen(s) {
  const n = (r) => s.jugadores[r].nombre || TITULO[r]
  const L = ['💌 *Libro de Promesas*', '_Dos Reinos, Un Destino_', '']
  for (const r of ROLES) {
    const mios = Object.entries(s.planes).filter(([, p]) => p.de === r)
    if (mios.length) L.push(`👑 *Vales de ${n(r)}*`, ...mios.map(([i, p]) => `• ${TABLERO[i].nombre}: ${TABLERO[i].vales[p.nivel]}`), '')
  }
  for (const clase of Object.keys(CLASES)) {
    const lista = s.promesas.filter((p) => p.clase === clase)
    if (lista.length) L.push(`${{ favor: '🤝', deseo: '🌠', lugar: '🗺️', decreto: '📜' }[clase]} *${CLASES[clase]}*`, ...lista.map((p) => `${p.cumplida ? '✅' : '•'} ${p.texto}${p.da === 'ambos' ? '' : ` (de ${n(p.da)} para ${n(p.recibe)})`}`), '')
  }
  if (L.length === 3) L.push('Todavía no hay promesas. ¡La aventura apenas empieza!', '')
  L.push(s.puente ? '🌉 ¡Completamos el Puente del Reencuentro!' : `🌉 Piedras de luz: ${s.piedras} de ${PIEDRAS}`)
  if (s.final) L.push(s.final.ganador ? `🏆 Ganó ${n(s.final.ganador)}` : '🏆 Empate: ganaron los dos')
  return L.join('\n')
}

/* ───────────────────────── 3) SONIDO ───────────────────────── */

const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const guardar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch { /* sin almacenamiento */ } }

let audio = null
let mudo = false
function nota(f, t = 0, dur = 0.5, vol = 0.08, tipo = 'sine') {
  const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + t
  o.type = tipo; o.frequency.value = f
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + dur + 0.05)
}
function roce(t = 0, dur = 0.05, vol = 0.15, freq = 1800) {
  const b = audio.createBuffer(1, Math.ceil(audio.sampleRate * dur), audio.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const n = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain()
  n.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol
  n.connect(f).connect(g).connect(audio.destination); n.start(audio.currentTime + t)
}
const SONIDOS = {
  dados: () => [0, 0.09, 0.2, 0.34, 0.52, 0.74].forEach((t) => roce(t, 0.05, 0.3, 900 + Math.random() * 1200)),
  paso: () => nota(420 + Math.random() * 60, 0, 0.1, 0.04, 'triangle'),
  carta: () => { roce(0, 0.28, 0.12, 3200); nota(880, 0.15, 0.7, 0.04) },
  moneda: () => { nota(1175, 0, 0.25, 0.05); nota(1568, 0.08, 0.4, 0.05) },
  piedra: () => [659, 831, 988, 1319].forEach((f, i) => nota(f, i * 0.09, 1.1, 0.06)),
  turno: () => { nota(587, 0, 0.5, 0.05); nota(880, 0.14, 0.7, 0.05) },
  magia: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => nota(f, i * 0.13, 1.8, 0.07)),
}
function sonar(k) { if (audio?.state === 'running' && !mudo) try { SONIDOS[k]() } catch { /* el juego sigue sin sonido */ } }
function despertarAudio() {
  try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume() } catch { /* sin audio */ }
}

/* ───────────────────────── 4) SALAS EN LÍNEA ───────────────────────── */

const URL_BD = import.meta.env?.VITE_SUPABASE_URL
const LLAVE_BD = import.meta.env?.VITE_SUPABASE_KEY
const bd = URL_BD && LLAVE_BD ? createClient(URL_BD, LLAVE_BD, { auth: { persistSession: false } }) : null

const ERRORES = {
  SALA_NO_EXISTE: 'No encontramos esa sala. Revisa el código con tu pareja.',
  SALA_LLENA: 'Esa sala ya tiene a sus dos jugadores. Si eres tú, pide a tu pareja que pulse "Dejar entrar de nuevo" en Ajustes.',
  SIN_ACCESO: 'Ya no tienes lugar en esta sala. Vuelve a entrar con el código.',
}
async function rpc(fn, args) {
  const { data, error } = await bd.rpc(fn, args)
  if (error) {
    const clave = Object.keys(ERRORES).find((k) => error.message?.includes(k))
    throw Object.assign(new Error(ERRORES[clave] ?? 'No hay conexión con los reinos. Revisa tu internet e inténtalo otra vez.'), { clave })
  }
  return data
}

const K_LOCAL = 'dosreinos:local'
const K_SALA = 'dosreinos:sala'

function useJuego() {
  const [sala, setSala] = useState(null) // null | {modo:'local'} | {modo:'linea', codigo, token, rol}
  const [datos, setDatos] = useState(null) // { version, estado }
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [parejaEnLinea, setPareja] = useState(false)
  const [conectado, setConectado] = useState(true)
  const ref = useRef(null)
  const canal = useRef(null)
  const ocupado = useRef(false)

  const poner = useCallback((d, forzar) => {
    if (!forzar && ref.current && d.version <= ref.current.version) return
    ref.current = d
    setDatos(d)
  }, [])

  const abrirLocal = (estado) => { poner({ version: 0, estado }, true); guardar(K_LOCAL, estado); setError(''); setSala({ modo: 'local' }) }
  const abrirLinea = (r) => {
    const s = { modo: 'linea', codigo: r.codigo, token: r.token, rol: r.rol }
    ref.current = null
    if (r.estado) poner({ version: r.version, estado: r.estado }, true); else setDatos(null)
    guardar(K_SALA, s); setError(''); setSala(s)
  }
  const salir = () => { setSala(null); setDatos(null); ref.current = null; setError('') }

  useEffect(() => {
    if (sala?.modo !== 'linea') return
    let vivo = true, reloj, suscrito = false
    const traer = async () => {
      try {
        const d = await rpc('leer_sala', { p_codigo: sala.codigo, p_token: sala.token })
        if (vivo) { poner(d); setConectado(true) }
      } catch (e) {
        if (!vivo) return
        setConectado(false)
        if (e.clave === 'SIN_ACCESO') { guardar(K_SALA, null); setError(e.message); setSala(null); setDatos(null); ref.current = null; vivo = false }
      }
    }
    // El aviso en vivo solo dice "hay algo nuevo"; los datos siempre se piden con la llave del jugador.
    // Si el aviso falla, la consulta periódica mantiene la partida al día.
    const ciclo = async () => { if (document.visibilityState === 'visible') await traer(); if (vivo) reloj = setTimeout(ciclo, suscrito ? 12000 : 2500) }
    const ch = bd.channel(`sala-${sala.codigo}`, { config: { presence: { key: sala.rol } } })
    canal.current = ch
    ch.on('broadcast', { event: 'cambio' }, traer)
      .on('presence', { event: 'sync' }, () => vivo && setPareja(Boolean(ch.presenceState()[otro(sala.rol)])))
      .subscribe((st) => { suscrito = st === 'SUBSCRIBED'; if (suscrito) { ch.track({ aqui: true }); traer() } })
    const alVolver = () => document.visibilityState === 'visible' && traer()
    document.addEventListener('visibilitychange', alVolver)
    window.addEventListener('online', alVolver)
    ciclo()
    return () => {
      vivo = false; clearTimeout(reloj); setPareja(false); canal.current = null
      document.removeEventListener('visibilitychange', alVolver); window.removeEventListener('online', alVolver)
      bd.removeChannel(ch)
    }
  }, [sala, poner])

  const enviar = useCallback(async (accion) => {
    if (ocupado.current || !ref.current) return false
    if (sala.modo === 'local') {
      const n = jugar(ref.current.estado, accion)
      if (n === ref.current.estado) return false
      poner({ version: ref.current.version + 1, estado: n }); guardar(K_LOCAL, n)
      return true
    }
    ocupado.current = true; setEnviando(true); setError('')
    try {
      let base = ref.current
      for (let i = 0; i < 5; i++) {
        const n = jugar(base.estado, { ...accion, por: sala.rol })
        if (n === base.estado) return false
        const r = await rpc('guardar_sala', { p_codigo: sala.codigo, p_token: sala.token, p_version: base.version, p_estado: n })
        if (r.ok) {
          poner({ version: r.version, estado: n })
          canal.current?.send({ type: 'broadcast', event: 'cambio', payload: {} })
          return true
        }
        base = { version: r.version, estado: r.estado }
        poner(base)
      }
      throw new Error('Los dos movieron a la vez. Inténtalo otra vez.')
    } catch (e) { setError(e.message); return false } finally { ocupado.current = false; setEnviando(false) }
  }, [sala, poner])

  return { sala, estado: datos?.estado, error, setError, enviando, parejaEnLinea, conectado, enviar, abrirLocal, abrirLinea, salir }
}

/* ───────────────────────── 5) PIEZAS VISUALES ───────────────────────── */

const calmado = () => document.documentElement.classList.contains('calma')

function Cielo() {
  const estrellas = useMemo(() => Array.from({ length: 90 }, (_, i) => ({ x: (i * 61.8) % 100, y: (i * 37.7 + (i % 7) * 9) % 100, r: 0.5 + (i % 4) * 0.35, d: (i % 9) * 0.6 })), [])
  return (
    <div className="cielo" aria-hidden="true">
      <svg width="100%" height="100%">{estrellas.map((e, i) => <circle key={i} cx={`${e.x}%`} cy={`${e.y}%`} r={e.r} fill={i % 5 ? '#fff' : '#ffe08a'} opacity=".8" style={{ animationDelay: `${e.d}s` }} />)}</svg>
    </div>
  )
}

const ESTILOS = {
  oro: 'bg-gradient-to-b from-[#f0d274] to-[#c79a2b] text-[#2c1a0c] border-[#fbe9a8] hover:brightness-110 shadow-md',
  vino: 'bg-vino text-pergamino border-[#a4495f] hover:brightness-125',
  claro: 'bg-transparent text-tinta border-[#a88422] hover:bg-[#d4af3726]',
  noche: 'bg-noche2/80 text-pergamino border-oro/50 hover:bg-[#2a3a66]',
}
const Boton = ({ estilo = 'oro', className = '', icono: I, children, ...p }) => (
  <button type="button" {...p} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 py-2 text-lg font-bold leading-tight transition disabled:opacity-45 ${ESTILOS[estilo]} ${className}`}>
    {I && <I size={19} className="shrink-0" aria-hidden="true" />}{children}
  </button>
)
const Icono = ({ icono: I, etiqueta, className = '', ...p }) => (
  <button type="button" aria-label={etiqueta} title={etiqueta} {...p} className={`grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-white/10 ${className}`}><I size={21} aria-hidden="true" /></button>
)
const CAMPO = 'w-full rounded-lg border border-[#a88422] bg-white/80 px-3 py-2.5 text-lg text-tinta placeholder:text-[#7d6b58]'

function Ventana({ titulo, alCerrar, carta, ancho = 'max-w-md', cerrar = 'Cerrar', children }) {
  const ref = useRef(null)
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className={carta ? 'carta' : ''} aria-label={titulo} onCancel={(e) => { e.preventDefault(); alCerrar() }}>
      <div className={`pergamino marco relative w-[calc(100vw-24px)] ${ancho} max-h-[88dvh] overflow-y-auto rounded-2xl p-6 pt-7 shadow-2xl`}>
        <Icono icono={X} etiqueta={cerrar} onClick={alCerrar} className="absolute! right-2 top-2 hover:bg-black/10!" />
        {children}
      </div>
    </dialog>
  )
}
const Titulo = ({ children, className = '' }) => <h2 className={`font-cuento text-[1.75rem] leading-tight text-balance ${className}`}>{children}</h2>

const CARAS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }
const GIRO = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] }
const LADO = { 1: 'rotateY(0deg)', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' }
function Dado({ valor, vueltas }) {
  const [x, y] = GIRO[valor]
  return (
    <div className="dado" aria-hidden="true">
      <div className="cubo" style={{ transform: `translateZ(calc(var(--d) / -2)) rotateX(${x + vueltas * 360}deg) rotateY(${y + vueltas * 720}deg)` }}>
        {Object.entries(CARAS).map(([n, puntos]) => (
          <div key={n} className="cara" style={{ transform: `${LADO[n]} translateZ(calc(var(--d) / 2))` }}>
            {Array.from({ length: 9 }, (_, i) => (puntos.includes(i + 1) ? <i key={i} /> : <span key={i} />))}
          </div>
        ))}
      </div>
    </div>
  )
}

// El puente: cada piedra acerca a los dos personajes hacia el centro.
const ORDEN = [0, 9, 1, 8, 2, 7, 3, 6, 4, 5]
const punto = (t) => ({ x: 62 + 276 * t, y: 196 - 150 * t * (1 - t) })
function Puente({ piedras, cuadrado, className = '' }) {
  const n = Math.min(piedras, PIEDRAS)
  const completo = n >= PIEDRAS
  const luz = new Set(ORDEN.slice(0, n))
  const tP = completo ? 0.43 : Math.ceil(n / 2) * 0.078 - 0.03
  const tR = completo ? 0.57 : 1.03 - Math.floor(n / 2) * 0.078
  const persona = (r, t) => {
    const p = punto(t)
    return <g className="caminante" style={{ transform: `translate(${p.x - 32}px, ${p.y - 86}px)` }}><image href={`/figuras/${r}.webp`} width="64" height="88" preserveAspectRatio="xMidYMax meet" /></g>
  }
  const castillo = (x, color, techo) => (
    <g transform={`translate(${x} 0)`} fill={color}>
      <path d="M0 340V150h14v-10h8v10h14v-34h8v-8h8v8h8v34h16v190Z" /><path d="m-3 152 13-34 13 34Zm33-40 18-46 18 46Zm26 40 12-30 12 30Z" fill={techo} />
      <g fill="#ffd977"><rect x="6" y="168" width="7" height="12" rx="3.500" /><rect x="44" y="130" width="8" height="13" rx="4" /><rect x="60" y="172" width="7" height="12" rx="3.500" /><rect x="28" y="188" width="7" height="12" rx="3.500" /></g>
    </g>
  )
  return (
    <svg viewBox={cuadrado ? '0 -62 400 400' : '0 0 400 270'} preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={completo ? 'El puente está completo: los dos se han reencontrado' : `Puente del Reencuentro: ${n} de ${PIEDRAS} piedras encendidas`}>
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1430" /><stop offset=".7" stopColor={completo ? '#6b3a4f' : '#26305c'} /><stop offset="1" stopColor={completo ? '#c9755c' : '#3a3560'} /></linearGradient>
        <radialGradient id="niebla"><stop offset="0" stopColor="#e6e6f2" stopOpacity=".85" /><stop offset=".55" stopColor="#c9cce2" stopOpacity=".45" /><stop offset="1" stopColor="#c9cce2" stopOpacity="0" /></radialGradient>
        <radialGradient id="luna"><stop offset="0" stopColor="#fff3c4" /><stop offset=".35" stopColor="#ffe9a3" stopOpacity=".5" /><stop offset="1" stopColor="#ffe9a3" stopOpacity="0" /></radialGradient>
      </defs>
      <rect y="-62" width="400" height="332" fill="url(#cielo)" />
      <circle cx="200" cy="58" r="60" fill="url(#luna)" /><circle cx="200" cy="58" r="17" fill="#fff0bd" />
      <g fill="#ffe9a8" stroke="#ffe9a8" strokeWidth=".6"><path d="m95 40 28 18 22-12 20 26M250 34l26 14 8 24 32-8" fill="none" opacity=".4" />{[[95, 40], [123, 58], [145, 46], [165, 72], [250, 34], [276, 48], [284, 72], [316, 64]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" />)}</g>
      <path d="M0 236q50-9 100 0t100 0 100 0 100 0v34H0Z" fill="#17264f" /><path d="M0 248q40-7 80 0t80 0 80 0 80 0 80 0v92H0Z" fill="#101c3d" />
      {castillo(-6, '#4a1826', '#8c2f45')}{castillo(330, '#1c2c5c', '#3b5aa8')}
      <path d="M46 214Q200 116 354 214v18h-26q-16-34-40-34t-38 34h-14q-14-46-36-46t-36 46h-14q-14-34-38-34t-40 34H46Z" fill="#4c4668" stroke="#2c2847" strokeWidth="2" />
      {Array.from({ length: PIEDRAS }, (_, i) => { const p = punto((i + 0.5) / PIEDRAS); const ang = Math.atan2(-150 * (1 - 2 * ((i + 0.5) / PIEDRAS)), 276) * 57.3; return <rect key={i} className={`piedra ${luz.has(i) ? 'luz' : ''}`} x={p.x - 13} y={p.y - 2} width="26" height="13" rx="4" transform={`rotate(${ang} ${p.x} ${p.y})`} fill="#6f6a8c" stroke="#3b3658" strokeWidth="1.500" /> })}
      {persona('princesa', tP)}{persona('principe', tR)}
      <g className="bruma" opacity={completo ? 0 : 0.95 - n * 0.075}>
        {[[200, 150, 85, 48], [160, 190, 90, 38], [245, 185, 90, 40], [200, 222, 150, 34], [120, 226, 100, 26], [290, 228, 100, 26]].map(([x, y, a, b], i) => <ellipse key={i} cx={x} cy={y} rx={a} ry={b} fill="url(#niebla)" />)}
      </g>
      {completo && <path transform="translate(0 -21)" d="M200 74c-7-11-23-4-17 8 4 8 17 16 17 16s13-8 17-16c6-12-10-19-17-8Z" fill="#e07a5f" stroke="#ffe08a" strokeWidth="1.500" />}
    </svg>
  )
}

// Casilla → celda de la cuadrícula 6×6. La Salida está abajo a la derecha y se avanza hacia la izquierda.
const celda = (i) => (i <= 5 ? [5, 5 - i] : i <= 10 ? [10 - i, 0] : i <= 15 ? [0, i - 10] : [i - 15, 5])
const borde = (n) => ((n === 0 ? 0 : n === 6 ? 6.5 : n + 0.25) / 6.5) * 100
const COLOR = { princesa: '#e07a5f', principe: '#2f4a8a' }

function Tablero({ estado, pos, tirando, vueltas, alTocar, children }) {
  const juntos = pos.princesa === pos.principe
  return (
    <div className="tablero @container relative aspect-square w-full rounded-xl p-[2%]">
      <div className="relative size-full">
        <div className="grid size-full gap-[3px]" style={{ gridTemplate: '1.25fr repeat(4, 1fr) 1.25fr / 1.25fr repeat(4, 1fr) 1.25fr' }}>
          {TABLERO.map((c, i) => {
            const [f, col] = celda(i)
            const p = estado.planes[i]
            const I = c.icono
            return (
              <button key={i} type="button" onClick={() => alTocar(i)} style={{ gridArea: `${f + 1} / ${col + 1}` }}
                aria-label={`${c.nombre}${p ? `, de ${estado.jugadores[p.de].nombre}, ${NIVELES[p.nivel]}` : c.precio ? `, ${c.precio} de polvo` : ''}`}
                className={`casilla ${i % 5 ? '' : 'esquina'} relative flex min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden rounded-[5px] px-0.5 pb-0.5 text-center`}>
                {c.reino && <span className="absolute inset-x-0 top-0 h-[14%]" style={{ background: c.reino === 'espejo' ? '#3f5fae' : '#8c2f45' }} />}
                {p && <span className="absolute inset-x-0 bottom-0 flex h-[24%] items-center justify-center gap-px text-white" style={{ background: COLOR[p.de] }}>{p.nivel ? Array.from({ length: p.nivel }, (_, k) => <Castle key={k} className="h-[78%] w-auto" strokeWidth={2.4} />) : <Crown className="h-[70%] w-auto" strokeWidth={2.4} />}</span>}
                <I className={`${i % 5 ? 'size-[34%] @min-[560px]:size-[27%]' : 'size-[38%]'} ${p ? '-mt-[8%]' : c.precio ? 'mt-[8%]' : ''} shrink-0 ${c.reino === 'espejo' ? 'text-[#2f4a8a]' : 'text-vino'}`} strokeWidth={1.6} />
                <span className="hidden w-full font-cuento text-[clamp(11px,1.95cqw,16px)] leading-[1.02] @min-[560px]:block">{c.nombre}</span>
                {c.precio && !p && <span className="text-[clamp(11px,1.7cqw,14px)] font-bold leading-none tabular-nums">{c.precio}</span>}
              </button>
            )
          })}
          <div className="relative overflow-hidden rounded-lg border border-oro/60" style={{ gridArea: '2 / 2 / 6 / 6' }}>
            <Puente cuadrado piedras={estado.piedras} className="absolute inset-0 size-full" />
            {children}
            {estado.tirada && <div className="absolute inset-x-0 bottom-[4%] flex justify-center gap-[4%]" style={{ '--d': 'clamp(26px, 8.5cqw, 58px)' }}><Dado valor={estado.tirada.dados[0]} vueltas={vueltas} /><Dado valor={estado.tirada.dados[1]} vueltas={-vueltas} /></div>}
          </div>
        </div>
        {ROLES.map((r) => {
          const [f, col] = celda(pos[r])
          const x = (borde(col) + borde(col + 1)) / 2 + (juntos ? (r === 'princesa' ? -3.6 : 3.6) : 0)
          return (
            <div key={r} className={`ficha ${estado.fase === 'juego' && estado.turno === r ? 'turno' : ''}`} style={{ left: `${x}%`, top: `${borde(f + 1) - 0.6}%`, width: '10.5%', zIndex: 5 + f }}>
              <div key={`${pos[r]}-${tirando}`} className="salto"><img src={`/figuras/${r}-ficha.webp`} alt={`Ficha de ${estado.jugadores[r].nombre}`} className="block w-full" /></div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Retrato({ rol, className = 'size-14' }) {
  return <span className={`${className} block shrink-0 overflow-hidden rounded-full border-2 border-oro bg-gradient-to-b from-[#3b4d85] to-noche2`}><img src={`/figuras/${rol}.webp`} alt="" className="w-full scale-[1.45] origin-[50%_8%]" /></span>
}

function Jugador({ estado, rol, activo, enLinea, yo }) {
  const j = estado.jugadores[rol]
  const n = Object.values(estado.planes).filter((p) => p.de === rol).length
  return (
    <div className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl border p-2 transition sm:p-3 ${activo ? 'border-oro bg-noche2' : 'border-white/15 bg-noche/60'}`}>
      <Retrato rol={rol} className="size-12 sm:size-14" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 font-cuento text-lg leading-tight"><span className="truncate">{j.nombre}</span>
          {enLinea != null && <span title={enLinea ? 'En línea' : 'Sin conexión'} className={`size-2.5 shrink-0 rounded-full ${enLinea ? 'bg-emerald-400' : 'bg-white/30'}`} />}</p>
        <p className="text-xl font-bold leading-tight tabular-nums text-[#f3d77f]">{j.polvo.toLocaleString('es')} ✨</p>
        <p className="truncate text-sm leading-tight text-white/75">{yo ? 'Tú · ' : ''}{n} {n === 1 ? 'dominio' : 'dominios'}{j.espera ? ' · en la niebla' : ''}</p>
      </div>
    </div>
  )
}

function Escribir({ etiqueta, ideas, ejemplo, boton, alEnviar, ocupado }) {
  const [t, setT] = useState('')
  return (
    <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); if (t.trim()) alEnviar(t) }}>
      <label className="block font-bold">{etiqueta}<textarea rows={2} maxLength={160} value={t} onChange={(e) => setT(e.target.value)} placeholder={ejemplo} className={`${CAMPO} mt-1 resize-none font-normal`} /></label>
      {ideas && <div className="flex flex-wrap gap-2">{ideas.map((i) => <button key={i} type="button" onClick={() => setT(i)} className="rounded-full border border-[#a88422]/60 px-3 py-1.5 text-left text-base leading-tight hover:bg-[#d4af3730]">{i}</button>)}</div>}
      <Boton type="submit" disabled={!t.trim() || ocupado} className="w-full">{boton}</Boton>
    </form>
  )
}

function Destellos() {
  const lista = useMemo(() => Array.from({ length: 28 }, (_, i) => ({ x: (i * 37) % 100, d: (i % 10) * 0.28, t: 12 + (i % 4) * 6 })), [])
  return <div aria-hidden="true">{lista.map((d, i) => { const I = i % 3 ? Star : Heart; return <I key={i} className="destello" size={d.t} fill="currentColor" style={{ left: `${d.x}%`, animationDelay: `${d.d}s` }} /> })}</div>
}

/* ───────────────────────── 6) PANTALLAS ───────────────────────── */

const ACCION = {
  comprar: 'decide si toma este dominio', mejorar: 'decide si construye', renta: 'elige cómo pagar', 'favor-pedir': 'piensa un Favor Real', 'favor-aceptar': 'decide si concede el favor',
  carta: 'tiene una carta abierta', torre: 'busca salir de la niebla', hechizo: 'enfrenta el hechizo', portal: 'mira a través del portal', jardin: 'descansa en el jardín',
}

function Evento({ estado, puedo, ocupado, enviar, alCerrar }) {
  const p = estado.pendiente
  const yo = estado.jugadores[p.actor]
  const pareja = estado.jugadores[otro(p.actor)]
  const c = TABLERO[p.casilla ?? (p.tipo.startsWith('favor') ? 0 : yo.pos)]
  const I = c.icono
  const hacer = (tipo, extra) => enviar({ tipo, por: p.actor, pid: p.id, ...extra })
  const B = (texto, tipo, estilo = 'oro', off = false) => <Boton key={texto} estilo={estilo} disabled={off || ocupado} onClick={() => hacer(tipo)} className="w-full">{texto}</Boton>
  const nivel = estado.planes[p.casilla]?.nivel ?? 0
  let cuerpo, acciones

  if (p.tipo === 'comprar') {
    cuerpo = <><p>{REINOS[c.reino]}. Quien lo gobierna guarda este vale:</p><p className="mt-2 font-cuento text-xl italic">{c.vales[0]}</p><p className="mt-3">Si tu pareja cae aquí, te paga {renta(p.casilla, 0)} ✨ o un Favor Real.</p></>
    acciones = [B(yo.polvo < c.precio ? `Cuesta ${c.precio} ✨ y no te alcanza` : `Gobernar por ${c.precio} ✨`, 'SI', 'oro', yo.polvo < c.precio), B('Seguir de largo', 'NO', 'claro')]
  } else if (p.tipo === 'mejorar') {
    const costo = costoMejora(p.casilla)
    cuerpo = <><p>Este dominio es tuyo. Puedes levantar: <b>{NIVELES[nivel + 1]}</b>. El vale crecerá a:</p><p className="mt-2 font-cuento text-xl italic">{c.vales[nivel + 1]}</p></>
    acciones = [B(yo.polvo < costo ? `Cuesta ${costo} ✨ y no te alcanza` : `Construir por ${costo} ✨`, 'SI', 'oro', yo.polvo < costo), B('Ahora no', 'NO', 'claro')]
  } else if (p.tipo === 'renta') {
    const m = renta(p.casilla, nivel)
    cuerpo = <p>Estás en tierras de {pareja.nombre}. Paga {m} ✨ o concede un Favor Real, que enciende una piedra del puente.</p>
    acciones = [B('Pagar con un Favor Real', 'FAVOR'), B(yo.polvo < m ? `Pagar lo que tengo: ${yo.polvo} ✨` : `Pagar ${m} ✨`, 'PAGAR', 'claro')]
  } else if (p.tipo === 'favor-pedir') {
    cuerpo = <p>{pareja.nombre} quiere pagarte con un favor. Pide algo lindo y posible; podrá aceptarlo o elegir pagar.</p>
    acciones = [<Escribir key="f" etiqueta="Tu Favor Real" ideas={IDEAS_FAVOR} ejemplo="Escribe tu favor o elige una idea" boton="Pedir este favor" ocupado={ocupado} alEnviar={(texto) => hacer('TEXTO', { texto })} />]
  } else if (p.tipo === 'favor-aceptar') {
    cuerpo = <><p>{pareja.nombre} te pide:</p><p className="mt-2 font-cuento text-2xl italic leading-snug">{p.texto}</p></>
    acciones = [B('Concedido', 'SI'), B('Prefiero otra opción', 'NO', 'claro')]
  } else if (p.tipo === 'carta') {
    cuerpo = <p className="font-cuento text-2xl leading-snug text-balance">{textoCarta(estado, p.carta)}</p>
    acciones = [B(p.mazo === 'buho' ? `¡Cumplido! +${PREMIO_CARTA} ✨` : `Ya respondí. +${PREMIO_CARTA} ✨`, 'SI'), <div key="x" className="flex gap-2">{!p.cambiada && B('Cambiar carta', 'CAMBIAR', 'claro')}{B('Saltar', 'NO', 'claro')}</div>]
  } else if (p.tipo === 'torre') {
    cuerpo = <p>La distancia te rodea. Di en voz alta tres cosas que amas de {pareja.nombre}, paga el rescate o espera a que se despeje.</p>
    acciones = [B('Ya dije mis tres cosas', 'SI'), B(`Pagar ${RESCATE} ✨`, 'PAGAR', 'claro', yo.polvo < RESCATE), B('Esperar un turno', 'NO', 'claro')]
  } else if (p.tipo === 'hechizo') {
    cuerpo = <p>Rompe el hechizo regalando un deseo a {pareja.nombre}, o pierde tu próximo turno.</p>
    acciones = [<Escribir key="h" etiqueta="Mi deseo para ti" ejemplo="Te regalo…" boton="Regalar deseo" ocupado={ocupado} alEnviar={(texto) => hacer('TEXTO', { texto })} />, B('Perder un turno', 'NO', 'claro')]
  } else if (p.tipo === 'portal') {
    cuerpo = <p>El portal muestra un lugar lejano. ¿A dónde irían juntos? Al anotarlo recibes {PREMIO_PORTAL} ✨.</p>
    acciones = [<Escribir key="l" etiqueta="Nuestro destino" ejemplo="Una ciudad, una playa, un café…" boton="Guardar en el mapa" ocupado={ocupado} alEnviar={(texto) => hacer('TEXTO', { texto })} />, B('Seguir camino', 'NO', 'claro')]
  } else {
    cuerpo = <><p>Aquí nadie paga ni pierde nada. Tómense un momento:</p><p className="mt-2 font-cuento text-2xl italic leading-snug">{TEMAS_JARDIN[p.tema]}</p></>
    acciones = [B('Seguir la aventura', 'SI')]
  }

  return (
    <Ventana carta titulo={p.tipo.startsWith('favor') ? 'Favor Real' : c.nombre} alCerrar={alCerrar} cerrar="Ver el tablero">
      <div className="mb-3 flex items-center gap-3 pr-10">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-vino text-[#f3d77f] shadow-md ring-2 ring-oro ring-offset-2 ring-offset-pergamino"><I size={27} strokeWidth={1.7} aria-hidden="true" /></span>
        <div><Titulo>{p.tipo.startsWith('favor') ? 'Favor Real' : c.nombre}</Titulo><p className="text-base">Turno de {yo.nombre}</p></div>
      </div>
      <div className="text-lg leading-snug">{cuerpo}</div>
      {puedo ? <div className="mt-5 space-y-2.5">{acciones}</div>
        : <p className="mt-5 rounded-lg bg-[#d4af3730] p-3 text-center" role="status">{yo.nombre} {ACCION[p.tipo]}…</p>}
    </Ventana>
  )
}

function DetalleCasilla({ estado, i, rol, enviar, ocupado, alCerrar }) {
  const c = TABLERO[i]
  const p = estado.planes[i]
  const costo = c.precio && costoMejora(i)
  const mio = p && p.de === rol && estado.turno === rol && !estado.pendiente && estado.fase === 'juego'
  return (
    <Ventana titulo={c.nombre} alCerrar={alCerrar}>
      <Titulo className="pr-10">{c.nombre}</Titulo>
      {!c.precio ? <p className="mt-2 text-lg">{c.texto}</p> : <>
        <p className="mt-1">{REINOS[c.reino]} · {p ? `gobierna ${estado.jugadores[p.de].nombre}` : `libre por ${c.precio} ✨`}</p>
        <ol className="mt-4 space-y-2">
          {c.vales.map((v, n) => (
            <li key={n} className={`rounded-lg border p-2.5 leading-snug ${p?.nivel === n ? 'border-[#a88422] bg-[#d4af3738]' : 'border-transparent bg-black/4'}`}>
              <span className="flex justify-between gap-3 font-bold"><span>{NIVELES[n]}</span><span className="tabular-nums">Pago: {renta(i, n)} ✨</span></span>{v}
            </li>
          ))}
        </ol>
        {mio && p.nivel < 3 && <Boton className="mt-4 w-full" icono={Castle} disabled={ocupado || estado.mejoro || estado.jugadores[rol].polvo < costo}
          onClick={async () => { if (await enviar({ tipo: 'CONSTRUIR', por: rol, casilla: i, turno: estado.turnos })) alCerrar() }}>
          {estado.mejoro ? 'Ya construiste en este turno' : estado.jugadores[rol].polvo < costo ? `Mejorar cuesta ${costo} ✨` : `Construir por ${costo} ✨`}</Boton>}
      </>}
    </Ventana>
  )
}

function useCopiar() {
  const [ok, setOk] = useState('')
  return [ok, async (texto) => {
    try { await navigator.clipboard.writeText(texto); setOk('Copiado') } catch { setOk('No se pudo copiar. Mantén pulsado el texto para seleccionarlo.') }
    setTimeout(() => setOk(''), 3500)
  }]
}

function Libro({ estado, rol, enviar, alCerrar }) {
  const [aviso, copiar] = useCopiar()
  const n = (r) => estado.jugadores[r].nombre
  const texto = resumen(estado)
  const vales = (r) => Object.entries(estado.planes).filter(([, p]) => p.de === r)
  const vacio = !estado.promesas.length && !Object.keys(estado.planes).length
  return (
    <Ventana titulo="Libro de Promesas" alCerrar={alCerrar} ancho="max-w-lg">
      <Titulo className="pr-10">Libro de Promesas</Titulo>
      {vacio && <p className="mt-3 text-lg">Aún está en blanco. Aquí aparecerán los vales de sus dominios, los favores, los deseos y los lugares que quieran conocer.</p>}
      {ROLES.map((r) => vales(r).length > 0 && (
        <section key={r} className="mt-5"><h3 className="font-cuento text-xl">Vales de {n(r)}</h3>
          <ul className="mt-1 divide-y divide-[#a88422]/30">{vales(r).map(([i, p]) => <li key={i} className="py-2 leading-snug"><b>{TABLERO[i].nombre}</b><br />{TABLERO[i].vales[p.nivel]}</li>)}</ul></section>
      ))}
      {Object.keys(CLASES).map((clase) => { const l = estado.promesas.filter((p) => p.clase === clase); return l.length > 0 && (
        <section key={clase} className="mt-5"><h3 className="font-cuento text-xl">{CLASES[clase]}</h3>
          <ul className="mt-1 divide-y divide-[#a88422]/30">{l.map((p) => (
            <li key={p.id}><label className="flex min-h-11 cursor-pointer items-center gap-3 py-2 leading-snug"><input type="checkbox" checked={p.cumplida} onChange={() => enviar({ tipo: 'PROMESA', por: rol, id: p.id })} className="size-5 shrink-0 accent-vino" />
              <span className={`min-w-0 wrap-anywhere ${p.cumplida ? 'line-through opacity-65' : ''}`}>{p.texto}{p.da !== 'ambos' && <span className="block text-base text-[#6a5647]">De {n(p.da)} para {n(p.recibe)}</span>}</span></label></li>
          ))}</ul></section>) })}
      <div className="mt-6 flex flex-wrap gap-2">
        <Boton icono={Copy} className="flex-1" onClick={() => copiar(texto)}>Copiar para WhatsApp</Boton>
        {navigator.share && <Boton estilo="claro" icono={Share2} onClick={() => navigator.share({ text: texto }).catch(() => {})}>Compartir</Boton>}
      </div>
      <p role="status" className="mt-2 min-h-6 text-center">{aviso}</p>
    </Ventana>
  )
}

function NuestrasCartas({ estado, rol, enviar, ocupado, alCerrar }) {
  const [mazo, setMazo] = useState('buho')
  const [t, setT] = useState('')
  return (
    <Ventana titulo="Nuestras cartas" alCerrar={alCerrar} ancho="max-w-lg">
      <Titulo className="pr-10">Nuestras cartas</Titulo>
      <p className="mt-1">Agreguen retos y preguntas con sus propias historias. Saldrán pronto en la partida.</p>
      <form className="mt-4 space-y-3" onSubmit={async (e) => { e.preventDefault(); if (t.trim() && await enviar({ tipo: 'CARTA_NUEVA', por: rol, mazo, texto: t })) setT('') }}>
        <fieldset className="flex gap-2"><legend className="sr-only">Tipo de carta</legend>
          {[['buho', 'Reto del Búho'], ['oraculo', 'Pregunta']].map(([k, v]) => <label key={k} className={`flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full border border-[#a88422] font-bold has-focus-visible:outline-3 ${mazo === k ? 'bg-vino text-pergamino' : ''}`}><input type="radio" name="mazo" className="sr-only" checked={mazo === k} onChange={() => setMazo(k)} />{v}</label>)}
        </fieldset>
        <label className="block font-bold">Texto de la carta<textarea rows={2} maxLength={160} value={t} onChange={(e) => setT(e.target.value)} className={`${CAMPO} mt-1 resize-none font-normal`} /></label>
        <Boton type="submit" icono={Plus} disabled={!t.trim() || ocupado} className="w-full">Agregar carta</Boton>
      </form>
      <ul className="mt-4 divide-y divide-[#a88422]/30">{estado.cartas.map((c) => (
        <li key={c.id} className="flex items-center gap-2 py-1.5"><span className="min-w-0 flex-1 leading-snug wrap-anywhere"><b>{c.mazo === 'buho' ? 'Reto' : 'Pregunta'}:</b> {c.texto}</span>
          <Icono icono={Trash2} etiqueta={`Borrar carta: ${c.texto}`} className="hover:bg-black/10!" onClick={() => enviar({ tipo: 'CARTA_BORRAR', por: rol, id: c.id })} /></li>
      ))}</ul>
    </Ventana>
  )
}

function Ajustes({ juego, silencio, setSilencio, animar, setAnimar, alCerrar }) {
  const { sala, salir, setError } = juego
  const [aviso, setAviso] = useState('')
  return (
    <Ventana titulo="Ajustes" alCerrar={alCerrar}>
      <Titulo className="pr-10">Ajustes</Titulo>
      <div className="mt-4 space-y-3">
        <Boton estilo="claro" className="w-full" icono={silencio ? VolumeX : Volume2} onClick={() => setSilencio(!silencio)}>{silencio ? 'Activar sonido' : 'Silenciar'}</Boton>
        <Boton estilo="claro" className="w-full" icono={Sparkles} onClick={() => setAnimar(!animar)}>{animar ? 'Quitar animaciones' : 'Activar animaciones'}</Boton>
        {sala.modo === 'linea' && <>
          <p className="rounded-lg bg-[#d4af3730] p-3 text-center text-lg">Código de sala: <b className="tracking-widest">{sala.codigo}</b></p>
          <div><Boton estilo="claro" className="w-full" icono={Users} onClick={async () => { try { await rpc('liberar_lugar', { p_codigo: sala.codigo, p_token: sala.token }); setAviso('Listo: tu pareja ya puede entrar otra vez con el código.') } catch (e) { setError(e.message); setAviso(e.message) } }}>Dejar entrar de nuevo a mi pareja</Boton>
            <p className="mt-1 text-base">Úsalo solo si tu pareja cambió de celular o perdió la partida.</p></div>
        </>}
        <p role="status">{aviso}</p>
        <Boton estilo="vino" className="w-full" icono={ArrowLeft} onClick={salir}>Volver al inicio</Boton>
        <p className="text-center text-base">La partida queda guardada en este dispositivo para continuarla.</p>
      </div>
    </Ventana>
  )
}

// Anima dados y pasos a partir de la última tirada, igual en los dos dispositivos.
function useTirada(estado) {
  const t = estado.tirada
  const metas = { princesa: estado.jugadores.princesa.pos, principe: estado.jugadores.principe.pos }
  const [pos, setPos] = useState(metas)
  const [hecha, setHecha] = useState(t?.id)
  const [vueltas, setVueltas] = useState(0)
  const vista = useRef(t?.id)
  useEffect(() => {
    if (!t || t.id === vista.current) { vista.current = t?.id; setPos(metas); setHecha(t?.id); return }
    vista.current = t.id
    const pasos = t.dados[0] + t.dados[1]
    const relojes = []
    const lento = calmado() ? 0 : 1
    setPos({ ...metas, [t.por]: t.desde })
    setVueltas((v) => v + 1)
    sonar('dados')
    for (let k = 1; k <= pasos; k++) relojes.push(setTimeout(() => { setPos((p) => ({ ...p, [t.por]: (t.desde + k) % TABLERO.length })); sonar('paso') }, lento * (950 + k * 250)))
    relojes.push(setTimeout(() => setHecha(t.id), lento * (950 + pasos * 250 + 400)))
    return () => relojes.forEach(clearTimeout)
  }, [t?.id])
  return { pos, vueltas, moviendo: Boolean(t) && t.id !== hecha }
}

function Partida({ juego, silencio, setSilencio, animar, setAnimar }) {
  const { sala, estado, enviar, enviando, parejaEnLinea, conectado, error } = juego
  const enLinea = sala.modo === 'linea'
  const { pos, vueltas, moviendo } = useTirada(estado)
  const [ventana, setVentana] = useState(null) // 'libro' | 'cartas' | 'ajustes' | número de casilla
  const [oculta, setOculta] = useState(null)
  const [fiesta, setFiesta] = useState(false)
  const P = estado.pendiente
  const rol = enLinea ? sala.rol : P?.actor ?? estado.turno
  const miTurno = estado.fase === 'juego' && !P && estado.turno === rol
  const puedo = P && P.actor === rol
  const n = (r) => estado.jugadores[r].nombre

  // Sonidos y celebración según lo que cambió.
  const antes = useRef(estado)
  useEffect(() => {
    if (moviendo) return
    const a = antes.current
    antes.current = estado
    if (a === estado) return
    if (estado.puente && !a.puente) { setFiesta(true); sonar('magia') }
    else if (estado.fase === 'final' && a.fase !== 'final') sonar('magia')
    else if (estado.piedras > a.piedras) sonar('piedra')
    else if (estado.pendiente && estado.pendiente.id !== a.pendiente?.id) sonar('carta')
    else if (enLinea && estado.turno === rol && a.turno !== rol) sonar('turno')
    else if (ROLES.some((r) => estado.jugadores[r].polvo !== a.jugadores[r].polvo)) sonar('moneda')
  }, [estado, moviendo])

  if (estado.fase === 'final' && !moviendo && !fiesta) return <Final juego={juego} />

  const tirar = () => { despertarAudio(); enviar({ tipo: 'TIRAR', por: rol, turno: estado.turnos }) }
  const verCarta = P && !moviendo && !fiesta && oculta !== P.id && ventana == null
  const mensaje = moviendo ? `${n(estado.tirada.por)} avanza ${estado.tirada.dados[0] + estado.tirada.dados[1]} casillas…`
    : P ? `${n(P.actor)} ${ACCION[P.tipo]}` : miTurno ? (enLinea ? 'Es tu turno' : `Turno de ${n(estado.turno)}`) : `Turno de ${n(estado.turno)}`

  return (
    <div className="mx-auto flex min-h-dvh max-w-[1500px] flex-col gap-3 p-2 pb-24 sm:p-4 lg:grid lg:grid-cols-[minmax(0,calc(100dvh-32px))_minmax(320px,1fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-6 lg:pb-4">
      <header className="flex items-center gap-1 lg:col-start-2 lg:row-start-1">
        <h1 className="min-w-0 flex-1 truncate pl-1 font-cuento text-[1.3rem] text-[#f3d77f] lg:text-3xl">Dos Reinos, Un Destino</h1>
        {enLinea && <span title={conectado ? 'Conectado' : 'Reconectando'} className="grid size-9 place-items-center">{conectado ? <Wifi size={19} className="text-emerald-300" aria-label="Conectado" /> : <WifiOff size={19} className="text-rosa" aria-label="Reconectando" />}</span>}
        <Icono icono={PenLine} etiqueta="Nuestras cartas" onClick={() => setVentana('cartas')} />
        <Icono icono={Settings} etiqueta="Ajustes y sonido" onClick={() => setVentana('ajustes')} />
      </header>

      <main className="mx-auto w-full max-w-[min(100%,calc(100dvh-32px))] lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <Tablero estado={estado} pos={pos} vueltas={vueltas} tirando={moviendo && estado.tirada?.id} alTocar={setVentana}>
          <p className="absolute inset-x-0 top-[3%] text-center font-cuento text-[clamp(15px,3.2cqw,24px)] leading-tight text-[#ffeeb8] [text-shadow:0_1px_4px_#000]">Ronda {ronda(estado)} de {RONDAS}<br /><span className="font-sans text-[clamp(13px,2.2cqw,17px)]">{estado.piedras} de {PIEDRAS} piedras de luz</span></p>
        </Tablero>
      </main>

      <aside className="flex flex-col gap-3 lg:col-start-2 lg:row-start-2">
        <div className="flex gap-2 lg:flex-col">{ROLES.map((r) => <Jugador key={r} estado={estado} rol={r} activo={estado.turno === r} yo={enLinea && r === rol} enLinea={enLinea ? (r === rol ? conectado : parejaEnLinea) : null} />)}</div>
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-oro/40 bg-noche/95 p-2.5 pb-[max(10px,env(safe-area-inset-bottom))] lg:static lg:flex-col lg:items-stretch lg:border-0 lg:bg-transparent lg:p-0">
          <p role="status" className="min-w-0 flex-1 text-lg leading-tight lg:text-center lg:font-cuento lg:text-2xl">{mensaje}</p>
          {miTurno && !moviendo && <Boton icono={Dices} disabled={enviando} onClick={tirar} className="lg:min-h-14 lg:text-xl">Lanzar dados</Boton>}
          {P && !moviendo && oculta === P.id && <Boton icono={Mail} onClick={() => setOculta(null)}>{puedo ? 'Abrir carta' : 'Ver carta'}</Boton>}
          <button type="button" aria-label="Libro de Promesas" title="Libro de Promesas" onClick={() => setVentana('libro')} className="relative grid size-13 shrink-0 place-items-center rounded-full border-2 border-oro bg-vino text-[#f3d77f] shadow-lg transition hover:brightness-125 lg:fixed lg:bottom-6 lg:right-6 lg:size-16">
            <BookHeart size={25} aria-hidden="true" />
            {estado.promesas.length > 0 && <span className="absolute -right-1 -top-1 grid min-w-6 place-items-center rounded-full bg-[#f3d77f] px-1 text-sm font-bold text-tinta">{estado.promesas.length}</span>}
          </button>
        </div>
        {error && <p role="alert" className="rounded-xl bg-vino p-3 text-lg">{error}</p>}
        <section className="rounded-2xl border border-white/15 bg-noche/60 p-4 lg:mr-20">
          <h2 className="font-cuento text-xl text-[#f3d77f]">Crónica</h2>
          <ul className="mt-1 max-h-48 space-y-1.5 overflow-y-auto leading-snug">{(moviendo ? [] : estado.diario).slice(0, 8).map((d, i) => <li key={d.id} className={`wrap-anywhere ${i ? 'text-white/70' : ''}`}>{d.texto}</li>)}</ul>
        </section>
      </aside>

      {verCarta && <Evento key={P.id} estado={estado} puedo={puedo} ocupado={enviando} enviar={enviar} alCerrar={() => setOculta(P.id)} />}
      {typeof ventana === 'number' && <DetalleCasilla estado={estado} i={ventana} rol={rol} enviar={enviar} ocupado={enviando || moviendo} alCerrar={() => setVentana(null)} />}
      {ventana === 'libro' && <Libro estado={estado} rol={rol} enviar={enviar} alCerrar={() => setVentana(null)} />}
      {ventana === 'cartas' && <NuestrasCartas estado={estado} rol={rol} enviar={enviar} ocupado={enviando} alCerrar={() => setVentana(null)} />}
      {ventana === 'ajustes' && <Ajustes juego={juego} silencio={silencio} setSilencio={setSilencio} animar={animar} setAnimar={setAnimar} alCerrar={() => setVentana(null)} />}
      {fiesta && <><Destellos /><Ventana titulo="El Gran Reencuentro" ancho="max-w-xl" alCerrar={() => setFiesta(false)}>
        <Puente piedras={PIEDRAS} className="mt-6 w-full rounded-lg" />
        <Titulo className="mt-4 text-center">La niebla se disipa</Titulo>
        <p className="mt-2 text-center text-lg">{n('princesa')} y {n('principe')} encendieron las {PIEDRAS} piedras de luz. No hay distancia que un puente hecho entre dos no pueda cruzar.</p>
        <Boton className="mt-4 w-full" onClick={() => setFiesta(false)}>Seguir la aventura</Boton>
      </Ventana></>}
    </div>
  )
}

function Final({ juego }) {
  const { estado, enviar, enviando, sala, salir, error } = juego
  const [libro, setLibro] = useState(false)
  const { ganador, decreto, motivo } = estado.final
  const n = (r) => estado.jugadores[r].nombre
  const rol = sala.modo === 'linea' ? sala.rol : ganador ?? 'princesa'
  return (
    <main className="mx-auto max-w-2xl p-3 py-6 sm:p-6">
      <Destellos />
      <div className="pergamino marco rounded-2xl p-5 shadow-2xl sm:p-8">
        <Puente piedras={estado.piedras} className="w-full rounded-lg" />
        <h1 className="mt-5 text-center font-cuento text-4xl leading-tight text-balance">{ganador ? `La corona es de ${n(ganador)}` : 'Los dos reinos comparten la corona'}</h1>
        <p className="mt-2 text-center text-lg">{estado.puente ? 'Y juntos completaron el Puente del Reencuentro.' : `Encendieron ${estado.piedras} de ${PIEDRAS} piedras. El puente los espera en la próxima aventura.`}</p>
        <dl className="mt-5 grid grid-cols-2 gap-3">{ROLES.map((r) => (
          <div key={r} className="flex flex-col items-center rounded-xl bg-[#d4af3726] p-3 text-center"><Retrato rol={r} className="size-16" /><dt className="mt-1 max-w-full truncate font-cuento text-xl">{n(r)}</dt>
            <dd className="text-xl font-bold tabular-nums">{(motivo === 'meta' ? estado.jugadores[r].polvo : riqueza(estado, r)).toLocaleString('es')} ✨</dd><dd className="text-base">{motivo === 'meta' ? 'en polvo de estrellas' : 'entre polvo y dominios'}</dd></div>
        ))}</dl>
        {decreto ? <p className="mt-5 text-center text-lg">Decreto Real:<br /><span className="font-cuento text-2xl italic wrap-anywhere">{decreto}</span></p>
          : !ganador || rol === ganador ? <Escribir etiqueta={ganador ? `Decreto Real de ${n(ganador)}: elige la próxima cita` : 'Decreto Real: elijan juntos la próxima cita'} ejemplo="Nuestra próxima cita será…" boton="Sellar decreto" ocupado={enviando} alEnviar={(texto) => enviar({ tipo: 'DECRETO', por: rol, texto })} />
            : <p className="mt-5 text-center text-lg" role="status">{n(ganador)} está escribiendo su Decreto Real…</p>}
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          <Boton icono={BookHeart} estilo="vino" onClick={() => setLibro(true)} className="sm:col-span-2">Abrir el Libro de Promesas</Boton>
          <Boton estilo="claro" disabled={enviando} onClick={() => window.confirm('La nueva partida empieza con el Libro de Promesas en blanco. ¿Ya lo copiaron?') && enviar({ tipo: 'REVANCHA', por: rol })}>Jugar otra vez</Boton>
          <Boton estilo="claro" onClick={salir}>Volver al inicio</Boton>
        </div>
        {error && <p role="alert" className="mt-3 text-center font-bold text-vino">{error}</p>}
      </div>
      {libro && <Libro estado={estado} rol={rol} enviar={enviar} alCerrar={() => setLibro(false)} />}
    </main>
  )
}

function Espera({ juego }) {
  const { sala, estado, salir, enviar, enviando, error } = juego
  const [aviso, copiar] = useCopiar()
  const enlace = `${location.origin}${location.pathname}#sala=${sala.codigo}`
  const falta = estado && !estado.jugadores[sala.rol].nombre
  const [nombre, setNombre] = useState('')
  return (
    <main className="mx-auto grid min-h-dvh max-w-lg place-items-center p-3">
      <div className="pergamino marco w-full rounded-2xl p-6 text-center shadow-2xl sm:p-8">
        <Puente piedras={0} className="w-full rounded-lg" />
        {!estado ? <p className="mt-6 text-lg" role="status">Abriendo la sala…</p> : falta ? (
          <form className="mt-5 space-y-3 text-left" onSubmit={(e) => { e.preventDefault(); enviar({ tipo: 'ENTRAR', nombre }) }}>
            <label className="block font-bold">Tu nombre<input className={`${CAMPO} mt-1 font-normal`} maxLength={20} value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
            <Boton type="submit" className="w-full" disabled={!nombre.trim() || enviando}>Entrar al reino</Boton>
          </form>
        ) : <>
          <Titulo className="mt-5">Tu sala está lista</Titulo>
          <p className="mt-1 text-lg">Comparte este código. La partida empieza sola cuando entre tu pareja.</p>
          <p className="my-5 select-all rounded-xl border-2 border-dashed border-[#a88422] py-3 text-4xl font-bold tracking-[.25em] indent-[.25em]">{sala.codigo}</p>
          <div className="flex flex-wrap gap-2">
            <Boton icono={Copy} className="flex-1" onClick={() => copiar(enlace)}>Copiar invitación</Boton>
            {navigator.share && <Boton icono={Share2} estilo="claro" onClick={() => navigator.share({ title: 'Dos Reinos, Un Destino', text: 'Te espero al otro lado del puente', url: enlace }).catch(() => {})}>Compartir</Boton>}
          </div>
          <p role="status" className="mt-2 min-h-6">{aviso}</p>
        </>}
        {error && <p role="alert" className="mt-2 font-bold text-vino">{error}</p>}
        <Boton estilo="claro" icono={ArrowLeft} className="mt-2" onClick={salir}>Volver al inicio</Boton>
      </div>
    </main>
  )
}

function ElegirRol({ rol, setRol }) {
  return (
    <fieldset><legend className="mb-1 font-bold">Juego como</legend><div className="grid grid-cols-2 gap-2">
      {ROLES.map((r) => <label key={r} className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 p-2 has-focus-visible:outline-3 ${rol === r ? 'border-vino bg-[#6b1d2f1c]' : 'border-[#a88422]/40'}`}><input type="radio" name="rol" className="sr-only" checked={rol === r} onChange={() => setRol(r)} /><Retrato rol={r} className="size-12" /><span className="font-cuento text-lg">{TITULO[r]}</span></label>)}
    </div></fieldset>
  )
}

function Inicio({ juego }) {
  const { abrirLocal, abrirLinea, error, setError } = juego
  const invitacion = useMemo(() => (location.hash.match(/sala=([A-Za-z0-9]{6})/)?.[1] ?? '').toUpperCase(), [])
  const previa = useMemo(() => ({ sala: bd && leer(K_SALA, null), local: leer(K_LOCAL, null) }), [])
  const [vista, setVista] = useState(invitacion && previa.sala?.codigo !== invitacion ? 'unirse' : 'menu')
  const [rol, setRol] = useState('princesa')
  const [nombre, setNombre] = useState('')
  const [codigo, setCodigo] = useState(invitacion)
  const [nombres, setNombres] = useState({ princesa: '', principe: '' })
  const [ocupado, setOcupado] = useState(false)
  const ir = (v) => { setError(''); setVista(v) }
  const pedir = async (fn) => { setOcupado(true); setError(''); try { await fn() } catch (e) { setError(e.message) } finally { setOcupado(false) } }

  const crear = () => pedir(async () => abrirLinea(await rpc('crear_sala', { p_rol: rol, p_estado: nuevaPartida({ [rol]: nombre }) })))
  const unirse = () => pedir(async () => {
    const r = await rpc('unirse_sala', { p_codigo: codigo })
    // El lugar ya es nuestro: aunque falle el nombre, la sala queda guardada y se puede reintentar.
    const estado = jugar(r.estado, { tipo: 'ENTRAR', por: r.rol, nombre })
    const g = await rpc('guardar_sala', { p_codigo: r.codigo, p_token: r.token, p_version: r.version, p_estado: estado }).catch(() => null)
    abrirLinea(g?.ok ? { ...r, version: g.version, estado } : g ? { ...r, version: g.version, estado: g.estado } : r)
    history.replaceState(null, '', location.pathname)
  })
  const nombreCampo = <label className="block font-bold">Tu nombre<input className={`${CAMPO} mt-1 font-normal`} maxLength={20} autoComplete="given-name" value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
  const volver = <Boton estilo="claro" icono={ArrowLeft} className="w-full" onClick={() => ir('menu')}>Volver</Boton>

  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl items-center gap-5 p-4 py-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:p-8">
      <div className="text-center">
        <h1 className="font-cuento text-[clamp(2.4rem,7vw,4.6rem)] leading-[.98] text-[#f3d77f]">Dos Reinos,<br />Un Destino</h1>
        <p className="mt-2 text-lg text-balance sm:text-xl">Monopoly para Enamorados a Distancia</p>
        <div className="mt-5 overflow-hidden rounded-2xl border border-oro/60 shadow-2xl"><Puente piedras={0} className="block w-full max-lg:max-h-56" /></div>
      </div>
      <div className="pergamino marco rounded-2xl p-6 shadow-2xl sm:p-8">
        {vista === 'menu' && <div className="space-y-3">
          <Titulo>Cada quien desde su reino</Titulo>
          <p className="text-lg leading-snug">Una persona crea la sala y la otra entra con el código. Los dados y las fichas se mueven en los dos dispositivos.</p>
          {previa.sala && <Boton className="w-full" icono={Heart} onClick={() => abrirLinea(previa.sala)}>Continuar sala {previa.sala.codigo}</Boton>}
          <Boton className="w-full" estilo={previa.sala ? 'vino' : 'oro'} icono={Sparkles} onClick={() => ir(bd ? 'crear' : 'config')}>Crear sala</Boton>
          <Boton className="w-full" estilo="vino" icono={Mail} onClick={() => ir(bd ? 'unirse' : 'config')}>Unirse con código</Boton>
          <div className="border-t border-[#a88422]/40 pt-3">
            {previa.local && previa.local.fase !== 'final' && <Boton className="mb-2 w-full" estilo="claro" onClick={() => abrirLocal(previa.local)}>Continuar en este dispositivo</Boton>}
            <Boton className="w-full" estilo="claro" icono={Users} onClick={() => ir('local')}>Jugar en una sola pantalla</Boton>
          </div>
        </div>}
        {vista === 'crear' && <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); crear() }}><Titulo>Crear sala</Titulo><ElegirRol rol={rol} setRol={setRol} />{nombreCampo}
          <Boton type="submit" className="w-full" disabled={!nombre.trim() || ocupado}>{ocupado ? 'Creando…' : 'Crear sala'}</Boton>{volver}</form>}
        {vista === 'unirse' && (bd ? <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); unirse() }}><Titulo>{invitacion ? 'Te esperan al otro lado' : 'Unirse con código'}</Titulo>
          <label className="block font-bold">Código de sala<input className={`${CAMPO} mt-1 text-center text-2xl! uppercase tracking-[.25em]`} maxLength={6} autoCapitalize="characters" autoComplete="off" spellCheck={false} value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} /></label>{nombreCampo}
          <Boton type="submit" className="w-full" disabled={!nombre.trim() || codigo.length !== 6 || ocupado}>{ocupado ? 'Entrando…' : 'Entrar a la sala'}</Boton>{volver}</form> : <Configurar volver={volver} />)}
        {vista === 'config' && <Configurar volver={volver} />}
        {vista === 'local' && <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); abrirLocal(jugar(nuevaPartida({ princesa: nombres.princesa }), { tipo: 'ENTRAR', por: 'principe', nombre: nombres.principe })) }}>
          <Titulo>Una sola pantalla</Titulo><p>Para compartir pantalla en videollamada o jugar cuando estén juntos.</p>
          {ROLES.map((r) => <label key={r} className="flex items-center gap-3 font-bold"><Retrato rol={r} /><span className="flex-1">{TITULO[r]}<input className={`${CAMPO} mt-1 font-normal`} maxLength={20} value={nombres[r]} onChange={(e) => setNombres({ ...nombres, [r]: e.target.value })} /></span></label>)}
          <Boton type="submit" className="w-full" disabled={!nombres.princesa.trim() || !nombres.principe.trim()}>Comenzar la aventura</Boton>{volver}</form>}
        {error && <p role="alert" className="mt-3 font-bold text-vino">{error}</p>}
      </div>
    </main>
  )
}

const Configurar = ({ volver }) => (
  <div className="space-y-3">
    <Titulo>Falta conectar los reinos</Titulo>
    <p className="text-lg leading-snug">Las salas necesitan una base de datos gratuita de Supabase. Se configura una sola vez:</p>
    <ol className="list-decimal space-y-2 pl-6 leading-snug marker:font-bold">
      <li>Crea un proyecto en <b>supabase.com</b>.</li>
      <li>En <b>SQL Editor</b>, pega el contenido de <code>supabase/esquema.sql</code> y pulsa <b>Run</b>.</li>
      <li>Copia la URL del proyecto y la llave pública (<i>publishable</i> o <i>anon</i>). Nunca uses la llave secreta.</li>
      <li>En Vercel, abre <b>Settings → Environment Variables</b> y agrega <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_KEY</code>.</li>
      <li>Vuelve a desplegar con <b>Redeploy</b>.</li>
    </ol>
    <p>La guía completa está en el archivo README del proyecto.</p>
    {volver}
  </div>
)

export default function App() {
  const juego = useJuego()
  const [silencio, setSilencio] = useState(() => leer('dosreinos:mudo', false))
  useEffect(() => { mudo = silencio; guardar('dosreinos:mudo', silencio) }, [silencio])
  useEffect(() => { window.addEventListener('pointerdown', despertarAudio); return () => window.removeEventListener('pointerdown', despertarAudio) }, [])
  // Por defecto se respeta el ajuste del sistema; en Ajustes se puede cambiar solo para el juego.
  const [animar, setAnimar] = useState(() => leer('dosreinos:animar', !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches))
  useLayoutEffect(() => { document.documentElement.classList.toggle('calma', !animar) }, [animar])
  const cambiarAnimar = (v) => { setAnimar(v); guardar('dosreinos:animar', v) }
  const { sala, estado } = juego
  return <>
    <Cielo />
    {!sala ? <Inicio juego={juego} /> : !estado || estado.fase === 'sala' ? <Espera juego={juego} /> : <Partida juego={juego} silencio={silencio} setSilencio={setSilencio} animar={animar} setAnimar={cambiarAnimar} />}
  </>
}
