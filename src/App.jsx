// Dos Reinos, Un Destino
// Índice: 1) Contenido  2) Reglas  3) Sonido  4) Salas en línea  5) Piezas visuales  6) Mundo 3D  7) Pantallas
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  ArrowLeft, Bird, BookHeart, Castle, Check, CloudFog, Copy, Crown, Dices, Download, Flower2, Heart, HeartHandshake, Hourglass,
  Gift, HeartPulse, ImageDown, Palette, PartyPopper, Puzzle, Undo2, LocateFixed, Mail, Map as MapIcon, MessageCircleHeart, Music, PenLine, Plus, Settings, Share2, Sparkles, Star, Sunrise, Trash2, Users, Utensils, Clapperboard,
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

// `vales` va de menor a mayor (terreno, torreta, fortaleza y palacio) y es para jugar a distancia; `juntos`, para un solo dispositivo.
export const TABLERO = [
  { tipo: 'salida', nombre: 'El Portal del Alba', icono: Sunrise, texto: `Cada vez que pasas o caes aquí recibes ${SALIDA} ✨.` },
  { tipo: 'plan', reino: 'espejo', nombre: 'Playlist de los Reinos', icono: Music, precio: 120, vales: ['Poner un minuto de una canción que hable de los dos', 'Dedicar una canción y leer en voz alta su mejor verso', 'Elegir juntos la canción de la semana', 'Armar la playlist de los dos: tres canciones cada quien'],
    juntos: ['Escuchar abrazados una canción entera', 'Bailar la canción que elija quien cobra', 'Armar juntos la playlist para cocinar', 'Una noche de música, luces bajas y sin celulares'] },
  { tipo: 'buho', nombre: 'Búho Mensajero', icono: Bird, texto: 'Un reto rápido. Al cumplirlo se enciende una piedra del puente.' },
  { tipo: 'plan', reino: 'espejo', nombre: 'Banquete de los Dos', icono: Utensils, precio: 140, vales: ['Adivinar en tres intentos qué se le antoja hoy a tu pareja', 'Contar qué comida los define como pareja y por qué', 'Inventar el menú de su próxima cita', 'Elegir la receta que harán al verse y repartir los trabajos'],
    juntos: ['Preparar un snack para los dos', 'Cocinar algo sencillo juntos', 'Cocinar el plato favorito de quien cobra', 'Cena elegante en casa, con velas y postre'] },
  { tipo: 'oraculo', nombre: 'Oráculo de la Estrella', icono: Star, texto: 'Una pregunta para conversar. Al responderla se enciende una piedra del puente.' },
  { tipo: 'torre', nombre: 'La Torre de la Niebla', icono: CloudFog, texto: `La distancia te atrapa. Sales gratis con una misión de amor, o pagando ${RESCATE} ✨.` },
  { tipo: 'plan', reino: 'espejo', nombre: 'Cine Bajo las Estrellas', icono: Clapperboard, precio: 160, vales: ['Actuar una escena famosa hasta que tu pareja la adivine', 'Contar su historia como tráiler de película en 30 segundos', 'Elegir qué actores harían de ustedes y por qué', 'Inventar entre los dos el final de su película'],
    juntos: ['Ver un capítulo juntos', 'Ver la película que elija quien cobra', 'Noche de película con palomitas y cobija', 'Maratón de películas hasta quedarse dormidos'] },
  { tipo: 'portal', nombre: 'Portal de los Sueños', icono: MapIcon, texto: 'Anoten un lugar que quieran conocer juntos algún día.' },
  { tipo: 'plan', reino: 'espejo', nombre: 'Noche de Juglares', icono: Mic2, precio: 180, vales: ['Tararear una canción hasta que tu pareja la adivine', 'Cantar un coro con voz de ópera', 'Un dúo: un verso cada quien', 'Un concierto privado de un minuto, con dedicatoria'],
    juntos: ['Cantar un coro usando algo como micrófono', 'Karaoke de tres canciones', 'Coreografía inventada entre los dos', 'Concierto privado con público, aplausos y repetición'] },
  { tipo: 'dibujo', nombre: 'Pincel Encantado', icono: Palette, texto: 'Una persona dibuja con el dedo y la otra adivina. Si acierta, los dos ganan 50 ✨ y una piedra.' },
  { tipo: 'jardin', nombre: 'Jardín del Descanso', icono: Flower2, texto: 'Casilla segura: aquí solo se viene a conversar.' },
  { tipo: 'plan', reino: 'promesa', nombre: 'El Gran Baile', icono: Sparkles, precio: 200, vales: [
    'Bailar una canción lenta cuando nos veamos', 'Bailar tres canciones, donde sea que estemos', 'Salir a bailar una noche', 'Una noche elegante de baile, de principio a fin'],
    juntos: ['Bailar una canción lenta ahora mismo', 'Bailar tres canciones en la sala', 'Salir a bailar una noche', 'Una noche elegante de baile, de principio a fin'] },
  { tipo: 'conoces', nombre: 'Espejo de los Dos', icono: Puzzle, texto: '¿Qué tanto se conocen? Los dos responden en secreto. Si coinciden, ganan 50 ✨ y una piedra.' },
  { tipo: 'plan', reino: 'promesa', nombre: 'Abrazo del Alba', icono: HeartHandshake, precio: 220, vales: [
    'Un abrazo de un minuto entero al reencontrarnos', 'Un abrazo de 10 minutos sin celulares', 'Un abrazo de media hora', 'Ver juntos un amanecer abrazados'],
    juntos: ['Un abrazo de un minuto entero', 'Un abrazo de 10 minutos sin celulares', 'Una siesta con abrazo incluido', 'Ver juntos un amanecer abrazados'] },
  { tipo: 'latidos', nombre: 'Dos Latidos', icono: HeartPulse, texto: 'Toquen un corazón al mismo ritmo. Mientras más se sincronicen, más ganan los dos.' },
  { tipo: 'hechizo', nombre: 'Hechizo de Distancia', icono: Hourglass, texto: 'Pierdes un turno o regalas un deseo a tu pareja.' },
  { tipo: 'plan', reino: 'promesa', nombre: 'Cena Real', icono: Utensils, precio: 240, vales: [
    'Un postre invitado', 'Una comida en su lugar favorito', 'Una cena preparada en casa', 'Una cena especial, con todo invitado'],
    juntos: ['Un postre invitado', 'Una comida en su lugar favorito', 'Una cena preparada en casa', 'Una cena especial, con todo invitado'] },
  { tipo: 'sorpresa', nombre: 'Casilla Sorpresa', icono: PartyPopper, texto: 'Puede llover estrellas, aparecer un ladrón de besos o un dragón que se vence entre los dos.' },
  { tipo: 'plan', reino: 'promesa', nombre: 'Decreto de Sí a Todo', icono: Crown, precio: 280, vales: [
    'Elegir el próximo plan sin negociar', 'Una hora de sí a los planes', 'Una tarde de sí a los planes', 'Un día entero de sí a los planes'],
    juntos: ['Elegir el próximo plan sin negociar', 'Una hora de sí a los planes', 'Una tarde de sí a los planes', 'Un día entero de sí a los planes'] },
  { tipo: 'oraculo', nombre: 'Oráculo de la Estrella', icono: Star, texto: 'Una pregunta para conversar. Al responderla se enciende una piedra del puente.' },
]

