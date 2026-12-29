# Dos Reinos, Un Destino

Un juego de mesa de cuento de hadas para enamorados a distancia. Cada persona juega desde su propio dispositivo: una crea la sala, la otra entra con un código, y los dados, las fichas y las cartas se mueven en los dos lados.

## El mundo 3D

- **Gira** el tablero arrastrando y **acércalo** con dos dedos o la rueda. El botón redondo lo vuelve a centrar.
- **Toca una casilla** para cruzar las nubes y visitar su mundo. Al caer en ella también viajas ahí.
- Funciona con el celular **vertical u horizontal**; se acomoda al girarlo.
- El **chat** aparece en las partidas en línea.
- Si un dispositivo no puede con el 3D, el juego cambia solo al tablero plano. También se elige en **Ajustes**.

## Cómo se juega

- Empiezan con 1,000 ✨ y ganan 200 ✨ cada vez que pasan por **El Portal del Alba**.
- Los **8 dominios** tienen su escritura y guardan vales reales. Crecen de Terreno a Torreta (una casita), Fortaleza (dos) y Palacio Real (hotel).
- **A distancia** salen retos rápidos para la llamada. Los planes con comida, películas o abrazos salen al jugar en **una sola pantalla**.
- Cuatro casillas son **juegos para los dos a la vez**:
  - **Espejo de los Dos:** responden en secreto; si coinciden, ganan.
  - **Pincel Encantado:** una persona dibuja en vivo y la otra adivina.
  - **Dos Latidos:** tocan un corazón al mismo ritmo.
  - **Feria de los Reinos:** quien llega elige el juego:
    - **Carrera de carruajes:** esquiva nubes, toma corazones y ve avanzar a tu pareja en vivo.
    - **Batalla con el dragón:** una persona ataca, la otra cubre con el escudo, y en cada asalto cambian.
    - **Tiro al corazón:** cinco flechas por persona a un blanco que se mueve.
    - **Lluvia de estrellas** y **Ladrón de besos**.
- Toca la Feria en el tablero para **practicar** cuando quieras, sin puntos.
- **Regalos secretos:** toca cualquier casilla para esconder una flor o una nota. Tu pareja la descubre al caer ahí. Cada quien puede tener dos escondidos.
- Las cartas **no se repiten**, ni en otra partida, hasta que hayan salido todas.
- Si caes en el dominio de tu pareja, pagas ✨ o concedes un **Favor Real**.
- Cada reto del Búho, pregunta del Oráculo o Favor Real cumplido enciende **1 piedra** del puente. Con 10 piedras antes de que acabe la ronda 15, la niebla se disipa y los dos se reencuentran.
- La **fortuna** es el polvo más el valor de los dominios. Gana quien llegue a 2,500 ✨ de fortuna o tenga más tras 15 rondas.
- Toca el marcador de cada reino para ver sus escrituras y **cada punto que entró o salió**.
- Quien gana dicta el **Decreto Real**.
- Cualquier carta se puede cambiar una vez o saltar, sin castigo.
- En **Cartas** pueden agregar sus propios retos y preguntas.
- Al terminar, **Crear Tarjeta de Victoria** genera una imagen vertical 9:16 para historias o TikTok.
- El **Libro de Promesas** guarda todo y se copia listo para WhatsApp.

## Cómo está hecho

| Archivo en `src/` | Qué contiene |
|---|---|
| `contenido.js` | Tablero, cartas y textos |
| `reglas.js` | Reglas del juego de mesa, sin pantalla |
| `sala.js` | Partida local y sala en línea |
| `sonido.js` | Sonidos y memoria del dispositivo |
| `piezas.jsx` | Botones, ventanas, dados y escrituras |
| `mundo3d.jsx` | Tablero y mundos en 3D |
| `juegos.jsx` | Espejo, dibujo y latidos |
| `feria/` | Un archivo por juego: `Carrera`, `Batalla`, `Tiro` y `Clasicos`; sus reglas están en `feria/reglas.js` |
| `App.jsx` | Pantallas de la partida |

