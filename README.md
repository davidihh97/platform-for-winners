# Plataforma For Winners · platform.forwinnersec.com

Plataforma de estudio para estudiantes que pagan el curso. Con **un solo pago** acceden a los cursos de admisión de **todas las universidades** (34 instituciones, 1.282 temas del temario oficial): tema por tema, con teoría, ejercicios y simuladores que se pueden repetir sin límite.

Mismo diseño que forwinnersec.com (tinta azul marino, Inter, líneas finas, modo oscuro automático) y la misma infraestructura: **Cloudflare Workers + D1**, sin servicios extra.

```
platform.forwinnersec.com  (este repositorio: Worker + app React)
        │  tablas pf_*                      ▲ correo del banco (Email Routing → Worker)
        ▼                                   │
   Base D1 "for-winners-db"  ◄── la misma que forwinnersec.com y admin.forwinnersec.com
```

## Pantallas

| Ruta | Qué hace |
|---|---|
| `/ingresar`, `/registro` | Ingreso y creación de cuenta (nombre, correo, cédula validada, celular 09…, contraseña). |
| `/pago` | Datos para transferir: **monto único** (ej. $60,16) y **código** para el concepto (ej. FWKHYVU). Se actualiza sola y entra al curso apenas se acredita el pago. Opción «Ya transferí» con número y foto del comprobante. |
| `/` | Listado de universidades con buscador y filtros (razonamiento, conocimientos, Medicina, mis cursos) y progreso. |
| `/u/<universidad>` | Datos del examen, qué evalúa por facultad y el temario por materia → unidad → tema. |
| `/u/<universidad>/<tema>` | Teoría + ejercicios con datos al azar (se corrigen en el servidor). |
| `/u/<universidad>/simulador` | Simulador cronometrado de 20 preguntas con los temas de esa universidad. |
| `/cuenta` | Datos, vigencia del acceso y cambio de contraseña. |
| `/revision` | **Equipo**: pagos y correos del banco; activar o rechazar a mano. Se ingresa con el usuario del panel admin (permiso «Pagos»). |

## Pago por transferencia con activación automática

En Ecuador casi todos pagan por transferencia, así que la plataforma **lee los correos de notificación del banco**:

1. Al registrarse, el estudiante recibe una orden con un **monto único** (precio + 1 a 99 centavos al azar, distinto para cada orden abierta) y un **código** (`FW` + 5 caracteres).
2. Transfiere ese monto y escribe el código en el concepto.
3. El banco envía su correo de «Has recibido una transferencia» a **pagos@forwinnersec.com**. Cloudflare Email Routing se lo entrega a este Worker (`email()` en `worker/index.js`).
4. El Worker comprueba que el correo sea **auténtico**: remitente de un banco permitido (`BANK_SENDER_DOMAINS`) **y firma DKIM válida de ese banco**. Así nadie puede activar una cuenta enviando un correo falso.
5. Lee monto, código y número de comprobante (`worker/payments.js`) y busca la orden: primero por **código**; si no está, por **monto exacto** (solo si una única orden abierta tiene ese monto). Si coincide → **la cuenta se activa al instante**.
6. Lo que no se pudo emparejar (pagó otro valor, sin código, banco que escribe distinto) queda en `/revision` junto al comprobante que subió el estudiante, para activarlo con un clic.

Protecciones: un mismo comprobante del banco no activa dos cuentas; un pago menor al pedido no se activa solo; se ignoran las transferencias **enviadas**; el mensaje repetido se descarta.

> **Importante:** el formato de cada banco cambia. Las expresiones de `worker/payments.js` cubren los textos habituales («Has recibido una transferencia», «Monto: USD 60,37», «Concepto», «Comprobante»), pero hay que **probar con un correo real de tu banco** y ajustarlas si hace falta (ver «Probar con un correo real»). Las pruebas están en `test/payments.test.js` (`npm test`).

## Protección del contenido (capturas y grabación)

Ningún sitio web puede impedir al 100 % una captura o grabación de pantalla. Netflix lo logra solo con sus **videos**, usando DRM del sistema operativo (la grabación sale en negro). Para texto y ejercicios la plataforma combina (`src/lib/Shield.jsx`):