// Cartas del juego. `buho` y `oraculoLejos` son para jugar a distancia: todo se cumple en la llamada en uno o dos minutos.
// Las listas `Juntos` salen al jugar en un solo dispositivo y sí incluyen comida, películas y planes en persona.
export const CARTAS = {
  buho: [
    'Manda una foto de lo que ves ahora mismo desde donde estás.',
    'Canta el coro de una canción que te recuerde a tu pareja.',
    'Inventa un título real para tu pareja y anúncialo con voz de heraldo.',
    'Describe a tu pareja con tres emojis y explica por qué.',
    'Busca la primera foto que tengan juntos y cuenta qué pasó ese día.',
    'Imita cómo contesta tu pareja el teléfono.',
    'Inventa una rima de dos versos con el nombre de tu pareja.',
    'Enseña un objeto de tu cuarto que te recuerde a tu pareja.',
    'Dibuja a tu pareja en 30 segundos y muéstrale el retrato real.',
    'Cuenta un chiste malo. Si tu pareja se ríe, ganaste.',
    'Pon una canción y bailen los dos durante 20 segundos.',
    'Haz tu mejor pose de la realeza y deja que tu pareja tome una captura.',
    'Di "te quiero" con tres voces distintas.',
    'Narra cómo se conocieron como si fuera el inicio de un cuento.',
    'Lee en voz alta un mensaje bonito que se hayan enviado.',
    'Mírense 20 segundos en silencio. Quien ría primero manda un beso.',
    'Haz una mueca y que tu pareja la copie lo mejor posible.',
    'Muestra la última foto de tu galería y cuenta su historia.',
    'Di tres cosas que ves a tu alrededor y conviértelas en un piropo.',
    'Tararea una canción hasta que tu pareja la adivine.',
    'Juega a dos verdades y una mentira sobre tu semana.',
    'Actúa una emoción sin hablar. Tu pareja tiene tres intentos para adivinarla.',
    'Inventen un saludo secreto que funcione por cámara.',
    'Haz de noticiero y presenta la mejor noticia que tuvieron este mes.',
    'Busca en un minuto algo del color favorito de tu pareja y muéstralo.',
    'Imita una frase que tu pareja dice todo el tiempo.',
    'Piedra, papel o tijera a tres rondas. Quien pierda lanza un piropo.',
    'Pon un apodo nuevo a tu pareja y úsalo hasta tu próximo turno.',
    'Cuenta la historia de tu día usando solo cinco palabras.',
    'Haz un truco, una habilidad rara o un sonido extraño que sepas hacer.',
    'Elige un emoji para representar tu día y deja que tu pareja adivine por qué.',
    'Manda un corazón dibujado en papel o hecho con las manos.',
    'Di un trabalenguas tres veces seguidas sin equivocarte.',
    'Describe a tu pareja como si fuera un personaje de videojuego: poder, debilidad y ataque especial.',
    'Muestra tu sonrisa más exagerada durante diez segundos.',
    'Inventa el eslogan publicitario de su relación.',
    'Pregunta algo a tu pareja y responde tú por ella. ¿Acertaste?',
    'Enseña el rincón donde sueles hablar con tu pareja.',
    'Cuenta algo bonito que le hayas dicho a alguien sobre tu pareja.',
    'Cierra los ojos y describe cómo está vestida tu pareja ahora mismo.',
  ],
  buhoJuntos: [
    'Prepara una bebida o un snack para los dos y brinden.',
    'Pongan una canción y bailen abrazados hasta que termine.',
    'Da a tu pareja un masaje de manos durante dos minutos.',
    'Elijan la película que verán después de esta partida.',
    'Dale de probar algo rico con los ojos cerrados. Tiene que adivinar qué es.',
    'Tómense una foto recreando la primera que tuvieron juntos.',
    'Abrázala o abrázalo durante un minuto entero, sin hablar.',
    'Dibuja un corazón en su espalda con el dedo y luego una palabra. Que la adivine.',
    'Recreen una escena romántica de su película favorita.',
    'Peina a tu pareja como quieras y tómale una foto.',
    'Preparen juntos el postre más fácil que se les ocurra.',
    'Camina por la habitación como modelo mientras tu pareja narra el desfile.',
    'Dale un beso en la frente, otro en la mano y otro donde tu pareja elija.',
    'Guerra de pulgares a tres rondas. Quien pierda sirve algo de tomar.',
    'Esconde una notita de amor en la casa para que la encuentre otro día.',
    'Armen un fuerte con cobijas o almohadas y sigan jugando ahí.',
    'Vean un video corto que les encante y cuenten por qué.',
    'Mírense a los ojos y respiren juntos durante 30 segundos.',
    'Enséñale un paso de baile y háganlo a la vez.',
    'Haz un retrato de tu pareja en dos minutos y regálaselo.',
    'Carga a tu pareja o inténtalo. El esfuerzo también cuenta.',
    'Cocinen algo juntos hoy y repartan los trabajos ahora.',
    'Ponle música a este momento: elige la canción de fondo de la partida.',
    'Dale un beso cada vez que tu pareja diga una palabra que elijas en secreto, hasta tu próximo turno.',
    'Salgan al balcón, a la ventana o al patio y busquen la luna.',
  ],
  oraculo: [
    '¿Cuál es tu recuerdo favorito de nosotros hasta hoy?',
    '¿En qué momento supiste que esto era especial?',
    '¿Qué costumbre nuestra te gustaría conservar siempre?',
    '¿Qué has aprendido de ti en esta relación?',
    '¿Qué tradición te gustaría inventar solo para nosotros?',
    '¿Qué sueño tuyo te gustaría que yo apoyara más?',
    '¿Cómo sería un domingo perfecto juntos?',
    '¿Qué fue lo primero que pensaste cuando me viste?',
    '¿Qué aventura te da un poco de miedo, pero la harías conmigo?',
    'Si nuestro amor fuera un cuento, ¿qué título tendría?',
    '¿Qué te hizo reír más de todo lo que hemos vivido?',
    '¿Qué le dirías a nuestro yo del primer día?',
    '¿Qué canción nos describe hoy?',
    'Si tuviéramos un superpoder como pareja, ¿cuál sería?',
    '¿Qué te gustaría aprender conmigo?',
    '¿Cuál ha sido nuestra mejor conversación?',
    '¿Cómo te das cuenta de que tuve un mal día?',
    '¿Qué te gustaba hacer de pequeño o pequeña que casi nadie sabe?',
    '¿Qué comida elegirías si solo pudiéramos comer una para siempre?',
    '¿Cómo te imaginas nuestra casa ideal?',
    '¿Qué mascota tendríamos y cómo se llamaría?',
    '¿Qué momento nuestro repetirías mañana mismo?',
    '¿Qué te da paz cuando estás conmigo?',
    '¿Qué reto superamos que te hace sentir orgullo?',
    'Si escribieras una nota para abrir en cinco años, ¿qué diría?',
    '¿Qué costumbre mía te da ternura?',
    '¿Qué costumbre mía te da risa?',
    '¿Cuál es el mejor consejo que te han dado sobre el amor?',
    '¿Qué día de nuestra historia convertirías en feriado?',
    'Si ganáramos un viaje hoy, ¿a dónde iríamos primero?',
    '¿Qué te gustaría que te preguntara más seguido?',
    '¿Cómo prefieres que te consuele cuando algo sale mal?',
    '¿Qué pequeño lujo te gustaría darte este año?',
    '¿Qué personaje de película se parece más a mí?',
    '¿Qué olor te recuerda a un momento feliz?',
    '¿Qué cosa nueva te gustaría que probáramos este mes?',
    '¿Cuál fue la sorpresa más linda que te han dado?',
    '¿Qué palabra usarías para describir este año juntos?',
    '¿Qué talento oculto crees que tengo?',
    '¿Qué meta te gustaría que cumpliéramos en equipo?',
  ],
  oraculoLejos: [
    'Si pudieras aparecer aquí durante una hora, ¿qué haríamos?',
    '¿Cómo imaginas el primer día después de reencontrarnos?',
    '¿Qué canción pondrías en la escena de nuestro reencuentro?',
    '¿Qué te ayuda más cuando me extrañas mucho?',
    '¿Qué lugar de tu ciudad quieres enseñarme primero?',
    '¿Qué te gustaría que hiciéramos más seguido a distancia?',
    '¿Qué es lo primero que harías al verme llegar?',
    '¿Qué parte de tu rutina te gustaría compartir conmigo?',
    '¿Qué cosa buena nos ha enseñado la distancia?',
    '¿Qué meterías en una caja para mandármela mañana?',
  ],
  oraculoJuntos: [
    '¿Qué comeríamos hoy si pudieras pedir cualquier cosa?',
    '¿Qué película deberíamos volver a ver juntos?',
    '¿Qué plan sencillo hacemos este fin de semana?',
    '¿Qué rincón de esta casa se siente más nuestro?',
    '¿Qué receta quieres que aprendamos?',
    '¿Qué extrañas menos ahora que estamos en el mismo lugar?',
    '¿Qué te gustaría hacer hoy antes de dormir?',
    '¿A qué lugar cercano no hemos ido todavía?',
  ],
  torre: [
    'Di tres cosas que amas de tu pareja.',
    'Cuenta una vez que tu pareja te hizo sentir en calma.',
    'Completa la frase: "Contigo aprendí que…"',
    'Da las gracias a tu pareja por algo que hizo esta semana.',
    'Di un plan que te haga ilusión y cuándo te gustaría hacerlo.',
    'Reconoce una cualidad de tu pareja que otras personas quizá no ven.',
    'Cuenta qué pensaste la última vez que viste una foto de los dos.',
    'Completa la frase: "Me siento en casa cuando…"',
    'Di algo que tu pareja hace mejor que tú.',
    'Cuenta un detalle de tu pareja que todavía te pone nervioso o nerviosa.',
    'Dile a tu pareja algo que necesite escuchar hoy.',
    'Recuerda una vez que se rieron sin poder parar.',
    'Completa la frase: "Dentro de un año quiero que…"',
    'Pide perdón por algo pequeño o perdona algo pequeño, con una sonrisa.',
    'Di una promesa sencilla que puedas cumplir mañana.',
    'Cuenta qué canción escuchas cuando piensas en tu pareja.',
    'Elige una palabra que solo usen ustedes y explica de dónde salió.',
    'Di qué admiras de la forma en que tu pareja enfrenta los problemas.',
    'Cuenta el mejor abrazo que recuerdas.',
    'Completa la frase: "Lo que más me divierte de nosotros es…"',
  ],
  jardin: [
    '¿Qué fue lo mejor de tu día?', '¿Qué te tiene con ilusión esta semana?', '¿Hay algo en lo que te pueda ayudar hoy?',
    '¿Qué cosa sencilla te hizo sonreír últimamente?', '¿Qué canción has escuchado mucho estos días?', '¿Con quién te gustó hablar esta semana?',
    '¿Qué te gustaría soltar o dejar de cargar hoy?', '¿Qué cosa nueva descubriste hace poco?', '¿Cómo está tu energía del uno al diez?',
    '¿Qué fue lo más raro que te pasó esta semana?', '¿Qué te gustaría celebrar, aunque sea pequeño?', '¿Qué harías con una tarde libre?',
  ],
  // Pregunta|opciones. {n} es la persona de la que se habla.
  conoces: [
    '¿Qué plan elige {n} para un domingo?|Dormir hasta tarde|Salir a pasear|Ver series|Comer rico',
    '¿Qué le cambia el ánimo más rápido a {n}?|Una canción|Un abrazo|Comida rica|Un buen chiste',
    '¿Qué superpoder elegiría {n}?|Teletransportarse|Leer mentes|Volar|Detener el tiempo',
    '¿Cuál es el antojo favorito de {n}?|Algo dulce|Algo salado|Algo picante|Una bebida',
    '¿Dónde viviría {n} una temporada?|Playa|Montaña|Gran ciudad|Pueblo tranquilo',
    '¿Qué hace {n} cuando algo le preocupa?|Lo cuenta enseguida|Se queda en silencio|Se distrae|Busca una solución',
    '¿Qué regalo le haría más ilusión a {n}?|Una carta|Un viaje|Algo hecho a mano|Una sorpresa graciosa',
    '¿Qué estación prefiere {n}?|Primavera|Verano|Otoño|Invierno',
    '¿Qué película pondría {n} hoy?|Comedia|Terror|Romance|Acción',
    '¿Qué mascota elegiría {n}?|Perro|Gato|Algo exótico|Ninguna',
    '¿A qué hora está {n} en su mejor momento?|Al amanecer|Al mediodía|Al atardecer|De madrugada',
    '¿Qué haría {n} primero con un premio de lotería?|Viajar|Ahorrar|Comprar casa|Repartir regalos',
    '¿Qué le da más miedo a {n}?|Las alturas|Los insectos|La oscuridad|Hablar en público',
    '¿Qué lleva siempre {n} en un viaje?|Audífonos|Comida|Demasiada ropa|Casi nada',
    '¿Qué le gusta más a {n} de una fiesta?|La música|La comida|Conversar|Irse temprano',
    '¿Cómo pide {n} una pizza?|Clásica de queso|Con mucha carne|Con vegetales|Con piña',
    '¿Qué tarea de la casa evita {n}?|Lavar platos|Doblar ropa|Limpiar el baño|Cocinar',
    '¿Qué haría {n} en una isla desierta?|Explorar|Construir refugio|Tomar el sol|Pedir rescate',
    '¿Qué le gusta recibir a {n} por la mañana?|Un audio|Un mensaje largo|Una foto|Silencio hasta despertar bien',
    '¿Qué deporte probaría {n}?|Natación|Escalada|Baile|Ver a otros desde el sofá',
    '¿Qué lugar de un cuento elegiría {n}?|Un castillo|Un bosque mágico|Un barco pirata|Una casita de dulces',
    '¿Qué talento le gustaría tener a {n}?|Cantar|Dibujar|Cocinar|Hablar muchos idiomas',
    '¿Qué dice más {n}?|Ya voy|Tengo hambre|Tengo sueño|Te quiero',
    '¿Qué hace {n} al perder en un juego?|Pide revancha|Se ríe|Dice que hubo trampa|Cambia de juego',
    '¿Qué detalle nota primero {n} en alguien?|Los ojos|La sonrisa|La voz|La forma de vestir',
    '¿Qué postre salvaría {n} de un incendio?|Helado|Pastel de chocolate|Galletas|Fruta',
    '¿Qué le gusta más a {n} de nosotros?|Cómo nos reímos|Cómo hablamos|Cómo nos cuidamos|Cómo soñamos',
    '¿Cómo celebraría {n} su cumpleaños ideal?|Gran fiesta|Cena tranquila|De viaje|Todo el día en pijama',
    '¿Qué olvida más seguido {n}?|Las llaves|Contestar mensajes|Fechas|Dónde dejó el celular',
    '¿Qué personaje sería {n} en un reino?|Quien gobierna|Quien hace magia|Quien explora|Quien hace reír',
    '¿Qué sonido relaja más a {n}?|La lluvia|El mar|La música suave|El silencio',
    '¿Qué compra {n} sin necesitarlo?|Ropa|Comida|Cosas bonitas para la casa|Tecnología',
    '¿Cómo prefiere {n} que le digan te quiero?|Con palabras|Con detalles|Con tiempo juntos|Con abrazos',
    '¿Qué haría {n} con un día sin internet?|Leer|Salir|Dormir|Ordenar todo',
    '¿Qué clima elige {n} para una cita?|Sol radiante|Lluvia y café|Nieve|Noche despejada',
    '¿Qué color elegiría {n} para su reino?|Azul|Rojo|Verde|Morado',
  ],
  dibujo: [
    'corazón', 'castillo', 'pizza', 'gato', 'perro', 'luna', 'sol', 'avión', 'playa', 'paraguas', 'helado', 'guitarra', 'bicicleta', 'árbol', 'pez',
    'corona', 'dragón', 'globo', 'reloj', 'lentes', 'flor', 'barco', 'montaña', 'estrella', 'taza', 'zapato', 'mariposa', 'fantasma', 'robot', 'pastel',
    'puente', 'carta', 'sirena', 'camión', 'plátano', 'cama', 'llave', 'tortuga', 'cactus', 'volcán', 'araña', 'maleta', 'hamburguesa', 'cohete', 'caracol', 'pingüino',
  ],
  sorpresa: ['estrellas', 'beso', 'dragón de la distancia'],
}
const COMPOSICION = {
  linea: { buho: ['buho'], oraculo: ['oraculo', 'oraculoLejos'], torre: ['torre'], jardin: ['jardin'], conoces: ['conoces'], dibujo: ['dibujo'], sorpresa: ['sorpresa'] },
  local: { buho: ['buhoJuntos'], oraculo: ['oraculo', 'oraculoJuntos'], torre: ['torre'], jardin: ['jardin'], conoces: ['conoces'], dibujo: ['dibujo'], sorpresa: ['sorpresa'] },
}
const modoDe = (s) => (s.modo === 'local' ? 'local' : 'linea')
export const cartasDe = (mazo, modo) => COMPOSICION[modo][mazo].flatMap((l) => CARTAS[l].map((_, i) => `${l}:${i}`))

