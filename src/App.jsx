// Dos Reinos, Un Destino
// Pantallas del juego. El resto vive en: contenido, reglas, sonido, sala, piezas, mundo3d, juegos y feria/
import { ArrowLeft, BookHeart, Castle, Copy, Dices, Download, Flower2, Gift, Heart, ImageDown, LocateFixed, Mail, Map as MapIcon, MessageCircleHeart, PenLine, Plus, Settings, Share2, Sparkles, Sunrise, Trash2, Users, Volume2, VolumeX, Wifi, WifiOff } from 'lucide-react'
import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { frase, IDEAS_FAVOR, modoDe, NIVELES, PIEDRAS, PREMIO_CARTA, PREMIO_PORTAL, RESCATE, RONDAS, TABLERO } from './contenido.js'
import { Practicar } from './feria/Feria.jsx'
import { Juego } from './juegos.jsx'
import { Mundo3D, TIEMPO } from './mundo3d.jsx'
import { Bienes, Billete, Boton, calmado, CAMPO, Casitas, Cielo, Dado, Destellos, Escribir, Escritura, ESTILOS, Icono, Jugador, ORDEN, Resultado, Retrato, Tablero, Titulo, Ventana } from './piezas.jsx'
import { CLASES, costoMejora, invertido, jugar, MAX_REGALOS, nuevaPartida, otro, PARA_DOS, REGALOS, renta, resumen, riqueza, ROLES, ronda, textoCarta, TITULO, valesDe } from './reglas.js'
import { bd, conexion, K_LOCAL, K_SALA, K_VISTAS, rpc, useJuego } from './sala.js'
import { callar, despertarAudio, guardar, leer, sonar } from './sonido.js'

const ACCION = {
  conoces: 'juega Espejo de los Dos', dibujo: 'juega Pincel Encantado', latidos: 'juega Dos Latidos', sorpresa: 'está en la feria', regalo: 'encontró un regalo escondido',
  comprar: 'decide si toma este dominio', mejorar: 'decide si construye', renta: 'elige cómo pagar', 'favor-pedir': 'piensa un Favor Real', 'favor-aceptar': 'decide si concede el favor',
  carta: 'tiene una carta abierta', torre: 'busca salir de la niebla', hechizo: 'enfrenta el hechizo', portal: 'mira a través del portal', jardin: 'descansa en el jardín',
}

export function Evento({ lado, estado, puedo, ocupado, enviar, alCerrar }) {
  const p = estado.pendiente
  const yo = estado.jugadores[p.actor]
  const pareja = estado.jugadores[otro(p.actor)]
  const c = TABLERO[p.casilla ?? (p.tipo.startsWith('favor') ? 0 : yo.pos)]
  const I = p.tipo === 'regalo' ? Gift : c.icono
  const nombreCarta = p.tipo === 'regalo' ? 'Un regalo secreto' : p.tipo.startsWith('favor') ? 'Favor Real' : c.nombre
  const hacer = (tipo, extra) => enviar({ tipo, por: p.actor, pid: p.id, ...extra })
  const B = (texto, tipo, estilo = 'oro', off = false) => <Boton key={texto} estilo={estilo} disabled={off || ocupado} onClick={() => hacer(tipo)} className="w-full">{texto}</Boton>
  const nivel = estado.planes[p.casilla]?.nivel ?? 0
  // Solo estas cartas traen `casilla`: un regalo escondido en un dominio no la tiene.
  const conEscritura = ['comprar', 'mejorar', 'renta'].includes(p.tipo)
  const vales = conEscritura && valesDe(estado, p.casilla)
  let cuerpo, acciones

  if (p.tipo === 'comprar') {
    cuerpo = <><Escritura estado={estado} i={p.casilla} /><p className="mt-3 text-center">Con esta escritura guardas el vale:<span className="block font-cuento text-xl italic leading-tight text-balance">{vales[0]}</span></p></>
    acciones = [B(yo.polvo < c.precio ? `Cuesta ${c.precio} ✨ y no te alcanza` : `Comprar por ${c.precio} ✨`, 'SI', 'oro', yo.polvo < c.precio), B('Seguir de largo', 'NO', 'claro')]
  } else if (p.tipo === 'mejorar') {
    const costo = costoMejora(p.casilla)
    cuerpo = <><Escritura estado={estado} i={p.casilla} /><p className="mt-3 text-center">Siguiente: <b>{NIVELES[nivel + 1]}</b> <Casitas nivel={nivel + 1} className="h-6 align-middle" /><span className="block font-cuento text-xl italic leading-tight text-balance">{vales[nivel + 1]}</span></p></>
    acciones = [B(yo.polvo < costo ? `Cuesta ${costo} ✨ y no te alcanza` : `Construir por ${costo} ✨`, 'SI', 'oro', yo.polvo < costo), B('Ahora no', 'NO', 'claro')]
  } else if (p.tipo === 'renta') {
    const m = renta(p.casilla, nivel)
    cuerpo = <><Escritura estado={estado} i={p.casilla} /><p className="mt-3">Estás en tierras de {pareja.nombre}. Paga {m} ✨ o concede un Favor Real, que enciende una piedra del puente.</p></>
    acciones = [B('Pagar con un Favor Real', 'FAVOR'), B(yo.polvo < m ? `Pagar lo que tengo: ${yo.polvo} ✨` : `Pagar ${m} ✨`, 'PAGAR', 'claro')]
  } else if (p.tipo === 'favor-pedir') {
    cuerpo = <p>{pareja.nombre} quiere pagarte con un favor. Pide algo lindo y posible; podrá aceptarlo o elegir pagar.</p>
    acciones = [<Escribir key="f" etiqueta="Tu Favor Real" ideas={IDEAS_FAVOR[modoDe(estado)]} ejemplo="Escribe tu favor o elige una idea" boton="Pedir este favor" ocupado={ocupado} alEnviar={(texto) => hacer('TEXTO', { texto })} />]
  } else if (p.tipo === 'favor-aceptar') {
    cuerpo = <><p>{pareja.nombre} te pide:</p><p className="mt-2 font-cuento text-2xl italic leading-snug">{p.texto}</p></>
    acciones = [B('Concedido', 'SI'), B('Prefiero otra opción', 'NO', 'claro')]
  } else if (p.tipo === 'carta') {
    cuerpo = <p className="font-cuento text-2xl leading-snug text-balance">{textoCarta(estado, p.carta)}</p>
    acciones = [B(p.mazo === 'buho' ? `¡Cumplido! +${PREMIO_CARTA} ✨` : `Ya respondí. +${PREMIO_CARTA} ✨`, 'SI'), <div key="x" className="flex gap-2">{!p.cambiada && B('Cambiar carta', 'CAMBIAR', 'claro')}{B('Saltar', 'NO', 'claro')}</div>]
  } else if (p.tipo === 'torre') {
    cuerpo = <><p>La niebla te rodea. Sal gratis con esta misión para {pareja.nombre}:</p><p className="mt-2 font-cuento text-2xl italic leading-snug text-balance">{textoCarta(estado, p.carta ?? 'torre:0')}</p></>
    acciones = [B('Misión cumplida', 'SI'), <div key="t" className="flex gap-2">{!p.cambiada && p.carta && B('Otra misión', 'CAMBIAR', 'claro')}{B(`Pagar ${RESCATE} ✨`, 'PAGAR', 'claro', yo.polvo < RESCATE)}</div>, B('Perder un turno', 'NO', 'claro')]
  } else if (p.tipo === 'hechizo') {
    cuerpo = <p>Rompe el hechizo regalando un deseo a {pareja.nombre}, o pierde tu próximo turno.</p>
    acciones = [<Escribir key="h" etiqueta="Mi deseo para ti" ejemplo="Te regalo…" boton="Regalar deseo" ocupado={ocupado} alEnviar={(texto) => hacer('TEXTO', { texto })} />, B('Perder un turno', 'NO', 'claro')]
  } else if (p.tipo === 'portal') {
    cuerpo = <p>El portal muestra un lugar lejano. ¿A dónde irían juntos? Al anotarlo recibes {PREMIO_PORTAL} ✨.</p>
    acciones = [<Escribir key="l" etiqueta="Nuestro destino" ejemplo="Una ciudad, una playa, un café…" boton="Guardar en el mapa" ocupado={ocupado} alEnviar={(texto) => hacer('TEXTO', { texto })} />, B('Seguir camino', 'NO', 'claro')]
  } else if (p.tipo === 'regalo') {
    cuerpo = <div className="text-center"><p>{pareja.nombre} escondió esto para {yo.nombre}:</p>{p.clase === 'flor' ? <Flower2 className="mx-auto mt-3 size-20 text-[#c22f3d]" strokeWidth={1.4} role="img" aria-label="Una flor" /> : <p className="mt-3 rounded-xl bg-white/70 p-4 font-cuento text-2xl italic leading-snug wrap-anywhere">{p.texto}</p>}</div>
    acciones = [B(`${p.clase === 'flor' ? 'Guardar la flor' : 'Guardar la nota'}. +${REGALOS[p.clase].premio} ✨`, 'SI')]
  } else {
    cuerpo = <><p>Aquí nadie paga ni pierde nada. Tómense un momento:</p><p className="mt-2 font-cuento text-2xl italic leading-snug">{textoCarta(estado, p.carta ?? 'jardin:0')}</p></>
    acciones = [B('Seguir la aventura', 'SI')]
  }

  return (
    <Ventana carta lado={lado} titulo={nombreCarta} alCerrar={alCerrar} cerrar="Ver el tablero">
      {conEscritura ? <p className="mb-2 pr-10 text-base">Turno de {yo.nombre}</p> : <div className="mb-3 flex items-center gap-3 pr-10">
        {!lado && p.tipo === 'carta' ? <img src={`/figuras/${p.mazo}.webp`} alt="" className="h-20 shrink-0" /> : <span className="grid size-14 shrink-0 place-items-center rounded-full bg-vino text-[#f3d77f] shadow-md ring-2 ring-oro ring-offset-2 ring-offset-pergamino"><I size={27} strokeWidth={1.7} aria-hidden="true" /></span>}
        <div><Titulo>{nombreCarta}</Titulo><p className="text-base">Turno de {yo.nombre}</p></div>
      </div>}
      <div className="text-lg leading-snug">{cuerpo}</div>
      {puedo ? <div className={conEscritura ? 'acciones' : 'mt-5 space-y-2.5'}>{acciones}</div>
        : <p className="mt-5 rounded-lg bg-[#d4af3730] p-3 text-center" role="status">{yo.nombre} {ACCION[p.tipo]}…</p>}
    </Ventana>
  )
}