Las pruebas se corren con `npm test`.

## Ponerlo en internet gratis

Se hace una sola vez. Solo una persona de la pareja necesita estas cuentas.

### 1. Base de datos en Supabase

1. Entra a [supabase.com](https://supabase.com), crea una cuenta y pulsa **New project**. Elige una región cercana.
2. Abre **SQL Editor**, pega todo el contenido de [`supabase/esquema.sql`](supabase/esquema.sql) y pulsa **Run**.
3. Arriba en tu proyecto pulsa **Connect** y copia dos datos:
   - la **URL del proyecto**, parecida a `https://abcdefgh.supabase.co`
   - la **publishable key**, que empieza con `sb_publishable_`

   Si no ves la llave ahí, está en **Settings → API Keys**. Si solo aparece la antigua llave `anon`, pulsa **Create new API keys**. La URL también está en **Integrations → Data API**.

> **Nunca** uses la llave *secret* ni *service_role* en este juego. La llave pública sí puede verse en el navegador: la tabla está cerrada y cada sala exige su código y la llave secreta de cada jugador.

### 2. Publicar en Vercel

1. Entra a [vercel.com](https://vercel.com) con tu cuenta de GitHub.
2. Pulsa **Add New → Project** e importa `Loving-Monopoly`. Vercel detecta Vite automáticamente.
3. Antes de publicar, abre **Environment Variables** y agrega:

   | Nombre | Valor |
   |---|---|
   | `VITE_SUPABASE_URL` | la URL del proyecto |
   | `VITE_SUPABASE_KEY` | la llave pública |

   Si conectaste Supabase desde Vercel (**Storage** o **Integrations**), sáltate este paso: el juego reconoce esas variables solo.

4. Pulsa **Deploy**. Al terminar tendrás el enlace del juego.

Si agregas o cambias las variables después, ve a **Deployments → Redeploy** para que se apliquen.

### 3. Jugar

Abran el enlace, uno pulsa **Crear sala** y comparte la invitación. Si alguien cierra la página, el botón **Continuar sala** lo devuelve a la partida. Si cambia de celular, la otra persona pulsa **Ajustes → Dejar entrar de nuevo a mi pareja** y entra otra vez con el código.

## Si algo falla

- **"Falta conectar los reinos"**: faltan las variables en Vercel, o falta volver a desplegar.
- **Un aviso sobre la llave o la dirección**: el juego detectó que se pegó el dato equivocado en Vercel. Corrígelo y vuelve a desplegar.
- **"Falta ejecutar el archivo esquema.sql"**: repite el paso 2 de Supabase.
- **"No hay conexión con los reinos"**: revisa que hayas ejecutado el SQL. Los proyectos gratuitos de Supabase se pausan tras un tiempo sin uso; se reactivan desde su panel.
- **No se ven animaciones**: tu sistema las tiene reducidas. Actívalas en **Ajustes → Activar animaciones**.

## Privacidad

Los nombres, promesas, cartas y mensajes del chat de una partida en línea se guardan en tu proyecto de Supabase, y las salas sin actividad durante 30 días se borran cuando alguien crea otra. En una sola pantalla, todo queda en el navegador. No escriban nada privado en este repositorio si es público.

## Desarrollo

```bash
npm install
cp .env.example .env.local   # y completa los dos valores
npm run dev
npm test
```

- `src/App.jsx`: el juego completo (contenido, reglas, sonido, salas, mundo 3D y pantallas).
- `supabase/esquema.sql`: tabla y funciones seguras de las salas.
- `public/figuras/`: las figuras. `*-ficha.webp` es para el tablero plano. Las nubes, la madera y el terreno se generaron para este juego.
- `docs/prompts-gemini.md`: prompts para crear más figuras.