const IDEAS_FAVOR = {
  linea: ['Un audio de buenos días mañana', 'Una canción dedicada', 'Una foto bonita del día, tres días seguidos', 'Una llamada solo para escuchar', 'Una carta escrita a mano', 'Elegir mi foto de perfil por un día'],
  local: ['Un masaje de cinco minutos', 'Preparar algo rico para los dos', 'Elegir la próxima película', 'Lavar los platos hoy', 'Desayuno en la cama', 'Una foto juntos ahora mismo'],
}

// Frases que acompañan los momentos de espera, cada piedra encendida y el final.
const FRASES = {
  carga: ['Ninguna nube es tan grande como las ganas de verte.', 'Del otro lado de este cielo hay alguien pensando en ti.', 'Cruzar el cielo es fácil cuando sé que me esperas.', 'Hoy la distancia se juega de a dos.'],
  sala: ['Lo bonito de esperar es saber a quién.', 'Hay una luz encendida para ti en este reino.', 'Falta poco: tu persona favorita viene en camino.'],
  turno: ['Mientras esperas: ya falta un día menos para vernos.', 'Mirar cómo juegas también es estar contigo.', 'Lejos en el mapa, cerquita en todo lo demás.', 'Mi casilla favorita es cualquiera donde estés tú.', 'Tu risa llega aunque el camino sea largo.', 'Contigo hasta esperar el turno me gusta.', 'Somos del mismo equipo, aunque ganes tú.', 'El mejor plan de hoy ya lo tengo: tú.'],
  piedra: ['Una luz más, un paso menos entre los dos.', 'Así se acortan las distancias: de a poquito y juntos.', 'Este puente lo hicieron sus ganas de verse.', 'Brilla porque lo encendieron entre dos.', 'Cada palabra bonita también es un puente.'],
  final: ['Gane quien gane, me quedo contigo.', 'Dos reinos, un mismo lugar favorito: nosotros.', 'La distancia es solo un capítulo; el amor es el libro.', 'El mejor premio siempre fue jugar contigo.', 'Nos vemos pronto, del mismo lado del puente.'],
}
const frase = (tipo, n = 0) => FRASES[tipo][n % FRASES[tipo].length]

/* ───────────────────────── 2) REGLAS ───────────────────────── */

export const ROLES = ['princesa', 'principe']
const TITULO = { princesa: 'Princesa', principe: 'Príncipe' }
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
  if (['conoces', 'dibujo', 'sorpresa'].includes(c.tipo)) return abrir(s, c.tipo, r, { carta: robar(s, c.tipo) })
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
export const GOLPES = 12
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

// Cierra un juego: los dos reciben lo mismo y el resultado queda a la vista hasta que alguien siga.
function cerrarJuego(s, texto, monto, piedra, motivo) {
  for (const r of ROLES) mover(s, r, monto, motivo)
  s.pendiente.fin = { texto, monto, piedra: Boolean(piedra && !s.puente) }
  anotar(s, `${motivo}: ${texto}${monto ? ` +${monto} ✨ para cada reino.` : ''}`)
  if (piedra) encenderPiedra(s)
}