// Se abre desde el detalle de cualquier casilla, para no sumar otro botón a la barra.
function EsconderRegalo({ estado, i, rol, enviar, ocupado }) {
  const [abierto, setAbierto] = useState(false)
  const [nota, setNota] = useState('')
  const pareja = estado.jugadores[otro(rol)].nombre, polvo = estado.jugadores[rol].polvo
  const mios = (estado.regalos ?? []).filter((g) => g.de === rol), aqui = mios.find((g) => g.casilla === i)
  if (estado.fase !== 'juego') return null
  const caja = 'mt-4 border-t border-[#a88422]/40 pt-3'
  if (aqui) return <p className={`${caja} flex items-center gap-2 text-lg leading-snug`}><Gift className="shrink-0 text-vino" aria-hidden="true" />Aquí escondiste {aqui.clase === 'flor' ? 'una flor' : 'una nota'} para {pareja}.</p>
  if (mios.length >= MAX_REGALOS) return <p className={`${caja} leading-snug`}>Ya tienes {MAX_REGALOS} regalos escondidos. Cuando {pareja} encuentre uno, podrás esconder otro.</p>
  if (!abierto) return <div className={caja}><Boton estilo="claro" icono={Gift} className="w-full" onClick={() => setAbierto(true)}>Esconder un regalo aquí</Boton></div>
  const dar = (clase) => enviar({ tipo: 'REGALO', por: rol, casilla: i, clase, texto: nota })
  return <div className={caja}>
    <p className="leading-snug">{pareja} lo descubrirá al caer en esta casilla. El lugar es secreto.</p>
    <Boton className="mt-3 w-full" icono={Flower2} disabled={ocupado || polvo < REGALOS.flor.costo} onClick={() => dar('flor')}>Una flor por {REGALOS.flor.costo} ✨</Boton>
    <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); dar('nota') }}>
      <label className="block font-bold">O una nota secreta<textarea rows={2} maxLength={160} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Algo que quieras decirle…" className={`${CAMPO} mt-1 resize-none font-normal`} /></label>
      <Boton type="submit" estilo="vino" className="w-full" disabled={!nota.trim() || ocupado || polvo < REGALOS.nota.costo}>Esconder nota por {REGALOS.nota.costo} ✨</Boton>
    </form>
  </div>
}

function DetalleCasilla({ lado, estado, i, rol, enviar, ocupado, alCerrar }) {
  const c = TABLERO[i]
  const p = estado.planes[i]
  const costo = c.precio && costoMejora(i)
  const mio = p && p.de === rol && estado.turno === rol && !estado.pendiente && estado.fase === 'juego'
  return (
    <Ventana lado={lado} titulo={c.nombre} alCerrar={alCerrar}>
      {!c.precio ? <><Titulo className="pr-10">{c.nombre}</Titulo><p className="mt-2 text-lg">{c.texto}</p></> : <>
        <div className="pt-7"><Escritura estado={estado} i={i} /></div>
        <h3 className="mt-4 font-cuento text-xl">Vales de este dominio</h3>
        <ol className="mt-1 space-y-1">{valesDe(estado, i).map((v, n) => <li key={n} className={`rounded-lg px-2.5 py-1.5 leading-snug ${p?.nivel === n ? 'bg-[#d4af3745]' : ''}`}><b>{NIVELES[n]}:</b> {v}</li>)}</ol>
        {mio && p.nivel < 3 && <Boton className="mt-4 w-full" icono={Castle} disabled={ocupado || estado.mejoro || estado.jugadores[rol].polvo < costo}
          onClick={async () => { if (await enviar({ tipo: 'CONSTRUIR', por: rol, casilla: i, turno: estado.turnos })) alCerrar() }}>
          {estado.mejoro ? 'Ya construiste en este turno' : estado.jugadores[rol].polvo < costo ? `Mejorar cuesta ${costo} ✨` : `Construir por ${costo} ✨`}</Boton>}
      </>}
      {c.tipo === 'sorpresa' && <Practicar rol={rol} n={(r) => estado.jugadores[r].nombre} />}
      <EsconderRegalo estado={estado} i={i} rol={rol} enviar={enviar} ocupado={ocupado} />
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
          <ul className="mt-1 divide-y divide-[#a88422]/30">{vales(r).map(([i, p]) => <li key={i} className="py-2 leading-snug"><b>{TABLERO[i].nombre}</b><br />{valesDe(estado, +i)[p.nivel]}</li>)}</ul></section>
      ))}
      {Object.keys(CLASES).map((clase) => { const l = estado.promesas.filter((p) => p.clase === clase); return l.length > 0 && (
        <section key={clase} className="mt-5"><h3 className="font-cuento text-xl">{CLASES[clase]}</h3>
          <ul className="mt-1 divide-y divide-[#a88422]/30">{l.map((p) => (
            <li key={p.id}><label className="flex min-h-11 cursor-pointer items-center gap-3 py-2 leading-snug"><input type="checkbox" hidden={clase === 'nota'} checked={p.cumplida} onChange={() => enviar({ tipo: 'PROMESA', por: rol, id: p.id })} className="size-5 shrink-0 accent-vino" />
              <span className={`min-w-0 wrap-anywhere ${p.cumplida ? 'line-through opacity-65' : ''}`}>{p.texto}{p.da !== 'ambos' && <span className="block text-base text-[#6a5647]">De {n(p.da)} para {n(p.recibe)}</span>}</span></label></li>
          ))}</ul></section>) })}
      {estado.diario.length > 0 && <details className="mt-5"><summary className="cursor-pointer py-2 font-cuento text-xl">Crónica de la partida</summary><ul className="space-y-1.5 leading-snug">{estado.diario.map((d) => <li key={d.id} className="wrap-anywhere">{d.texto}</li>)}</ul></details>}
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