- **Marca de agua** con el nombre, la cédula, la fecha y la hora del estudiante sobre todo el contenido: cualquier captura que circule identifica quién la filtró. Se redibuja cada 20 s en otra posición; si se borra con las herramientas del navegador, la página se recarga.
- El contenido **se oculta** cuando la ventana pierde el foco o la pestaña se oculta (al abrir Recortes, cambiar de app, etc.) y al presionar las teclas de captura (Impr Pant, Win + Shift, Cmd + Shift en Mac).
- Sin copiar, seleccionar, clic derecho, arrastrar ni imprimir.
- **Una sola sesión por cuenta**: al ingresar en otro equipo se cierra la anterior (evita compartir la cuenta).
- Las **respuestas nunca llegan al navegador**: los ejercicios se corrigen en el servidor; las lecciones solo se entregan a cuentas con pago activo. Límite de 400 preguntas por hora por estudiante.

Cuando se agreguen **clases en video**, se pueden servir con DRM (Widevine/FairPlay, por ejemplo con un servicio de video con DRM) para que la grabación salga en negro, igual que Netflix.

## Contenido de los cursos

- **Temarios**: `worker/data/catalog.json`, generado del repositorio `for-winners-website` (`public/js/cronogramas.js` y `public/data/temarios.json`) con `npm run catalog`. Cada universidad: datos del examen, facultades y temario por materia/unidad/tema.
- **Lecciones**: `worker/lessons.js`. Cada lección es un concepto (ej. «Ecuaciones de primer grado») con teoría y un generador de ejercicios con datos al azar. Se reconoce en el temario de **todas** las universidades por su `match`, así una lección sirve para muchas. Hoy hay 5 de ejemplo (ecuaciones, sistemas 2×2, porcentajes, sucesiones, regla de tres); los temas sin lección muestran «Próximamente».
- Para agregar contenido: añade una lección en `worker/lessons.js` (teoría en bloques `{ h }`, `{ p }`, `{ ex }`, `{ tip }` y una función `gen()` que devuelve `{ q, options, answer, explain }`).

## Puesta en marcha (una sola vez)

```bash
npm install
npx wrangler d1 migrations apply for-winners-db --remote   # crea las tablas pf_* (npm run db:migrate)
npm run deploy                                              # compila y publica en platform.forwinnersec.com
```

1. **Datos de pago** en `wrangler.jsonc` → `vars`: `COURSE_PRICE`, `ACCESS_DAYS`, `BANK_NAME`, `BANK_ACCOUNT_TYPE`, `BANK_ACCOUNT`, `BANK_HOLDER`, `BANK_HOLDER_ID` (ahora tienen valores de ejemplo).
2. **Subdominio**: `routes` ya apunta a `platform.forwinnersec.com` como dominio propio; Cloudflare crea el DNS y el certificado al publicar.
3. **Correo del banco**:
   - Cloudflare → forwinnersec.com → **Email** → Email Routing → activar (agrega los registros MX).
   - Routing rules → *Custom address* `pagos@forwinnersec.com` → acción **Send to a Worker** → `platform-for-winners`.
   - En la banca en línea de la cuenta que recibe los pagos, pon **pagos@forwinnersec.com** como correo de notificaciones (lo mejor: así el correo llega con la firma DKIM original del banco). Si el banco no permite cambiarlo, reenvía esos correos desde tu Gmail a esa dirección con un filtro.
   - Opcional: `FORWARD_TO` (variable) para recibir también una copia en tu correo (debe estar verificado en Email Routing).
4. **Remitentes**: revisa `BANK_SENDER_DOMAINS` (dominios de los correos de tu banco).
5. **Revisión**: entra a `platform.forwinnersec.com/revision` con tu usuario del panel admin.

### Probar con un correo real
Haz una transferencia de prueba a la cuenta y abre `/revision` → «Correos del banco»: verás si se leyó el monto, el código y el comprobante, y por qué se ignoró si fue así (por ejemplo `sin firma DKIM válida del banco`). Con ese texto se ajustan las expresiones de `worker/payments.js` y se agrega un caso a `test/payments.test.js`.

## Desarrollo

```bash
npm run db:migrate:local
npx vite build && npx wrangler dev --port 8789   # app + API en http://localhost:8789
```
`.dev.vars` con `REQUIRE_DKIM="false"` permite simular correos del banco en local:

```bash
curl -X POST "http://localhost:8789/cdn-cgi/handler/email?from=notificaciones@pichincha.com&to=pagos@forwinnersec.com" --data-binary @correo.eml
```

## Base de datos (tablas pf_*)

`pf_students`, `pf_sessions`, `pf_orders`, `pf_bank_emails`, `pf_attempts`, `pf_pending_answers`, `pf_admin_sessions` (`migrations/0001_platform.sql`). Las migraciones de este repositorio se anotan en su propia tabla (`platform_migrations`) para no mezclarse con las de la web.