// Devuelve 'pasa' si termina el turno, 'sigue' si el juego continúa y null si la acción no vale.
function jugarEntreDos(s, r, a) {
  const P = s.pendiente, soy = r === P.actor, yo = s.jugadores[r]
  if (P.fin) return a.tipo === 'SEGUIR' && soy ? 'pasa' : null
  if (a.tipo === 'NO') { if (!soy) return null; anotar(s, `${yo.nombre} deja este juego para otra vuelta.`); return 'pasa' }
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
  if (P.tipo !== 'sorpresa') return null
  const clase = ['estrellas', 'beso', 'dragon'][+P.carta.split(':')[1]] ?? 'beso'
  switch (`${clase}/${a.tipo}`) {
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
    case 'dragon/GOLPES':
      if (!los2('golpes', GOLPES)) return null
      if (ambos('golpes')) cerrarJuego(s, '¡Lo vencieron entre los dos!', 60, true, 'Dragón de la distancia')
      return 'sigue'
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

const CLASES = { nota: 'Notas secretas', favor: 'Favores Reales', deseo: 'Deseos regalados', lugar: 'Lugares por conocer', decreto: 'Decreto Real' }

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
  dados: () => [0.52, 0.61, 0.96, 1.05, 1.28, 1.37, 1.49, 1.58].forEach((t, i) => roce(t, 0.07, 0.42 - i * 0.04, 500 + Math.random() * 900)),
  viento: () => { roce(0, 0.9, 0.07, 520); roce(0.35, 1.1, 0.05, 900) },
  paso: () => { nota(420 + Math.random() * 60, 0.36, 0.1, 0.04, 'triangle'); roce(0.36, 0.05, 0.16, 380) },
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

// Los nombres NEXT_PUBLIC_ son los que crea sola la integración de Supabase en Vercel.
const URL_BD = import.meta.env?.VITE_SUPABASE_URL || import.meta.env?.NEXT_PUBLIC_SUPABASE_URL
const LLAVE_BD = import.meta.env?.VITE_SUPABASE_KEY || import.meta.env?.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

// Limpia lo que se pegó en Vercel y detecta las confusiones más comunes.
export function revisarConexion(url, llave) {
  const u = String(url ?? '').trim().replace(/^["']|["']$/g, ''), k = String(llave ?? '').trim().replace(/^["']|["']$/g, '')
  if (!u && !k) return { aviso: '' }
  if (!u) return { aviso: 'Falta la variable VITE_SUPABASE_URL en Vercel.' }
  if (!k) return { aviso: 'Falta la variable VITE_SUPABASE_KEY en Vercel.' }
  let rol = ''
  try { rol = JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role } catch { /* no es una llave antigua */ }
  if (k.startsWith('sb_secret_') || rol === 'service_role') return { aviso: 'Pusiste la llave secreta de Supabase y ya quedó expuesta en la página. Bórrala o cámbiala en Supabase, y usa la que empieza con sb_publishable_.' }
  try {
    const d = new URL(/^https?:/.test(u) ? u : `https://${u}`)
    if (d.hostname === 'supabase.com') return { aviso: 'VITE_SUPABASE_URL tiene la dirección del panel. Usa la que termina en .supabase.co.' }
    return { url: d.origin, llave: k, aviso: '' }
  } catch { return { aviso: 'VITE_SUPABASE_URL no parece una dirección. Debe verse como https://abcdefgh.supabase.co.' } }
}
const conexion = revisarConexion(URL_BD, LLAVE_BD)
const bd = conexion.url ? createClient(conexion.url, conexion.llave, { auth: { persistSession: false } }) : null

const ERRORES = {
  SALA_NO_EXISTE: 'No encontramos esa sala. Revisa el código con tu pareja.',
  SALA_LLENA: 'Esa sala ya tiene a sus dos jugadores. Si eres tú, pide a tu pareja que pulse "Dejar entrar de nuevo" en Ajustes.',
  SIN_ACCESO: 'Ya no tienes lugar en esta sala. Vuelve a entrar con el código.',
}
async function rpc(fn, args) {
  const { data, error } = await bd.rpc(fn, args)
  if (error) {
    const clave = Object.keys(ERRORES).find((k) => error.message?.includes(k))
    if (error.code === 'PGRST202') throw new Error('Supabase está conectado, pero falta ejecutar el archivo esquema.sql en su SQL Editor.')
    if (/api key|jwt/i.test(error.message ?? '')) throw new Error('Supabase no reconoce la llave. Copia otra vez la publishable key en Vercel y vuelve a desplegar.')
    throw Object.assign(new Error(ERRORES[clave] ?? 'No hay conexión con los reinos. Revisa tu internet e inténtalo otra vez.'), { clave })
  }
  return data
}

const K_LOCAL = 'dosreinos:local'
const K_SALA = 'dosreinos:sala'
const K_VISTAS = 'dosreinos:vistas'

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
  // Avisos breves entre los dos dispositivos (trazos, latidos, golpes). No se guardan.
  const oyentes = useRef(new Set())
  const vivo = useMemo(() => ({
    emitir: (d) => { const ch = canal.current; if (ch?.state === 'joined') ch.send({ type: 'broadcast', event: 'vivo', payload: d }) },
    oir: (fn) => { oyentes.current.add(fn); return () => { oyentes.current.delete(fn) } },
  }), [])

  const poner = useCallback((d, forzar) => {
    if (!forzar && ref.current && d.version <= ref.current.version) return
    ref.current = d
    setDatos(d)
  }, [])

  const abrirLocal = (previo) => { const estado = { ...previo, modo: 'local' }; poner({ version: 0, estado }, true); guardar(K_LOCAL, estado); setError(''); setSala({ modo: 'local' }) }
  const abrirLinea = (r) => {
    const s = { modo: 'linea', codigo: r.codigo, token: r.token, rol: r.rol }
    ref.current = null
    if (r.estado) poner({ version: r.version, estado: r.estado }, true); else setDatos(null)
    guardar(K_SALA, s); setError(''); setSala(s)
  }
  // Recuerda en este dispositivo las cartas ya vistas, para no repetirlas en otra sala.
  const vistas = datos?.estado?.vistas
  useEffect(() => { if (vistas?.length) guardar(K_VISTAS, vistas) }, [vistas?.length])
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
      .on('broadcast', { event: 'vivo' }, ({ payload }) => { if (payload) for (const f of [...oyentes.current]) f(payload) })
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

  return { sala, estado: datos?.estado, error, setError, enviando, parejaEnLinea, conectado, enviar, vivo, abrirLocal, abrirLinea, salir }
}

/* ───────────────────────── 5) PIEZAS VISUALES ───────────────────────── */

const calmado = () => document.documentElement.classList.contains('calma')

function Cielo() {
  const estrellas = useMemo(() => Array.from({ length: 90 }, (_, i) => ({ x: (i * 61.8) % 100, y: (i * 37.7 + (i % 7) * 9) % 100, r: 0.5 + (i % 4) * 0.35, d: (i % 9) * 0.6 })), [])
  return (
    <div className="cielo" aria-hidden="true">
      <svg width="100%" height="100%">{estrellas.map((e, i) => <circle key={i} cx={`${e.x}%`} cy={`${e.y}%`} r={e.r} fill={i % 5 ? '#fff' : '#ffe08a'} opacity=".8" style={{ animationDelay: `${e.d}s` }} />)}</svg>
      {[[-14, 58, 70], [48, 66, 78], [8, 80, 90], [62, 4, 42], [-18, 16, 40]].map(([x, y, w], i) => <img key={i} src={`/figuras/nube${1 + (i % 3)}.webp`} alt="" className="deriva" style={{ left: `${x}%`, top: `${y}%`, width: `max(${w}vw, ${w * 7}px)`, animationDelay: `${i * -7}s` }} />)}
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

// `lado`: panel junto a la escena 3D, que sigue viva y se puede girar mientras se lee.
function Ventana({ titulo, alCerrar, carta, lado, ancho = 'max-w-md', cerrar = 'Cerrar', children }) {
  const ref = useRef(null)
  useEffect(() => { const d = ref.current; if (lado) d.show(); else d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className={`${carta ? 'carta' : ''} ${lado ? 'lado' : ''}`} aria-label={titulo} onCancel={(e) => { e.preventDefault(); alCerrar() }} onKeyDown={(e) => { if (lado && e.key === 'Escape') alCerrar() }}>
      <div className={`pergamino marco relative w-[calc(100vw-24px)] ${ancho} ${lado ? 'max-h-[64dvh] lg:max-h-[88dvh]' : 'max-h-[88dvh]'} overflow-y-auto rounded-2xl p-6 pt-7 shadow-2xl`}>
        <Icono icono={X} etiqueta={cerrar} onClick={alCerrar} className="absolute! right-2 top-2 z-10 hover:bg-black/10!" />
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

function Tablero({ estado, pos, tirando, vueltas, alTocar }) {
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
                {c.reino && <span className="absolute inset-x-0 top-0 h-[14%]" style={{ background: COLOR_REINO[c.reino] }} />}
                {p && <span className="absolute inset-x-0 bottom-0 flex h-[24%] items-center justify-center gap-px text-white" style={{ background: COLOR[p.de] }}>{p.nivel ? <Casitas nivel={p.nivel} className="h-[clamp(11px,2.6cqw,20px)]" /> : <Crown className="h-[70%] w-auto" strokeWidth={2.4} />}</span>}
                <I className={`${i % 5 ? 'size-[34%] @min-[560px]:size-[27%]' : 'size-[38%]'} ${p ? '-mt-[8%]' : c.precio ? 'mt-[8%]' : ''} shrink-0 ${c.reino === 'espejo' ? 'text-[#2f4a8a]' : 'text-vino'}`} strokeWidth={1.6} />
                <span className="hidden w-full font-cuento text-[clamp(11px,1.95cqw,16px)] leading-[1.02] @min-[560px]:block">{c.nombre}</span>
                {c.precio && !p && <span className="text-[clamp(11px,1.7cqw,14px)] font-bold leading-none tabular-nums">{c.precio}</span>}
              </button>
            )
          })}
          <div className="relative overflow-hidden rounded-lg border border-oro/60" style={{ gridArea: '2 / 2 / 6 / 6' }}>
            <Puente cuadrado piedras={estado.piedras} className="absolute inset-0 size-full" />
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
  return <span className={`${className} block shrink-0 overflow-hidden rounded-full border-2 border-oro bg-gradient-to-b from-[#3b4d85] to-noche2`}><img src={`/figuras/${rol}.webp`} alt="" className="w-full scale-[1.5] origin-[52%_2%]" /></span>
}

// Piezas como las del Monopoly: casitas, hotel, escrituras y billetes.
function Casitas({ nivel, className = 'h-5' }) {
  if (!nivel) return null
  if (nivel === 3) return <svg viewBox="0 0 34 24" className={`${className} inline-block w-auto`} aria-hidden="true"><path d="M2 10 8 3h18l6 7v13H2Z" fill="#c22f3d" stroke="#6d1420" strokeWidth="1.500" strokeLinejoin="round" /><path d="M2 10h30" stroke="#6d1420" strokeWidth="1.500" /><path d="M7 13h4v4H7zm8 0h4v10h-4zm8 0h4v4h-4z" fill="#ffe08a" /></svg>
  return <span className="inline-flex gap-0.5" aria-hidden="true">{Array.from({ length: nivel }, (_, k) => <svg key={k} viewBox="0 0 24 24" className={`${className} w-auto`}><path d="M3 11 12 3l9 8v12H3Z" fill="#2f8f4e" stroke="#164d28" strokeWidth="1.500" strokeLinejoin="round" /><path d="M10 15h4v8h-4z" fill="#ffe08a" /></svg>)}</span>
}
const COLOR_REINO = { espejo: '#3f5fae', promesa: '#8c2f45' }

function Escritura({ estado, i, mini, className = '' }) {
  const c = TABLERO[i], p = estado.planes[i]
  const banda = <div className="escritura-banda" style={{ background: COLOR_REINO[c.reino] }}>{!mini && <p className="text-sm leading-tight">Escritura de dominio</p>}<h3 className={`font-cuento leading-tight text-balance ${mini ? 'text-lg' : 'text-2xl'}`}>{c.nombre}</h3></div>
  if (mini) return <div className={`escritura ${className}`}>{banda}<div className="flex items-center justify-between gap-2 px-2 py-1.5"><span className="flex h-5 items-center">{p?.nivel ? <Casitas nivel={p.nivel} /> : 'Terreno'}</span><b className="tabular-nums">{renta(i, p?.nivel ?? 0)} ✨</b></div></div>
  return (
    <div className={`escritura ${className}`}>
      {banda}
      <table className="w-full leading-tight"><caption className="sr-only">Pago al caer aquí</caption><tbody>{NIVELES.map((n, k) => (
        <tr key={n} className={p?.nivel === k ? 'bg-[#d4af3755] font-bold' : ''}><th scope="row" className="py-1 pl-3 text-left font-[inherit]"><span className="inline-flex items-center gap-2">{n}<Casitas nivel={k} /></span></th><td className="pr-3 text-right font-bold tabular-nums">{renta(i, k)} ✨</td></tr>
      ))}</tbody></table>
      <p className="mx-3 mt-1 border-t border-[#33241b55] py-1.5 text-center text-base leading-tight">{p ? `De ${estado.jugadores[p.de].nombre}` : `Precio: ${c.precio} ✨`}. Construir cuesta {costoMejora(i)} ✨</p>
    </div>
  )
}

const signo = (m) => `${m > 0 ? '+' : '−'}${Math.abs(m).toLocaleString('es')} ✨`
const Billete = ({ m, nombre }) => (
  <li className={`billete ${m.monto > 0 ? 'entra' : 'sale'}`}><span className="shrink-0 whitespace-nowrap text-2xl font-bold tabular-nums">{signo(m.monto)}</span><span className="min-w-0 leading-tight"><b className="block truncate">{nombre}</b>{m.motivo}</span></li>
)

// Bienes de cada reino: fortuna, escrituras y cada movimiento de puntos.
function Bienes({ estado, rol, propio, alCerrar }) {
  const escondidos = propio ? (estado.regalos ?? []).filter((g) => g.de === rol).length : 0
  const j = estado.jugadores[rol]
  const mias = Object.keys(estado.planes).filter((i) => estado.planes[i].de === rol)
  const cuentas = (estado.cuentas ?? []).filter((m) => m.r === rol).reverse()
  return (
    <Ventana titulo={`Bienes de ${j.nombre}`} alCerrar={alCerrar} ancho="max-w-lg">
      <div className="flex items-center gap-3 pr-10"><Retrato rol={rol} /><Titulo>Bienes de {j.nombre}</Titulo></div>
      <dl className="mt-4 rounded-xl bg-[#d4af3730] p-3 text-lg leading-snug">
        {[['Polvo para gastar', j.polvo], ['Valor de sus dominios', invertido(estado, rol)]].map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt>{k}</dt><dd className="tabular-nums">{v.toLocaleString('es')} ✨</dd></div>)}
        <div className="mt-1.5 flex justify-between gap-3 border-t border-[#a88422] pt-1.5 text-xl font-bold"><dt>Fortuna total</dt><dd className="tabular-nums">{riqueza(estado, rol).toLocaleString('es')} ✨</dd></div>
      </dl>
      <p className="mt-2 leading-snug">Gana quien llegue a {META.toLocaleString('es')} ✨ de fortuna o tenga más al terminar la ronda {RONDAS}. Comprar no te quita fortuna: el polvo se convierte en dominio.</p>
      {escondidos > 0 && <p className="mt-2 flex items-center gap-2"><Gift size={20} className="shrink-0 text-vino" aria-hidden="true" />{escondidos === 1 ? 'Tienes 1 regalo escondido.' : `Tienes ${escondidos} regalos escondidos.`}</p>}
      <h3 className="mt-5 font-cuento text-xl">Escrituras</h3>
      {mias.length ? <div className="mt-2 grid grid-cols-2 gap-2.5">{mias.map((i) => <Escritura key={i} mini estado={estado} i={+i} />)}</div> : <p>Todavía no tiene dominios.</p>}
      <h3 className="mt-5 font-cuento text-xl">Movimientos</h3>
      {cuentas.length ? <ul className="mt-1 divide-y divide-[#a88422]/30">{cuentas.map((m) => (
        <li key={m.id} className="flex items-baseline gap-3 py-1.5 leading-snug"><span className="min-w-0 flex-1">{m.motivo}</span><b className={`tabular-nums ${m.monto > 0 ? 'text-[#256b3c]' : 'text-vino'}`}>{signo(m.monto)}</b><span className="w-16 text-right tabular-nums">{m.saldo.toLocaleString('es')}</span></li>
      ))}</ul> : <p>Empieza con {INICIO.toLocaleString('es')} ✨. Aquí se anotará cada punto que entre o salga.</p>}
    </Ventana>
  )
}

const CaraDado = ({ valor }) => <span className="cara-dado">{Array.from({ length: 9 }, (_, i) => (CARAS[valor].includes(i + 1) ? <i key={i} className={valor === 1 ? 'as' : ''} /> : <span key={i} />))}</span>
const Resultado = ({ dados: [a, b] }) => (
  <div className="resultado" role="img" aria-label={`Dados: ${a} y ${b}, total ${a + b}`}><CaraDado valor={a} /><CaraDado valor={b} /><b className="font-cuento text-4xl tabular-nums">= {a + b}</b></div>
)

function Jugador({ estado, rol, activo, enLinea, yo, alAbrir }) {
  const j = estado.jugadores[rol]
  return (
    <button type="button" onClick={alAbrir} title={`Ver escrituras y movimientos de ${j.nombre}`} className={`pointer-events-auto flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl text-left hover:brightness-115 border p-2 bajo:rounded-xl bajo:p-1.5 transition ${activo ? 'border-oro bg-[#4a3038]/90' : 'border-white/25 bg-noche/70'}`}>
      <Retrato rol={rol} className="size-12 lg:size-14 bajo:size-9" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 font-cuento text-lg leading-tight bajo:text-base bajo:leading-none"><span className="truncate">{j.nombre}</span>
          {enLinea != null && <span title={enLinea ? 'En línea' : 'Sin conexión'} className={`size-2.5 shrink-0 rounded-full ${enLinea ? 'bg-emerald-400' : 'bg-white/30'}`} />}</p>
        <p className="text-xl font-bold leading-tight tabular-nums text-[#f3d77f] bajo:text-base">{j.polvo.toLocaleString('es')} ✨</p>
        <p className="truncate text-sm leading-tight text-white/85 tabular-nums">Fortuna {riqueza(estado, rol).toLocaleString('es')}{yo ? ' · Tú' : ''}{j.espera ? ' · en la niebla' : ''}</p>
      </div>
    </button>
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

/* ───────────────────────── 6) MUNDO 3D ───────────────────────── */
// El tablero mide 13×13 unidades: esquinas de 2.5 y casillas de 2 × 2.5.

// `leer`: pausa con los dados quietos para ver los puntos antes de que la ficha avance.
const TIEMPO = { dados: 1900, leer: 1300, paso: 430, llegar: 450 }
const corte = (n) => (n === 0 ? -6.5 : n === 6 ? 6.5 : 2 * n - 6)
const centro3D = (i) => { const [f, c] = celda(i); return [(corte(c) + corte(c + 1)) / 2, (corte(f) + corte(f + 1)) / 2] }
const casillaEn = (x, z) => TABLERO.findIndex((_, i) => { const [f, c] = celda(i); return x >= corte(c) && x <= corte(c + 1) && z >= corte(f) && z <= corte(f + 1) })
const giroCasilla = (i) => (i % 5 === 0 ? [-45, 45, 135, -135][i / 5] : [0, 90, 180, -90][Math.floor(i / 5)]) * (Math.PI / 180)
const suave = (k) => k * k * (3 - 2 * k)
const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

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
    u.caja(2.3, 1.7, 2, '#8c2f45', 0, 0.9, -1.2); u.caja(2.5, 0.35, 2.2, '#a83a55', 0, 1.9, -1.2); u.caja(0.36, 2.12, 2.24, '#e0b84a', 0, 1.04, -1.2)
    for (const x of [-0.42, 0.42]) { const l = u.toro(0.36, 0.1, '#e0b84a', x, 2.4, -1.2); l.rotation.z = x } u.simbolos(['★', '?', '♥', '✦'], 14, '#ffe08a')
    u.visita('sorpresa:1', 'mapache', 1.4, 0, 2.08, -0.6); u.visita('sorpresa:2', 'dragon', 1.9, 0, 2.08, -0.6)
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
      // Figura que solo aparece mientras esa carta está abierta.
      visita: (carta, n, h, x, y, z) => { const s = u.img(n, h, x, y, z); s.visible = false; visitas.push([carta, s]); u.flota(s, 0.05) },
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
    return { sc, anims, vestir(rol, carta) {
      for (const [c, s] of visitas) s.visible = c === carta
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
      activo?.vestir(p.rolMundo, estado.pendiente?.carta)
    },
    destruir() {
      cancelAnimationFrame(cuadro); observador.disconnect(); control.dispose()
      lienzo.removeEventListener('pointerdown', alBajar, true); lienzo.removeEventListener('pointerup', alSubir); lienzo.removeEventListener('webglcontextlost', alPerder)
      for (const s of [esc, ...Object.values(mundos).map((m) => m.sc)]) s.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose() } })
      render.dispose()
    },
  }
}

function Mundo3D({ alTocar, alListo, alFallar, motorRef, ...props }) {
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

/* ───────────────────────── 7) PANTALLAS ───────────────────────── */

const ACCION = {
  conoces: 'juega Espejo de los Dos', dibujo: 'juega Pincel Encantado', latidos: 'juega Dos Latidos', sorpresa: 'encontró una sorpresa', regalo: 'encontró un regalo escondido',
  comprar: 'decide si toma este dominio', mejorar: 'decide si construye', renta: 'elige cómo pagar', 'favor-pedir': 'piensa un Favor Real', 'favor-aceptar': 'decide si concede el favor',
  carta: 'tiene una carta abierta', torre: 'busca salir de la niebla', hechizo: 'enfrenta el hechizo', portal: 'mira a través del portal', jardin: 'descansa en el jardín',
}

function Evento({ lado, estado, puedo, ocupado, enviar, alCerrar }) {
  const p = estado.pendiente
  const yo = estado.jugadores[p.actor]
  const pareja = estado.jugadores[otro(p.actor)]
  const c = TABLERO[p.casilla ?? (p.tipo.startsWith('favor') ? 0 : yo.pos)]
  const I = p.tipo === 'regalo' ? Gift : c.icono
  const nombreCarta = p.tipo === 'regalo' ? 'Un regalo secreto' : p.tipo.startsWith('favor') ? 'Favor Real' : c.nombre
  const hacer = (tipo, extra) => enviar({ tipo, por: p.actor, pid: p.id, ...extra })
  const B = (texto, tipo, estilo = 'oro', off = false) => <Boton key={texto} estilo={estilo} disabled={off || ocupado} onClick={() => hacer(tipo)} className="w-full">{texto}</Boton>
  const nivel = estado.planes[p.casilla]?.nivel ?? 0
  const vales = c.vales && valesDe(estado, p.casilla)
  const conEscritura = ['comprar', 'mejorar', 'renta'].includes(p.tipo)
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

/* ── Juegos para dos ── */
const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms))
const COLORES = ['#33241b', '#c22f3d', '#e08a2e', '#2f8f4e', '#2f5fb0']
const NOMBRE_COLOR = ['Café', 'Rojo', 'Naranja', 'Verde', 'Azul']
const Lienzo = ({ trazos, children, ...p }) => (
  <svg viewBox="0 0 1000 750" className="lienzo" {...p}>{trazos.map((t, i) => <polyline key={i} points={t.p.join(' ')} fill="none" stroke={COLORES[t.c] ?? COLORES[0]} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />)}{children}</svg>
)
const Espera2 = ({ children }) => <p role="status" className="mt-3 rounded-lg bg-[#d4af3730] p-2.5 text-center text-lg leading-snug">{children}</p>

function Conoces({ estado, P, rol, enLinea, hacer, n }) {
  const { q, opciones } = pregunta(estado, P)
  const dadas = P.respuestas ?? {}
  const [pasada, setPasada] = useState(false)
  const [mia, setMia] = useState(null)
  const quien = enLinea ? rol : dadas[P.actor] == null ? P.actor : otro(P.actor)
  const pareja = otro(quien)
  if (P.fin) return <><p className="font-cuento text-2xl leading-snug text-balance">{q}</p>
    <dl className="mt-3 grid grid-cols-2 gap-2.5">{[P.actor, otro(P.actor)].map((r) => <div key={r} className="rounded-xl bg-[#d4af3730] p-3 text-center"><dt className="truncate">{r === P.actor ? `${n(r)} eligió` : `${n(r)} pensó`}</dt><dd className="font-cuento text-xl leading-tight">{opciones[dadas[r]]}</dd></div>)}</dl></>
  if (!enLinea && quien !== P.actor && !pasada) return <><p className="text-lg">Listo. Ahora le toca a {n(quien)} adivinar lo que eligió {n(P.actor)}.</p><Boton className="mt-4 w-full" onClick={() => setPasada(true)}>Soy {n(quien)}, ya tengo la pantalla</Boton></>
  const elegida = enLinea ? dadas[rol] ?? mia : null
  return <>
    <p className="text-lg">{quien === P.actor ? <>Responde con tu verdad, <b>{n(quien)}</b>. {n(pareja)} intentará adivinarla.</> : <><b>{n(quien)}</b>, ¿qué crees que eligió {n(P.actor)}?</>}{!enLinea && quien === P.actor && ` Que ${n(pareja)} no mire.`}</p>
    <p className="mt-2 font-cuento text-2xl leading-snug text-balance">{q}</p>
    <div className="mt-3 grid grid-cols-2 gap-2">{opciones.map((o, k) => <button key={o} type="button" aria-pressed={elegida === k} disabled={elegida != null}
      onClick={async () => { if (enLinea) setMia(k); if (!await hacer('RESPONDER', { opcion: k }, quien)) setMia(null) }}
      className={`min-h-14 rounded-xl border-2 px-2.5 py-2 text-lg leading-tight ${elegida === k ? 'border-vino bg-vino font-bold text-pergamino' : 'border-[#a88422]/60 bg-white/70 enabled:hover:bg-[#d4af3740] disabled:opacity-60'}`}>{o}</button>)}</div>
    {enLinea && (elegida != null ? <Espera2>Esperando la respuesta de {n(pareja)}…</Espera2> : dadas[pareja] != null && <Espera2>{n(pareja)} ya respondió en secreto.</Espera2>)}
  </>
}

function Dibujo({ estado, P, rol, enLinea, hacer, vivo, n, pie }) {
  const soy = rol === P.actor, palabra = textoCarta(estado, P.carta)
  const [trazos, setTrazos] = useState(P.trazos ?? [])
  const [color, setColor] = useState(0)
  const [ver, setVer] = useState(enLinea)
  const [intento, setIntento] = useState('')
  const m = useRef({ trazos: P.trazos ?? [], rev: P.rev ?? 0, enviado: null, activo: null, reloj: 0, guarda: 0, montado: true }).current
  const mostrar = () => setTrazos([...m.trazos])

  // Quien dibuja: transmite los puntos nuevos en vivo y guarda el dibujo completo al levantar el dedo.
  const transmitir = () => {
    m.reloj = 0
    const i = m.trazos.length - 1, t = m.trazos[i]
    if (!t || !m.enviado) return
    const desde = m.enviado.i === i ? m.enviado.hasta : 0
    if (t.p.length > desde) vivo.emitir({ k: 'trazo', pid: P.id, rev: m.rev, i, c: t.c, desde, p: t.p.slice(desde) })
    m.enviado = { i, hasta: t.p.length }
  }
  const guardarDibujo = (en = 500) => {
    clearTimeout(m.guarda)
    m.guarda = setTimeout(async () => {
      const rev = m.rev
      const ok = await hacer('TRAZOS', () => ({ trazos: m.trazos, rev: m.rev }))
      if (m.montado && (!ok || rev !== m.rev) && m.activo == null) guardarDibujo(700)
    }, en)
  }
  useEffect(() => { m.montado = true; return () => { m.montado = false; clearTimeout(m.guarda); clearTimeout(m.reloj) } }, [])
  const lugar = (e) => { const b = e.currentTarget.getBoundingClientRect(); return [Math.round(limitar((e.clientX - b.left) / b.width) * 1000), Math.round(limitar((e.clientY - b.top) / b.height) * 750)] }
  const tinta = trazos.reduce((s, t) => s + t.p.length, 0), lleno = tinta >= TINTA - 4 || trazos.length >= 150
  const mover = {
    onPointerDown: (e) => {
      if (m.activo != null || lleno) return
      e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); m.activo = e.pointerId; clearTimeout(m.guarda)
      const [x, y] = lugar(e); m.trazos = [...m.trazos, { c: color, p: [x, y, x + 1, y] }]; m.rev += 1; m.enviado = { i: -1, hasta: 0 }; m.reloj ||= setTimeout(transmitir, 90); mostrar()
    },
    onPointerMove: (e) => {
      if (m.activo !== e.pointerId || lleno) return
      const [x, y] = lugar(e), t = m.trazos.at(-1)
      if (Math.hypot(x - t.p.at(-2), y - t.p.at(-1)) < 9) return
      m.trazos = [...m.trazos.slice(0, -1), { ...t, p: [...t.p, x, y] }]; m.rev += 1; m.reloj ||= setTimeout(transmitir, 90); mostrar()
    },
    onPointerUp: (e) => { if (m.activo !== e.pointerId) return; m.activo = null; clearTimeout(m.reloj); transmitir(); guardarDibujo() },
    onPointerCancel: (e) => { if (m.activo !== e.pointerId) return; m.activo = null; clearTimeout(m.reloj); transmitir(); guardarDibujo() },
  }
  const recortar = (largo) => { m.trazos = m.trazos.slice(0, largo); m.rev += 1; m.enviado = null; vivo.emitir({ k: 'corte', pid: P.id, rev: m.rev, largo }); mostrar(); guardarDibujo() }

  // Quien adivina: recibe los trazos en vivo; lo guardado corrige cualquier tramo perdido.
  useEffect(() => {
    if (soy && enLinea && !P.fin) return
    if ((P.rev ?? 0) >= m.rev && P.trazos) { m.trazos = P.trazos; m.rev = P.rev ?? 0; mostrar() }
  }, [P.rev, P.trazos?.length, P.fin])
  useEffect(() => {
    if (soy || !enLinea) return
    return vivo.oir((d) => {
      if (d.pid !== P.id || !(d.rev > m.rev)) return
      if (d.k === 'corte') m.trazos = m.trazos.slice(0, d.largo)
      else if (d.k === 'trazo' && Array.isArray(d.p)) { const c = [...m.trazos]; if (d.i > c.length) return; c[d.i] = { c: d.c, p: [...(c[d.i]?.p.slice(0, d.desde) ?? []), ...d.p] }; m.trazos = c }
      else return
      m.rev = d.rev; mostrar()
    })
  }, [soy, enLinea, P.id])

  const intentos = P.intentos ?? []
  if (P.fin) return <div className="mx-auto max-w-80 bajo:max-w-56"><Lienzo trazos={trazos} role="img" aria-label={`Dibujo de ${palabra}`} /></div>
  return (
    <div className="grid gap-3 bajo:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] bajo:items-start">
      <Lienzo trazos={trazos} role="img" aria-label={soy ? 'Hoja para dibujar con el dedo' : `Dibujo de ${n(P.actor)}`} {...(soy ? { ...mover, style: { cursor: 'crosshair', touchAction: 'none' } } : {})}>
        {!trazos.length && <text x="500" y="390" textAnchor="middle" fontSize="46" fill="#6a5647" className="pointer-events-none font-cuento italic">{soy ? 'Dibuja aquí con el dedo' : `${n(P.actor)} está por dibujar…`}</text>}
      </Lienzo>
      <div className="min-w-0 space-y-2.5">
        {soy ? <>
          <div className="flex items-center justify-between gap-1" role="group" aria-label="Pinceles">
            {COLORES.map((c, k) => <button key={c} type="button" aria-label={NOMBRE_COLOR[k]} aria-pressed={color === k} onClick={() => setColor(k)} className={`size-9 shrink-0 rounded-full border-2 border-white shadow ${color === k ? 'ring-3 ring-oro' : ''}`} style={{ background: c }} />)}
            <Icono icono={Undo2} etiqueta="Deshacer" disabled={!trazos.length} onClick={() => recortar(m.trazos.length - 1)} className="hover:bg-black/10! disabled:opacity-40" />
            <Icono icono={Trash2} etiqueta="Borrar todo" disabled={!trazos.length} onClick={() => recortar(0)} className="hover:bg-black/10! disabled:opacity-40" />
          </div>
          {lleno && <p className="text-center">Se acabó la tinta. Borra algo para seguir.</p>}
          <button type="button" onClick={() => setVer((v) => !v)} className="min-h-11 w-full rounded-lg bg-[#d4af3738] px-3 py-1.5 text-center text-lg leading-tight">{ver ? <>Dibuja: <b className="font-cuento text-2xl">{palabra}</b>{!enLinea && ' (toca para tapar)'}</> : `Ver la palabra. Que ${n(otro(rol))} no mire.`}</button>
          {enLinea && intentos.length > 0 && <p role="status" className="text-center leading-tight">{n(otro(rol))} dice: <b>{intentos.at(-1)}</b></p>}
          <Boton className="w-full" disabled={!trazos.length} onClick={() => { clearTimeout(m.guarda); hacer('LISTO', () => ({ trazos: m.trazos })) }}>¡{n(otro(rol))} adivinó!</Boton>
        </> : <>
          <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); const t = intento; if (t.trim()) { setIntento(''); if (!await hacer('ADIVINAR', { texto: t })) setIntento(t) } }}>
            <input aria-label="¿Qué es?" placeholder="¿Qué es?" className={CAMPO} maxLength={40} autoComplete="off" value={intento} onChange={(e) => setIntento(e.target.value)} />
            <Boton type="submit" disabled={!intento.trim()}>Decir</Boton>
          </form>
          {intentos.length > 0 && <p role="status" className="text-center leading-tight">Intentos: {intentos.join(', ')}</p>}
        </>}
        {pie}
      </div>
    </div>
  )
}