function Ajustes({ juego, silencio, setSilencio, animar, setAnimar, plano, setPlano, falla, verAyuda, alCerrar }) {
  const { sala, salir, setError } = juego
  const [aviso, setAviso] = useState('')
  return (
    <Ventana titulo="Ajustes" alCerrar={alCerrar}>
      <Titulo className="pr-10">Ajustes</Titulo>
      <div className="mt-4 space-y-3">
        <Boton estilo="claro" className="w-full" icono={Sunrise} onClick={verAyuda}>Cómo se juega</Boton>
        <Boton estilo="claro" className="w-full" icono={silencio ? VolumeX : Volume2} onClick={() => setSilencio(!silencio)}>{silencio ? 'Activar sonido' : 'Silenciar'}</Boton>
        <Boton estilo="claro" className="w-full" icono={Sparkles} onClick={() => setAnimar(!animar)}>{animar ? 'Quitar animaciones' : 'Activar animaciones'}</Boton>
        <Boton estilo="claro" className="w-full" icono={MapIcon} onClick={() => { setPlano(!plano); alCerrar() }}>{plano ? 'Usar tablero 3D' : 'Usar tablero plano'}</Boton>
        {falla && <p className="text-base">Este dispositivo no pudo abrir el tablero 3D, así que usamos el plano.</p>}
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
  const [quietos, setQuietos] = useState(false)
  const vista = useRef(t?.id)
  useEffect(() => {
    if (!t || t.id === vista.current) { vista.current = t?.id; setPos(metas); setHecha(t?.id); return }
    vista.current = t.id
    const pasos = t.dados[0] + t.dados[1]
    const relojes = []
    const lento = calmado() ? 0 : 1
    setPos({ ...metas, [t.por]: t.desde })
    setVueltas((v) => v + 1)
    setQuietos(false)
    sonar('dados')
    relojes.push(setTimeout(() => setQuietos(true), lento * (TIEMPO.dados - 150)))
    const inicio = TIEMPO.dados + TIEMPO.leer
    for (let k = 1; k <= pasos; k++) relojes.push(setTimeout(() => { setPos((p) => ({ ...p, [t.por]: (t.desde + k) % TABLERO.length })); sonar('paso') }, lento * (inicio + (k - 1) * TIEMPO.paso)))
    relojes.push(setTimeout(() => setHecha(t.id), lento ? (inicio + pasos * TIEMPO.paso + TIEMPO.llegar) : 1200))
    return () => relojes.forEach(clearTimeout)
  }, [t?.id])
  const moviendo = Boolean(t) && t.id !== hecha
  return { pos, vueltas, moviendo, quietos: moviendo && quietos }
}

const CORTINA = [[-8, 62, 95, -1], [38, 70, 100, 1], [-15, 20, 90, -1], [45, 25, 95, 1], [10, 45, 105, -1], [20, 5, 90, 1], [-20, 85, 100, -1], [50, 90, 95, 1], [5, -12, 90, -1], [48, -10, 90, 1]]
function Cortina({ cerrada, children }) {
  return (
    <div className={`cortina ${cerrada ? 'cerrada' : ''}`} aria-hidden={!children}>
      <i />{CORTINA.map(([x, y, w, s], k) => <img key={k} src={`/figuras/nube${1 + (k % 3)}.webp`} alt="" style={{ left: `${x}%`, top: `${y}%`, width: `max(${w}vw, ${w * 0.9}vh)`, '--x': `${s * 110}vw` }} />)}
      {cerrada && children}
    </div>
  )
}

function Chat({ estado, rol, enviar, ocupado, alCerrar }) {
  const [t, setT] = useState('')
  const fin = useRef(null)
  const lista = estado.chat ?? []
  useEffect(() => { fin.current?.scrollIntoView({ block: 'end' }) }, [lista.length])
  return (
    <Ventana titulo="Chat del Reino" alCerrar={alCerrar}>
      <Titulo className="pr-10">Chat del Reino</Titulo>
      <div className="mt-3 h-[min(46dvh,380px)] overflow-y-auto rounded-lg bg-black/5 p-3">
        {!lista.length && <p className="text-center">Todavía no hay mensajes. Escribe el primero.</p>}
        <ul className="space-y-2">{lista.map((m) => <li key={m.id} className={`flex ${m.de === rol ? 'justify-end' : ''}`}><span className={`max-w-[82%] rounded-2xl px-3.5 py-2 leading-snug wrap-anywhere ${m.de === rol ? 'bg-vino text-pergamino' : 'border border-[#a88422]/50 bg-white/75'}`}><span className="sr-only">{estado.jugadores[m.de].nombre}: </span>{m.texto}</span></li>)}</ul>
        <span ref={fin} />
      </div>
      <form className="mt-3 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (t.trim() && await enviar({ tipo: 'CHAT', por: rol, texto: t })) setT('') }}>
        <input aria-label="Mensaje" className={CAMPO} maxLength={160} value={t} onChange={(e) => setT(e.target.value)} placeholder="Escribe un mensaje" />
        <Boton type="submit" disabled={!t.trim() || ocupado}>Enviar</Boton>
      </form>
    </Ventana>
  )
}

const Madera = ({ icono: I, children, aviso, principal, className = '', ...p }) => (
  <button type="button" {...p} className={`madera ${principal ? 'principal' : ''} relative flex min-h-13 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[.95rem] font-bold leading-none transition sm:flex-row sm:gap-2.5 sm:px-5 sm:text-lg ${className}`}>
    <I size={23} className="shrink-0" aria-hidden="true" /><span className="whitespace-nowrap">{children}</span>
    {aviso > 0 && <span className="absolute -right-1 -top-2 grid min-w-6 place-items-center rounded-full bg-[#f3d77f] px-1 py-0.5 text-sm font-bold text-tinta">{aviso}</span>}
  </button>
)

function Partida({ juego, silencio, setSilencio, animar, setAnimar }) {
  const { sala, estado, enviar, enviando, parejaEnLinea, conectado, error } = juego
  const enLinea = sala.modo === 'linea'
  const { pos, vueltas, moviendo, quietos } = useTirada(estado)
  const [ventana, setVentana] = useState(null) // 'libro' | 'cartas' | 'chat' | 'ajustes' | número de casilla
  const [oculta, setOculta] = useState(null)
  const [fiesta, setFiesta] = useState(false)
  const [luz, setLuz] = useState(null)
  const [billetes, setBilletes] = useState([])
  const [sello, setSello] = useState(null)
  const [bienvenida, setBienvenida] = useState(() => !leer('dosreinos:bienvenida', false))
  const [plano, setPlano] = useState(() => leer('dosreinos:plano', false))
  const [falla, setFalla] = useState(false)
  const [listo, setListo] = useState(false)
  const [escena, setEscena] = useState(null)
  const [cortina, setCortina] = useState(true)
  const [leidos, setLeidos] = useState(() => leer('dosreinos:leido', null))
  const motor = useRef(null)
  const es3D = !plano && !falla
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
    const viejas = new Set((a.cuentas ?? []).map((m) => m.id)), nuevas = (estado.cuentas ?? []).filter((m) => !viejas.has(m.id))
    if (nuevas.length && !estado.pendiente?.fin) setBilletes(nuevas.slice(-4)) // los juegos ya muestran su premio
    const obra = Object.keys(estado.planes).find((i) => estado.planes[i].nivel !== a.planes[i]?.nivel)
    if (obra) setSello({ i: +obra, id: `${obra}-${estado.planes[obra].nivel}` })
    if (estado.piedras > a.piedras) setLuz(frase('piedra', estado.piedras))
    if (estado.puente && !a.puente) { setFiesta(true); sonar('magia') }
    else if (estado.fase === 'final' && a.fase !== 'final') sonar('magia')
    else if (estado.piedras > a.piedras) sonar('piedra')
    else if (estado.pendiente && estado.pendiente.id !== a.pendiente?.id) sonar('carta')
    else if (enLinea && estado.turno === rol && a.turno !== rol) sonar('turno')
    else if ((estado.chat?.length ?? 0) && estado.chat.at(-1).id !== a.chat?.at(-1)?.id && estado.chat.at(-1).de !== rol) sonar('moneda')
    else if (ROLES.some((r) => estado.jugadores[r].polvo !== a.jugadores[r].polvo)) sonar('moneda')
  }, [estado, moviendo])

  useEffect(() => { if (!billetes.length) return; const t = setTimeout(() => setBilletes([]), 4800); return () => clearTimeout(t) }, [billetes])
  useEffect(() => { if (!sello) return; const t = setTimeout(() => setSello(null), 3200); return () => clearTimeout(t) }, [sello])
  useEffect(() => { if (!luz) return; const t = setTimeout(() => setLuz(null), 6500); return () => clearTimeout(t) }, [luz])

  // Chat: los mensajes se dan por leídos mientras la ventana está abierta.
  const chat = estado.chat ?? []
  useEffect(() => { if (ventana === 'chat' && chat.length) { setLeidos(chat.at(-1).id); guardar('dosreinos:leido', chat.at(-1).id) } }, [ventana, chat.length, chat.at(-1)?.id])
  const sinLeer = chat.slice(chat.findIndex((m) => m.id === leidos) + 1).filter((m) => m.de !== rol).length

  // Cada casilla abre su mundo: las nubes cubren la vista, cambia la escena y se vuelven a abrir.
  const quiereCarta = Boolean(P) && !moviendo && !fiesta && !bienvenida && oculta !== P.id && ventana == null && estado.fase === 'juego'
  const destino = typeof ventana === 'number' ? ventana : quiereCarta ? P.casilla ?? estado.jugadores[P.actor].pos : null
  useEffect(() => {
    if (!es3D) { setEscena(destino); setCortina(false); return }
    if (!listo) { setCortina(true); return }
    if (destino === escena) { setCortina(false); return }
    setCortina(true); sonar('viento')
    const t = setTimeout(() => setEscena(destino), calmado() ? 0 : 750)
    return () => clearTimeout(t)
  }, [es3D, listo, destino, escena])
  useEffect(() => { if (listo) motor.current?.empezar() }, [listo])
  useEffect(() => { if (!es3D) setListo(false) }, [es3D])

  // Mientras la ficha avanza, el marcador conserva los puntos de antes: suman al llegar, no al tirar.
  const visto = moviendo ? antes.current : estado

  if (estado.fase === 'final' && !moviendo && !fiesta) return <Final juego={juego} />

  const tirar = () => { despertarAudio(); enviar({ tipo: 'TIRAR', por: rol, turno: estado.turnos }) }
  const cambiarPlano = (v) => { setPlano(v); guardar('dosreinos:plano', v); setFalla(false) }
  const enMundo = es3D && escena != null
  const llego = destino === escena
  const mensaje = moviendo ? !quietos ? `${n(estado.tirada.por)} lanza los dados…` : `${n(estado.tirada.por)} avanza ${estado.tirada.dados[0] + estado.tirada.dados[1]} casillas…`
    : P ? `${n(P.actor)} ${ACCION[P.tipo]}` : miTurno && enLinea ? 'Es tu turno' : `Turno de ${n(estado.turno)}`

  const verso = moviendo ? null : luz ?? (enLinea && !P && !miTurno ? estado.turnos % 3 === 2 && (estado.regalos ?? []).every((g) => g.de !== rol) ? 'Mientras esperas, toca una casilla y esconde un regalo.' : frase('turno', estado.turnos) : null)

  return (
    <div className="min-h-dvh">
      {es3D ? <Mundo3D motorRef={motor} estado={estado} pos={pos} moviendo={moviendo} mundo={escena} rolMundo={P?.actor ?? estado.turno} calma={!animar} alListo={() => setListo(true)} alFallar={() => { setFalla(true); setListo(false) }} alTocar={(i) => setVentana((v) => v ?? i)} />
        : <div className="grid min-h-dvh place-items-center px-2 pb-28 pt-44 lg:pb-24 lg:pt-4 bajo:p-2"><div className="w-full max-w-[min(100%,calc(100dvh-120px))] bajo:max-w-[calc(100dvh-16px)]"><Tablero estado={estado} pos={pos} vueltas={vueltas} tirando={moviendo && estado.tirada?.id} alTocar={setVentana} /></div></div>}

      {!enMundo && <>
        <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-2 p-2.5 [text-shadow:0_1px_6px_#0b1022] sm:p-4 lg:left-auto lg:w-84 bajo:left-auto bajo:w-52 bajo:gap-1.5 bajo:p-2 bajo:pr-[max(8px,env(safe-area-inset-right))]">
          <div className="flex items-center">
            <h1 className="min-w-0 flex-1 truncate font-cuento text-[1.35rem] leading-tight text-[#f7dc8c] lg:text-[1.4rem] bajo:text-base">Dos Reinos, Un Destino</h1>
            {enLinea && <span className="grid size-9 place-items-center" title={conectado ? 'Conectado' : 'Reconectando'}>{conectado ? <Wifi size={20} aria-label="Conectado" /> : <WifiOff size={20} className="text-rosa" aria-label="Reconectando" />}</span>}
            <Icono icono={Settings} etiqueta="Ajustes y sonido" className="pointer-events-auto" onClick={() => setVentana('ajustes')} />
          </div>
          <div className="flex gap-2 lg:flex-col bajo:flex-col bajo:gap-1.5">{ROLES.map((r) => <Jugador key={r} estado={visto} rol={r} alAbrir={() => setVentana(`bienes-${r}`)} activo={visto.turno === r} yo={enLinea && r === rol} enLinea={enLinea ? (r === rol ? conectado : parejaEnLinea) : null} />)}</div>
          <p className="mx-auto rounded-full bg-noche/65 px-4 py-1 text-center font-cuento text-lg leading-tight text-[#ffeeb8] lg:mr-0 bajo:mr-0 bajo:rounded-xl bajo:px-2.5 bajo:text-sm">Ronda {ronda(visto)} de {RONDAS}, {Math.min(visto.piedras, PIEDRAS)} de {PIEDRAS} piedras de luz</p>
        </header>

        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-2 pb-[max(8px,env(safe-area-inset-bottom))] bajo:gap-1 bajo:pl-28 bajo:pr-54">
          {error && <p role="alert" className="rounded-xl bg-vino px-4 py-2 text-lg">{error}</p>}
          {quietos && <Resultado dados={estado.tirada.dados} />}
          {verso && <p key={verso} className="verso rounded-2xl bg-noche/75 px-4 py-1.5 text-center font-cuento text-lg italic leading-tight text-[#ffe9b8] text-balance">{verso}</p>}
          <div className="flex items-center gap-2">
            <p role="status" className="rounded-full bg-noche/75 px-5 py-1.5 text-center font-cuento text-xl leading-tight bajo:px-3.5 bajo:text-base">{mensaje}</p>
            {es3D && <Icono icono={LocateFixed} etiqueta="Centrar el tablero" className="pointer-events-auto bg-noche/75" onClick={() => motor.current?.centrar()} />}
          </div>
          <nav aria-label="Acciones" className="barra lateral pointer-events-auto flex w-full max-w-3xl gap-1.5 rounded-2xl p-1.5 sm:w-auto sm:gap-2.5 sm:p-2.5">
            {P && !moviendo ? <Madera principal icono={Mail} onClick={() => setOculta(null)}>{PARA_DOS.includes(P.tipo) ? 'Abrir juego' : puedo ? 'Abrir carta' : 'Ver carta'}</Madera>
              : <Madera principal={miTurno && !moviendo} icono={Dices} disabled={!miTurno || moviendo || enviando || (es3D && (!listo || cortina))} onClick={tirar}>Tirar dados</Madera>}
            <Madera icono={BookHeart} aviso={estado.promesas.length} onClick={() => setVentana('libro')} aria-label="Libro de Promesas">Promesas</Madera>
            <Madera icono={PenLine} onClick={() => setVentana('cartas')} aria-label="Nuestras cartas">Cartas</Madera>
            {enLinea && <Madera icono={MessageCircleHeart} aviso={sinLeer} onClick={() => setVentana('chat')} aria-label="Chat del Reino">Chat</Madera>}
          </nav>
        </div>
      </>}

      {es3D && listo && !enMundo && !moviendo && <nav aria-label="Casillas del tablero" className="casillas">{TABLERO.map((c, i) => <button key={i} type="button" onClick={() => setVentana(i)}>{c.nombre}</button>)}</nav>}
      {es3D && <Cortina cerrada={cortina}>{!listo && <p role="status" className="absolute inset-0 grid place-content-center gap-2 p-6 text-center font-cuento text-3xl text-[#4a2d4f]">Cruzando las nubes…<span className="text-xl italic text-balance">{frase('carga', Math.floor(Date.now() / 60000))}</span></p>}</Cortina>}

      {quiereCarta && llego && !(es3D && !listo) && (PARA_DOS.includes(P.tipo) ? <Juego key={P.id} lado={es3D} juego={juego} rol={rol} alCerrar={() => setOculta(P.id)} /> : <Evento key={P.id} lado={es3D} estado={estado} puedo={puedo} ocupado={enviando} enviar={enviar} alCerrar={() => setOculta(P.id)} />)}
      {typeof ventana === 'number' && llego && <DetalleCasilla lado={es3D} estado={estado} i={ventana} rol={rol} enviar={enviar} ocupado={enviando || moviendo} alCerrar={() => setVentana(null)} />}
      {billetes.length > 0 && !moviendo && <ul className="billetes" role="status">{billetes.map((m) => <Billete key={m.id} m={m} nombre={n(m.r)} />)}</ul>}
      {sello && estado.planes[sello.i] && !moviendo && <div className="sellada" key={sello.id} role="status"><Escritura estado={estado} i={sello.i} /><span className="cera">{estado.planes[sello.i].nivel ? 'Construido' : 'Vendido'}</span></div>}
      {ROLES.map((r) => ventana === `bienes-${r}` && <Bienes key={r} estado={estado} rol={r} propio={r === rol} alCerrar={() => setVentana(null)} />)}
      {ventana === 'libro' && <Libro estado={estado} rol={rol} enviar={enviar} alCerrar={() => setVentana(null)} />}
      {ventana === 'cartas' && <NuestrasCartas estado={estado} rol={rol} enviar={enviar} ocupado={enviando} alCerrar={() => setVentana(null)} />}
      {ventana === 'chat' && <Chat estado={estado} rol={rol} enviar={enviar} ocupado={enviando} alCerrar={() => setVentana(null)} />}
      {ventana === 'ajustes' && <Ajustes juego={juego} silencio={silencio} setSilencio={setSilencio} animar={animar} setAnimar={setAnimar} plano={!es3D} setPlano={cambiarPlano} falla={falla} verAyuda={() => { setVentana(null); setBienvenida(true) }} alCerrar={() => setVentana(null)} />}
      {bienvenida && <Bienvenida alCerrar={() => { despertarAudio(); setBienvenida(false); guardar('dosreinos:bienvenida', true) }} />}
      {fiesta && <><Destellos /><Ventana titulo="El Gran Reencuentro" ancho="max-w-2xl" alCerrar={() => setFiesta(false)}>
        <Encuentro piedras={PIEDRAS} className="mt-6" />
        <Titulo className="mt-4 text-center">La niebla se disipa</Titulo>
        <p className="mt-2 text-center text-lg">{n('princesa')} y {n('principe')} encendieron las {PIEDRAS} piedras de luz. No hay distancia que un puente hecho entre dos no pueda cruzar.</p>
        <Boton className="mt-4 w-full" onClick={() => setFiesta(false)}>Seguir la aventura</Boton>
      </Ventana></>}
    </div>
  )
}