// Botón que cuenta toques, con pulso en vivo. Sirve con dedo, mouse y teclado.
function Toque({ alTocar, className = '', pulso, etiqueta, children, disabled }) {
  return <button type="button" aria-label={etiqueta} disabled={disabled} className={`toque ${className}`} onPointerDown={(e) => { e.preventDefault(); alTocar() }} onKeyDown={(e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); alTocar() } }}><span key={pulso} className="pum">{children}</span></button>
}
const Puntos = ({ van, de }) => <span className="mt-1.5 flex justify-center gap-1" aria-hidden="true">{Array.from({ length: de }, (_, k) => <i key={k} className={`size-2 rounded-full ${k < van ? 'bg-vino' : 'bg-black/20'}`} />)}</span>

// Los dos tocan: en línea cada quien ve el pulso del otro; en una pantalla hay un botón para cada persona.
function useToques({ P, rol, enLinea, vivo, tope, alCompletar, ritmo }) {
  const [van, setVan] = useState({ princesa: 0, principe: 0 })
  const m = useRef({ princesa: [], principe: [], hecho: {} }).current
  const poner = (r, k) => setVan((v) => ({ ...v, [r]: k }))
  useEffect(() => enLinea ? vivo.oir((d) => { if (d.pid === P.id && d.k === 'toque') poner(otro(rol), limitar(+d.van || 0, 0, tope)) }) : undefined, [enLinea, P.id, rol])
  const tocar = async (r) => {
    if (m.hecho[r]) return
    const t = performance.now(), l = m[r]
    if (l.length && t - l.at(-1) < (ritmo ? 150 : 60)) return
    if (ritmo && l.length && t - l.at(-1) > 2600) l.length = 0
    l.push(t)
    const k = ritmo ? l.length - 1 : l.length
    poner(r, k); sonar('paso'); navigator.vibrate?.(18)
    if (enLinea) vivo.emitir({ k: 'toque', pid: P.id, van: k })
    if (k < tope) return
    m.hecho[r] = true
    const pasos = l.slice(1).map((x, i) => x - l[i]).sort((a, b) => a - b)
    if (!await alCompletar(r, pasos[Math.floor(pasos.length / 2)])) { m.hecho[r] = false; l.length = 0; poner(r, 0) }
  }
  return [van, tocar]
}

function Latidos({ P, rol, enLinea, hacer, vivo, n }) {
  const [van, tocar] = useToques({ P, rol, enLinea, vivo, tope: LATIDOS, ritmo: true, alCompletar: (r, ms) => hacer('RITMO', { ms }, r) })
  const listo = (r) => P.ritmos?.[r] != null
  if (P.fin) return <div className="text-center"><p className="font-cuento text-6xl text-vino tabular-nums">{P.sincronia} %</p><div className="mx-auto mt-2 h-3 max-w-72 overflow-hidden rounded-full bg-black/15"><div className="h-full rounded-full bg-vino" style={{ width: `${P.sincronia}%` }} /></div></div>
  return <>
    <p className="text-lg leading-snug">Toquen su corazón al mismo ritmo, como si fuera uno solo. {enLinea ? 'Cuenten juntos en la llamada.' : 'Cada quien toca el suyo.'}</p>
    <div className="mt-3 grid grid-cols-2 gap-3">{(enLinea ? [rol, otro(rol)] : ROLES).map((r) => {
      const mio = !enLinea || r === rol, k = listo(r) ? LATIDOS : van[r]
      return <div key={r} className="min-w-0 text-center">
        <Toque etiqueta={`Corazón de ${n(r)}`} disabled={!mio || listo(r)} pulso={k} alTocar={() => tocar(r)} className={mio ? '' : 'ajeno'}><Heart className="size-20 bajo:size-16" fill="currentColor" style={{ color: r === 'princesa' ? '#c22f3d' : '#2f5fb0' }} /></Toque>
        <Puntos van={k} de={LATIDOS} /><p className="mt-1 truncate leading-tight">{listo(r) ? `${n(r)}: listo` : enLinea && r === rol ? 'Toca aquí' : n(r)}</p></div>
    })}</div>
    {enLinea && listo(rol) && <Espera2>Esperando los latidos de {n(otro(rol))}…</Espera2>}
  </>
}