// Los dos personajes entre las nubes; cada piedra los acerca y con el puente completo se abrazan.
function Encuentro({ piedras, className = '' }) {
  const n = Math.min(piedras, PIEDRAS)
  if (n >= PIEDRAS) return <img src="/figuras/reencuentro.webp" alt="La princesa y el príncipe se abrazan en el puente al amanecer" className={`w-full rounded-lg ${className}`} />
  return (
    <div className={`encuentro relative aspect-[3/2] w-full overflow-hidden ${className}`} role="img" aria-label="La princesa y el príncipe, cada quien en su reino, separados por las nubes">
      <img src="/figuras/palacio.webp" alt="" className="absolute bottom-[22%] left-0 w-[33%]" /><img src="/figuras/palacio-azul.webp" alt="" className="absolute bottom-[22%] right-0 w-[33%]" />
      {[[-12, 6, 62, 1], [46, 4, 66, 2], [16, 0, 66, 3], [-6, -10, 56, 2], [52, -12, 60, 1]].map(([x, y, w, k], i) => <img key={i} src={`/figuras/nube${k}.webp`} alt="" className="deriva absolute" style={{ left: `${x}%`, bottom: `${y}%`, width: `${w}%`, animationDelay: `${i * -4}s`, zIndex: i > 2 ? 3 : 1 }} />)}
      <img src="/figuras/princesa.webp" alt="" className="absolute bottom-[6%] z-2 h-[62%]" style={{ left: `${17 + n * 1.6}%` }} /><img src="/figuras/principe.webp" alt="" className="absolute bottom-[6%] z-2 h-[62%]" style={{ right: `${17 + n * 1.6}%` }} />
    </div>
  )
}