const Visitante = ({ n }) => <img src={`/figuras/${n}.webp`} alt="" className="mx-auto my-2 h-28 shrink-0 bajo:my-0 bajo:h-12" />

function Dragon({ lado, P, rol, enLinea, hacer, vivo, n }) {
  const [van, tocar] = useToques({ P, rol, enLinea, vivo, tope: GOLPES, alCompletar: (r) => hacer('GOLPES', {}, r) })
  const k = (r) => P.golpes?.[r] ?? van[r], vida = GOLPES * 2 - k('princesa') - k('principe')
  if (P.fin) return lado ? null : <Visitante n="dragon" />
  return <>
    <div className="bajo:flex bajo:items-center bajo:gap-3"><p className="text-lg leading-snug">Este dragón cuida la distancia y nadie puede vencerlo a solas. ¡Lancen hechizos los dos!</p>{!lado && <Visitante n="dragon" />}</div>
    <div className="mt-2 text-center">
      <div className="mx-auto mt-2 h-3.5 max-w-72 overflow-hidden rounded-full bg-black/15" role="progressbar" aria-label="Vida del dragón" aria-valuenow={vida} aria-valuemin={0} aria-valuemax={GOLPES * 2}><div className="h-full rounded-full bg-vino" style={{ width: `${vida / GOLPES * 50}%` }} /></div></div>
    <div className="mt-3 grid grid-cols-2 gap-3">{(enLinea ? [rol, otro(rol)] : ROLES).map((r) => { const mio = !enLinea || r === rol, ya = k(r) >= GOLPES
      return mio ? <Toque key={r} etiqueta={`Hechizo de ${n(r)}`} disabled={ya} pulso={k(r)} alTocar={() => tocar(r)} className="hechizo"><Sparkles className="mx-auto size-7" /><span className="block truncate font-bold">{ya ? '¡Listo!' : enLinea ? '¡Hechizo!' : n(r)}</span><span className="tabular-nums">{k(r)} de {GOLPES}</span></Toque>
        : <div key={r} className="hechizo ajeno grid place-content-center text-center"><span className="block truncate font-bold">{n(r)}</span><span className="tabular-nums">{k(r)} de {GOLPES}</span></div> })}</div>
  </>
}