// Tarjeta vertical 1080×1920. Lo importante queda lejos de los bordes que tapan TikTok e Instagram.
async function crearTarjeta(estado) {
  const W = 1080, H = 1920, c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = W; c.height = H
  const cargar = (n) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = `/figuras/${n}.webp` })
  const nombresImg = ['nube1', 'nube2', 'nube3', 'princesa', 'principe', 'palacio', 'palacio-azul', 'reencuentro']
  const [lista] = await Promise.all([Promise.all(nombresImg.map(cargar)), ...['400 60px "IM Fell DW Pica"', 'italic 400 60px "IM Fell DW Pica"', '700 40px "Alegreya Sans"'].map((f) => document.fonts.load(f))])
  const im = Object.fromEntries(nombresImg.map((n, i) => [n, lista[i]]))
  const { ganador, decreto } = estado.final, n = Math.min(PIEDRAS, estado.piedras)
  const nombre = (r) => estado.jugadores[r].nombre
  const dibujar = (i, x, y, w, op = 1) => { g.globalAlpha = op; g.drawImage(i, x, y, w, w * i.height / i.width); g.globalAlpha = 1 }
  // Escribe centrado, parte en líneas y reduce la letra hasta que quepa. Devuelve la última altura usada.
  const texto = (t, y, { fuente = '"IM Fell DW Pica"', estilo = '', tam = 60, ancho = 860, max = 2, color = '#fff3cf', alto = 1.12, sombra = true, centro = false }) => {
    let lineas
    for (; ; tam -= 2) {
      g.font = `${estilo} ${tam}px ${fuente}`; lineas = ['']
      for (let p of t.split(' ')) {
        while (g.measureText(p).width > ancho && p.length > 1) { let k = p.length; while (k > 1 && g.measureText(p.slice(0, k)).width > ancho) k--; if (lineas.at(-1)) lineas.push(''); lineas[lineas.length - 1] = p.slice(0, k); lineas.push(''); p = p.slice(k) }
        const u = lineas.at(-1), j = u ? `${u} ${p}` : p
        if (g.measureText(j).width <= ancho) lineas[lineas.length - 1] = j; else lineas.push(p)
      }
      if (lineas.length <= max || tam <= 28) break
    }
    if (centro) y -= (lineas.length - 1) * tam * alto / 2
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = sombra ? '#0b1022cc' : 'transparent'; g.shadowBlur = 16
    lineas.forEach((l, k) => g.fillText(l, W / 2, y + k * tam * alto)); g.shadowColor = 'transparent'; g.shadowBlur = 0
    return y + (lineas.length - 1) * tam * alto
  }

  const cielo = g.createLinearGradient(0, 0, 0, H); cielo.addColorStop(0, '#0d1236'); cielo.addColorStop(0.5, '#4a3a70'); cielo.addColorStop(1, '#d99a92'); g.fillStyle = cielo; g.fillRect(0, 0, W, H)
  for (let k = 0; k < 130; k++) { g.fillStyle = k % 4 ? '#ffffffb0' : '#ffe08a'; g.beginPath(); g.arc((k * 617.3) % W, (k * 389.1) % 1250, 1.2 + (k % 3), 0, 7); g.fill() }
  for (const [k, x, y, w] of [[1, -260, 60, 700], [2, 620, -10, 760], [3, -300, 900, 800], [1, 660, 980, 760], [2, -240, 1420, 900], [3, 380, 1520, 1000], [1, -200, 1700, 900], [2, 460, 1730, 900]]) dibujar(im[`nube${k}`], x, y, w, 0.95)
  const velo = g.createLinearGradient(0, 0, 0, H); for (const [k, v] of [[0, '#0d1236cc'], [0.2, '#0d123699'], [0.32, '#0d123600'], [0.6, '#1d153c40'], [0.85, '#1d153ca0'], [1, '#1d153cc0']]) velo.addColorStop(k, v); g.fillStyle = velo; g.fillRect(0, 0, W, H)
  g.strokeStyle = '#e3c15c'; g.lineWidth = 5; g.strokeRect(34, 34, W - 68, H - 68); g.lineWidth = 2; g.strokeRect(50, 50, W - 100, H - 100)

  texto('Dos Reinos, Un Destino', 210, { tam: 58, max: 1, color: '#f7dc8c' })
  texto(ganador ? `La corona es de ${nombre(ganador)}` : 'Los dos comparten la corona', 315, { tam: 88, max: 1, ancho: 900 })

  // Escena: el abrazo si el puente está completo; si no, cada quien en su reino.
  const ex = 100, ey = 395, ew = 880, eh = 586
  g.save(); g.beginPath(); g.roundRect(ex, ey, ew, eh, 34); g.clip()
  if (estado.puente) g.drawImage(im.reencuentro, ex, ey, ew, eh)
  else {
    const f = g.createLinearGradient(0, ey, 0, ey + eh); f.addColorStop(0, '#1a1d4d'); f.addColorStop(1, '#e0a296'); g.fillStyle = f; g.fillRect(ex, ey, ew, eh)
    dibujar(im.palacio, ex + 10, ey + 90, 290); dibujar(im['palacio-azul'], ex + ew - 300, ey + 90, 290); dibujar(im.nube1, ex - 60, ey + 290, 560); dibujar(im.nube3, ex + 380, ey + 330, 580)
    const paso = n * 12; dibujar(im.princesa, ex + 170 + paso, ey + 150, 230); dibujar(im.principe, ex + ew - 400 - paso, ey + 150, 225); dibujar(im.nube2, ex + 120, ey + 430, 640)
  }
  g.restore(); g.strokeStyle = '#e3c15c'; g.lineWidth = 7; g.beginPath(); g.roundRect(ex, ey, ew, eh, 34); g.stroke()

  // Medallón de quien gana (o de los dos si hubo empate)
  const med = ganador ? [ganador] : ROLES
  med.forEach((r, k) => {
    const x = W / 2 + (med.length > 1 ? (k ? 105 : -105) : 0), y = 985, R = 96
    g.fillStyle = '#e3c15c'; g.beginPath(); g.arc(x, y, R + 9, 0, 7); g.fill()
    g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); const f = g.createLinearGradient(0, y - R, 0, y + R); f.addColorStop(0, '#4d62a0'); f.addColorStop(1, '#1b2747'); g.fillStyle = f; g.fillRect(x - R, y - R, 2 * R, 2 * R)
    const i = im[r], w = 330; g.drawImage(i, x - w * (r === 'princesa' ? 0.55 : 0.47), y - R + (r === 'princesa' ? 4 : -44), w, w * i.height / i.width); g.restore()
  })

  // Puente con sus piedras
  const luz = new Set(ORDEN.slice(0, n)), px = (t) => 190 + 700 * t, py = (t) => 1245 - 260 * t * (1 - t)
  for (let k = 0; k < PIEDRAS; k++) {
    const t = (k + 0.5) / PIEDRAS, on = luz.has(k)
    g.save(); g.translate(px(t), py(t)); g.rotate(Math.atan2(-260 * (1 - 2 * t), 700)); g.shadowColor = '#ffcf4d'; g.shadowBlur = on ? 30 : 0; g.fillStyle = on ? '#ffe08a' : '#6f6a8c'; g.strokeStyle = on ? '#fff6d0' : '#3b3658'; g.lineWidth = 3; g.beginPath(); g.roundRect(-32, -19, 64, 38, 10); g.fill(); g.shadowBlur = 0; g.stroke(); g.restore()
  }
  texto(estado.puente ? '¡Puente del Reencuentro completo!' : `Puente del Reencuentro: ${n} de ${PIEDRAS} piedras`, 1300, { fuente: '"Alegreya Sans"', estilo: '700', tam: 44, max: 1 })

  // Decreto Real en pergamino
  const q = g.createLinearGradient(130, 1360, 950, 1640); q.addColorStop(0, '#fdf8ea'); q.addColorStop(1, '#e2d1a4'); g.shadowColor = '#0008'; g.shadowBlur = 26; g.fillStyle = q; g.beginPath(); g.roundRect(130, 1360, 820, 280, 24); g.fill(); g.shadowBlur = 0; g.shadowColor = 'transparent'
  g.strokeStyle = '#a88422'; g.lineWidth = 3; g.beginPath(); g.roundRect(144, 1374, 792, 252, 16); g.stroke()
  texto('Decreto Real', 1418, { tam: 46, max: 1, color: '#6b1d2f', sombra: false })
  texto(decreto || 'Aún por sellar', 1530, { estilo: 'italic', tam: 58, ancho: 720, max: 3, color: '#33241b', sombra: false, centro: true })
  texto(frase('final', estado.turnos + n), 1712, { estilo: 'italic', tam: 46, ancho: 800, max: 2 })
  return new Promise((ok, mal) => c.toBlob((b) => (b ? ok(b) : mal(new Error('sin imagen'))), 'image/png'))
}

function Tarjeta({ estado, alCerrar }) {
  const [foto, setFoto] = useState(null)
  const [aviso, setAviso] = useState('Pintando su tarjeta…')
  useEffect(() => {
    let vivo = true, url
    crearTarjeta(estado).then((b) => { if (!vivo) return; url = URL.createObjectURL(b); setFoto({ url, archivo: new File([b], 'dos-reinos-victoria.png', { type: 'image/png' }) }); setAviso('') })
      .catch(() => vivo && setAviso('No se pudo crear la imagen. Cierra esta ventana e inténtalo otra vez.'))
    return () => { vivo = false; if (url) URL.revokeObjectURL(url) }
  }, [estado.final.decreto])
  const puedeCompartir = foto && navigator.canShare?.({ files: [foto.archivo] })
  return (
    <Ventana titulo="Tarjeta de Victoria" alCerrar={alCerrar} ancho="max-w-sm bajo:max-w-2xl">
      <Titulo className="pr-10">Tarjeta de Victoria</Titulo>
      <div className="mt-3 gap-5 bajo:flex">
        {foto ? <img src={foto.url} alt="Tarjeta con quien ganó, el puente y el Decreto Real" className="mx-auto max-h-[52dvh] rounded-xl shadow-lg bajo:max-h-[68dvh]" /> : <p role="status" className="py-10 text-center text-lg">{aviso}</p>}
        {foto && <div className="mt-4 flex-1 space-y-2.5">
          {!estado.final.decreto && <p className="leading-snug">Cuando se selle el Decreto Real, también aparecerá aquí.</p>}
          <a href={foto.url} download="dos-reinos-victoria.png" className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-5 py-2 text-lg font-bold ${ESTILOS.oro}`}><Download size={19} aria-hidden="true" />Descargar imagen</a>
          {puedeCompartir && <Boton estilo="vino" icono={Share2} className="w-full" onClick={() => navigator.share({ files: [foto.archivo] }).catch(() => {})}>Compartir en historias</Boton>}
        </div>}
      </div>
    </Ventana>
  )
}

// Bienvenida: tres pasos y a jugar.
function Bienvenida({ alCerrar }) {
  const pasos = [
    [<span key="d" className="flex gap-1.5" style={{ '--d': '30px' }}><Dado valor={5} vueltas={0} /><Dado valor={3} vueltas={0} /></span>, 'Tira los dados'],
    [<span key="c" className="flex items-end"><img src="/figuras/torreta.webp" alt="" className="h-14" /><img src="/figuras/buho.webp" alt="" className="-ml-1 h-7" /></span>, 'Compra dominios o responde cartas'],
    [<svg key="p" viewBox="0 0 90 44" className="w-20" aria-hidden="true">{[0, 1, 2, 3, 4].map((k) => { const t = (k + 0.5) / 5; return <rect key={k} x="-7.5" y="-5" width="15" height="10" rx="3" transform={`translate(${6 + 78 * t} ${36 - 88 * t * (1 - t)}) rotate(${Math.atan2(-88 * (1 - 2 * t), 78) * 57.3})`} className="piedra luz" stroke="#b8860b" /> })}</svg>, 'Enciendan juntos el puente'],
  ]
  return (
    <Ventana titulo="Bienvenida" alCerrar={alCerrar} ancho="max-w-md bajo:max-w-2xl">
      <Titulo className="px-9 text-center text-balance">Su aventura empieza aquí</Titulo>
      <ol className="my-5 space-y-2 bajo:my-3 bajo:grid bajo:grid-cols-3 bajo:gap-2 bajo:space-y-0">{pasos.map(([dibujo, t], i) => (
        <li key={t} className="flex items-center gap-4 rounded-xl bg-[#d4af372e] p-3 bajo:flex-col bajo:gap-2 bajo:text-center"><span className="grid h-14 w-24 shrink-0 place-items-center" aria-hidden="true">{dibujo}</span><span className="font-cuento text-xl leading-tight bajo:text-lg">{i + 1}. {t}</span></li>
      ))}</ol>
      <Boton className="w-full" onClick={alCerrar}>¡A jugar!</Boton>
      <p className="mt-3 text-center leading-snug text-balance bajo:mt-2">Toca una casilla para conocerla o para esconderle un regalo a tu pareja.</p>
    </Ventana>
  )
}

function Final({ juego }) {
  const { estado, enviar, enviando, sala, salir, error } = juego
  const [libro, setLibro] = useState(false)
  const [tarjeta, setTarjeta] = useState(false)
  const { ganador, decreto } = estado.final
  const n = (r) => estado.jugadores[r].nombre
  const rol = sala.modo === 'linea' ? sala.rol : ganador ?? 'princesa'
  return (
    <main className="mx-auto max-w-2xl p-3 py-6 sm:p-6">
      <Destellos />
      <div className="pergamino marco rounded-2xl p-5 shadow-2xl sm:p-8">
        <Encuentro piedras={estado.piedras} className="rounded-lg" />
        <h1 className="mt-5 text-center font-cuento text-4xl leading-tight text-balance">{ganador ? `La corona es de ${n(ganador)}` : 'Los dos reinos comparten la corona'}</h1>
        <p className="mt-2 text-center text-lg">{estado.puente ? 'Y juntos completaron el Puente del Reencuentro.' : `Encendieron ${estado.piedras} de ${PIEDRAS} piedras. El puente los espera en la próxima aventura.`}</p>
        <dl className="mt-5 grid grid-cols-2 gap-3">{ROLES.map((r) => (
          <div key={r} className="flex flex-col items-center rounded-xl bg-[#d4af3726] p-3 text-center"><Retrato rol={r} className="size-16" /><dt className="mt-1 max-w-full truncate font-cuento text-xl">{n(r)}</dt>
            <dd className="text-xl font-bold tabular-nums">{riqueza(estado, r).toLocaleString('es')} ✨</dd><dd className="text-base leading-tight">{estado.jugadores[r].polvo.toLocaleString('es')} en polvo + {invertido(estado, r).toLocaleString('es')} en dominios</dd></div>
        ))}</dl>
        {decreto ? <p className="mt-5 text-center text-lg">Decreto Real:<br /><span className="font-cuento text-2xl italic wrap-anywhere">{decreto}</span></p>
          : !ganador || rol === ganador ? <Escribir etiqueta={ganador ? `Decreto Real de ${n(ganador)}: elige la próxima cita` : 'Decreto Real: elijan juntos la próxima cita'} ejemplo="Nuestra próxima cita será…" boton="Sellar decreto" ocupado={enviando} alEnviar={(texto) => enviar({ tipo: 'DECRETO', por: rol, texto })} />
            : <p className="mt-5 text-center text-lg" role="status">{n(ganador)} está escribiendo su Decreto Real…</p>}
        <p className="mt-5 text-center font-cuento text-xl italic text-vino text-balance">{frase('final', estado.turnos + Math.min(PIEDRAS, estado.piedras))}</p>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <Boton icono={ImageDown} onClick={() => setTarjeta(true)} className="sm:col-span-2">Crear Tarjeta de Victoria</Boton>
          <Boton icono={BookHeart} estilo="vino" onClick={() => setLibro(true)} className="sm:col-span-2">Abrir el Libro de Promesas</Boton>
          <Boton estilo="claro" disabled={enviando} onClick={() => window.confirm('La nueva partida empieza con el Libro de Promesas en blanco. ¿Ya lo copiaron?') && enviar({ tipo: 'REVANCHA', por: rol })}>Jugar otra vez</Boton>
          <Boton estilo="claro" onClick={salir}>Volver al inicio</Boton>
        </div>
        {error && <p role="alert" className="mt-3 text-center font-bold text-vino">{error}</p>}
      </div>
      {tarjeta && <Tarjeta estado={estado} alCerrar={() => setTarjeta(false)} />}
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
        <Encuentro piedras={0} className="rounded-lg bajo:hidden" />
        {!estado ? <p className="mt-6 text-lg" role="status">Abriendo la sala…</p> : falta ? (
          <form className="mt-5 space-y-3 text-left" onSubmit={(e) => { e.preventDefault(); enviar({ tipo: 'ENTRAR', nombre }) }}>
            <label className="block font-bold">Tu nombre<input className={`${CAMPO} mt-1 font-normal`} maxLength={20} value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
            <Boton type="submit" className="w-full" disabled={!nombre.trim() || enviando}>Entrar al reino</Boton>
          </form>
        ) : <>
          <Titulo className="mt-5">Tu sala está lista</Titulo>
          <p className="mt-1 text-lg">Comparte este código. La partida empieza sola cuando entre tu pareja.</p>
          <p className="mt-2 font-cuento text-xl italic text-vino">{frase('sala', sala.codigo.charCodeAt(0))}</p>
          <p className="my-4 select-all rounded-xl border-2 border-dashed border-[#a88422] py-3 text-4xl font-bold tracking-[.25em] indent-[.25em]">{sala.codigo}</p>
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

  const crear = () => pedir(async () => abrirLinea(await rpc('crear_sala', { p_rol: rol, p_estado: nuevaPartida({ [rol]: nombre }, [], { vistas: leer(K_VISTAS, []) }) })))
  const unirse = () => pedir(async () => {
    const r = await rpc('unirse_sala', { p_codigo: codigo })
    // El lugar ya es nuestro: aunque falle el nombre, la sala queda guardada y se puede reintentar.
    const estado = jugar(r.estado, { tipo: 'ENTRAR', por: r.rol, nombre, vistas: leer(K_VISTAS, []) })
    const g = await rpc('guardar_sala', { p_codigo: r.codigo, p_token: r.token, p_version: r.version, p_estado: estado }).catch(() => null)
    abrirLinea(g?.ok ? { ...r, version: g.version, estado } : g ? { ...r, version: g.version, estado: g.estado } : r)
    history.replaceState(null, '', location.pathname)
  })
  const nombreCampo = <label className="block font-bold">Tu nombre<input className={`${CAMPO} mt-1 font-normal`} maxLength={20} autoComplete="given-name" value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
  const volver = <Boton estilo="claro" icono={ArrowLeft} className="w-full" onClick={() => ir('menu')}>Volver</Boton>

  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl items-center gap-5 p-4 py-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:p-8 bajo:grid-cols-2 bajo:gap-5 bajo:py-3">
      <div className="text-center">
        <h1 className="font-cuento text-[clamp(2.4rem,7vw,4.6rem)] leading-[.98] text-[#f9dd86] [text-shadow:0_2px_14px_#0d1236]">Dos Reinos,<br />Un Destino</h1>
        <p className="mt-2 text-lg text-balance [text-shadow:0_1px_8px_#0d1236,0_0_3px_#0d1236] sm:text-xl">Monopoly para Enamorados a Distancia</p>
        <Encuentro piedras={0} className="libre mx-auto mt-2 max-lg:max-w-88 bajo:max-w-60" />
      </div>
      <div className="pergamino marco rounded-2xl p-6 shadow-2xl sm:p-8">
        {vista === 'menu' && <div className="space-y-3">
          <Titulo>Cada quien desde su reino</Titulo>
          <p className="text-lg leading-snug">Una persona crea la sala y la otra entra con el código. Los dados y las fichas se mueven en los dos dispositivos.</p>
          {previa.sala && <Boton className="w-full" icono={Heart} onClick={() => abrirLinea(previa.sala)}>Continuar sala {previa.sala.codigo}</Boton>}
          <Boton className="w-full" estilo={previa.sala ? 'vino' : 'oro'} icono={Sparkles} onClick={() => ir(bd ? 'crear' : 'config')}>Crear sala</Boton>
          <Boton className="w-full" estilo="vino" icono={Mail} onClick={() => ir(bd ? 'unirse' : 'config')}>Unirse con código</Boton>
          <div className="border-t border-[#a88422]/40 pt-3">
            {previa.local && <Boton className="mb-2 w-full" estilo="claro" onClick={() => abrirLocal(previa.local)}>{previa.local.fase === 'final' ? 'Ver nuestra victoria' : 'Continuar en este dispositivo'}</Boton>}
            <Boton className="w-full" estilo="claro" icono={Users} onClick={() => ir('local')}>Jugar en una sola pantalla</Boton>
          </div>
        </div>}
        {vista === 'crear' && <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); crear() }}><Titulo>Crear sala</Titulo><ElegirRol rol={rol} setRol={setRol} />{nombreCampo}
          <Boton type="submit" className="w-full" disabled={!nombre.trim() || ocupado}>{ocupado ? 'Creando…' : 'Crear sala'}</Boton>{volver}</form>}
        {vista === 'unirse' && (bd ? <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); unirse() }}><Titulo>{invitacion ? 'Te esperan al otro lado' : 'Unirse con código'}</Titulo>
          <label className="block font-bold">Código de sala<input className={`${CAMPO} mt-1 text-center text-2xl! uppercase tracking-[.25em]`} maxLength={6} autoCapitalize="characters" autoComplete="off" spellCheck={false} value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} /></label>{nombreCampo}
          <Boton type="submit" className="w-full" disabled={!nombre.trim() || codigo.length !== 6 || ocupado}>{ocupado ? 'Entrando…' : 'Entrar a la sala'}</Boton>{volver}</form> : <Configurar volver={volver} />)}
        {vista === 'config' && <Configurar volver={volver} />}
        {vista === 'local' && <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); abrirLocal(jugar(nuevaPartida({ princesa: nombres.princesa }, [], { modo: 'local', vistas: leer(K_VISTAS, []) }), { tipo: 'ENTRAR', por: 'principe', nombre: nombres.principe })) }}>
          <Titulo>Una sola pantalla</Titulo><p>Para jugar cuando estén juntos: los retos y vales incluyen comida, películas y planes en persona.</p>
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
    {conexion.aviso ? <p role="alert" className="rounded-lg bg-vino p-3 text-lg leading-snug text-pergamino">{conexion.aviso}</p>
      : <p className="text-lg leading-snug">Las salas necesitan una base de datos gratuita de Supabase. Se configura una sola vez:</p>}
    <ol className="list-decimal space-y-2 pl-6 leading-snug marker:font-bold">
      <li>Crea un proyecto en <b>supabase.com</b>.</li>
      <li>En <b>SQL Editor</b>, pega el contenido de <code>supabase/esquema.sql</code> y pulsa <b>Run</b>.</li>
      <li>Arriba, pulsa <b>Connect</b> y copia la URL del proyecto y la <i>publishable key</i>. Nunca uses la llave secreta.</li>
      <li>En Vercel, abre <b>Settings → Environment Variables</b> y agrega <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_KEY</code>.</li>
      <li>Vuelve a desplegar con <b>Redeploy</b>.</li>
    </ol>
    <p>La guía completa está en el archivo README del proyecto.</p>
    {volver}
  </div>
)

// Si algo falla al dibujar, ofrece una salida en vez de dejar la pantalla vacía. La partida ya está guardada.
export class Rescate extends Component {
  state = { roto: false }
  static getDerivedStateFromError() { return { roto: true } }
  componentDidCatch(e, info) { console.error('La pantalla falló:', e, info?.componentStack) }
  render() {
    if (!this.state.roto) return this.props.children
    return (
      <main className="mx-auto grid min-h-dvh max-w-lg place-items-center p-3">
        <div role="alert" className="pergamino marco w-full rounded-2xl p-6 text-center shadow-2xl sm:p-8">
          <Titulo>La niebla tapó el tablero</Titulo>
          <p className="mt-2 text-lg leading-snug">Algo falló al mostrar el juego, pero su partida sigue guardada. Recarga y elige continuar.</p>
          <Boton className="mt-5 w-full" onClick={() => location.reload()}>Recargar el juego</Boton>
        </div>
      </main>
    )
  }
}

export default function App() {
  const juego = useJuego()
  const [silencio, setSilencio] = useState(() => leer('dosreinos:mudo', false))
  useEffect(() => { callar(silencio); guardar('dosreinos:mudo', silencio) }, [silencio])
  useEffect(() => { window.addEventListener('pointerdown', despertarAudio); return () => window.removeEventListener('pointerdown', despertarAudio) }, [])
  // Por defecto se respeta el ajuste del sistema; en Ajustes se puede cambiar solo para el juego.
  const [animar, setAnimar] = useState(() => leer('dosreinos:animar', !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches))
  useLayoutEffect(() => { document.documentElement.classList.toggle('calma', !animar) }, [animar])
  const cambiarAnimar = (v) => { setAnimar(v); guardar('dosreinos:animar', v) }
  const { sala, estado } = juego
  return <>
    <Cielo />
    <Rescate>{!sala ? <Inicio juego={juego} /> : !estado || estado.fase === 'sala' ? <Espera juego={juego} /> : <Partida juego={juego} silencio={silencio} setSilencio={setSilencio} animar={animar} setAnimar={cambiarAnimar} />}</Rescate>
  </>
}