function Estrellas({ P, rol, hacer, n }) {
  const [paso, setPaso] = useState(-1) // -1 sin empezar; ESTRELLAS al terminar
  const [cuantas, setCuantas] = useState(0)
  const [hay, setHay] = useState(false)
  const lugares = useMemo(() => Array.from({ length: ESTRELLAS }, () => [8 + Math.random() * 74, 6 + Math.random() * 62]), [])
  useEffect(() => { if (paso < 0 || paso >= ESTRELLAS) return; setHay(true); const t = setTimeout(() => setPaso(paso + 1), 1000); return () => clearTimeout(t) }, [paso])
  if (P.fin) return <p className="text-center text-6xl" aria-hidden="true">🌠</p>
  if (rol !== P.actor) return <Espera2>{n(P.actor)} está atrapando estrellas para los dos reinos…</Espera2>
  if (paso < 0) return <><p className="text-lg leading-snug">¡Llueven estrellas! Toca todas las que puedas. Cada una da 5 ✨ a cada reino.</p><Boton className="mt-4 w-full" onClick={() => setPaso(0)}>Atrapar estrellas</Boton></>
  if (paso >= ESTRELLAS) return <><p className="text-center text-lg">Atrapaste <b>{cuantas}</b> de {ESTRELLAS}.</p><Boton className="mt-3 w-full" onClick={() => hacer('ATRAPAR', { cuantas })}>Repartir estrellas</Boton></>
  const [x, y] = lugares[paso]
  return <><div className="cielito">{hay && <button key={paso} type="button" aria-label="Estrella" onPointerDown={(e) => { e.preventDefault(); setHay(false); setCuantas((k) => k + 1); sonar('moneda') }} onKeyDown={(e) => { if (e.key === 'Enter') { setHay(false); setCuantas((k) => k + 1) } }} style={{ left: `${x}%`, top: `${y}%` }}><Star size={40} fill="#ffe08a" color="#fff6d0" /></button>}</div><p className="mt-2 text-center text-lg tabular-nums">{cuantas} atrapadas, quedan {ESTRELLAS - paso - 1}</p></>
}

function Beso({ lado, estado, P, rol, enLinea, hacer, n }) {
  if (P.fin) return lado ? <p className="text-center text-5xl" aria-hidden="true">💋</p> : <Visitante n="mapache" />
  return <>
    {!lado && <Visitante n="mapache" />}
    <p className="text-lg leading-snug">Este mapache ladrón se llevó un beso de {n(P.actor)}. {enLinea ? `Para recuperarlo, ${n(P.actor)} debe mandar uno a la cámara.` : `Para recuperarlo, ${n(P.actor)} debe darle uno de verdad a ${n(otro(P.actor))}.`}</p>
    {rol === P.actor ? <div className="mt-4 space-y-2.5"><Boton className="w-full" onClick={() => hacer('SI')}>Beso recuperado. +40 ✨</Boton><Boton estilo="claro" className="w-full" onClick={() => hacer('PAGAR')}>Dejar que escape (−{Math.min(30, estado.jugadores[rol].polvo)} ✨)</Boton></div>
      : <Espera2>¡Prepárate para recibir un beso!</Espera2>}
  </>
}

const TITULO_SORPRESA = ['Lluvia de estrellas', 'Ladrón de besos', 'El dragón de la distancia']
function Juego({ lado, juego, rol, alCerrar }) {
  const { estado, enviar, error, sala, vivo } = juego
  const P = estado.pendiente, enLinea = sala.modo === 'linea', soy = rol === P.actor
  const n = (r) => estado.jugadores[r].nombre
  const c = TABLERO.find((x) => x.tipo === P.tipo), I = c.icono
  const sorpresa = P.tipo === 'sorpresa' ? +P.carta.split(':')[1] : null
  const abierto = useRef(true)
  useEffect(() => { abierto.current = true; return () => { abierto.current = false } }, [])
  // Si justo se está guardando otra cosa, insiste un momento para no perder el toque.
  const hacer = async (tipo, extra = {}, por = rol) => {
    for (let k = 0; k < 12; k++) {
      if (await enviar({ tipo, por, pid: P.id, ...(typeof extra === 'function' ? extra() : extra) })) return true
      if (!abierto.current) return false
      await pausa(220)
    }
    return false
  }
  const Pieza = P.tipo === 'sorpresa' ? [Estrellas, Beso, Dragon][sorpresa] ?? Beso : { conoces: Conoces, dibujo: Dibujo, latidos: Latidos }[P.tipo]
  const titulo = sorpresa == null ? c.nombre : TITULO_SORPRESA[sorpresa]
  const cambiar = ['conoces', 'dibujo'].includes(P.tipo) && !P.cambiada && !Object.keys(P.respuestas ?? {}).length
  const pie = !P.fin && soy && sorpresa !== 1 && <div className="mt-3 flex gap-2">{cambiar && <Boton estilo="claro" className="min-w-0 flex-1 px-2!" onClick={() => hacer('CAMBIAR')}>{P.tipo === 'dibujo' ? 'Otra palabra' : 'Otra pregunta'}</Boton>}<Boton estilo="claro" className="min-w-0 flex-1 px-2!" onClick={() => hacer('NO')}>Saltar</Boton></div>
  return (
    <Ventana carta lado={lado && P.tipo !== 'dibujo'} titulo={titulo} ancho={P.tipo === 'dibujo' ? 'max-w-lg bajo:max-w-3xl' : 'max-w-md'} alCerrar={alCerrar} cerrar="Ver el tablero">
      <div className="mb-3 flex items-center gap-3 pr-10 bajo:mb-2">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-vino text-[#f3d77f] ring-2 ring-oro ring-offset-2 ring-offset-pergamino bajo:size-9"><I size={22} aria-hidden="true" /></span>
        <div className="min-w-0"><Titulo className="text-2xl!">{titulo}</Titulo><p className="text-base leading-tight">Turno de {n(P.actor)}, juegan los dos</p></div>
      </div>
      <Pieza key={P.id} {...{ lado, estado, P, rol, enLinea, hacer, vivo, n, pie }} />
      {P.fin && <div className="mt-3 text-center" role="status"><p className="font-cuento text-2xl leading-tight text-balance">{P.fin.texto}</p>
        <p className="mt-1 text-lg font-bold">{P.fin.monto ? `+${P.fin.monto} ✨ para cada reino${P.fin.piedra ? ' y una piedra de luz' : ''}` : 'Nadie pierde puntos.'}</p></div>}
      {error && <p role="alert" className="mt-3 text-center font-bold text-vino">{error}</p>}
      {P.fin ? soy ? <Boton className="mt-4 w-full" onClick={() => hacer('SEGUIR')}>Seguir la aventura</Boton> : <Espera2>{n(P.actor)} continúa cuando estén listos.</Espera2>
        : P.tipo !== 'dibujo' && pie}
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
      {sello && !moviendo && <div className="sellada" key={sello.id} role="status"><Escritura estado={estado} i={sello.i} /><span className="cera">{estado.planes[sello.i].nivel ? 'Construido' : 'Vendido'}</span></div>}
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
