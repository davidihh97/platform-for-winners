# Plataforma For Winners · platform.forwinnersec.com

Plataforma de estudio para estudiantes que pagan el curso. Con **un solo pago** acceden a los cursos de admisión de **todas las universidades** (34 instituciones; la UTN con contenido completo): tema por tema, con teoría, ejercicios y simuladores que se pueden repetir sin límite.

Mismo diseño que forwinnersec.com (tinta azul marino, Inter, líneas finas, modo oscuro automático) y la misma infraestructura: **Cloudflare Workers + D1**, sin servicios extra.

```
platform.forwinnersec.com  (este repositorio: Worker + app React)          admin.forwinnersec.com
        │  lee pf_content publicado, escribe pf_students/pf_orders           │ Plataforma → Pagos / Editor
        ▼                                                                    ▼
   Base D1 "for-winners-db"  ◄────────── la misma para la web, el panel y la plataforma
```

## Pantallas

| Ruta | Qué hace |
|---|---|
| `/ingresar`, `/registro` | Ingreso y creación de cuenta (nombre, correo, cédula validada, celular 09…, contraseña). |
| `/pago` | «Activa tu acceso»: monto ($50), datos bancarios y **código** para el concepto (ej. FWKHYVU). Botón **Enviar comprobante por WhatsApp** (mensaje con nombre, cédula, monto y código) o subir la foto/número aquí. Se actualiza sola y entra al curso cuando el equipo activa el acceso. |
| `/` | Listado de universidades (primero las que tienen más lecciones) con buscador, filtros y progreso. |
| `/u/<universidad>` | Datos del examen, **selector de facultad** (filtra materias y simulador) y temario por materia → unidad → tema. |
| `/u/<universidad>/<tema>` | Teoría + ejercicios con datos al azar (se corrigen en el servidor). |
| `/u/<universidad>/simulador` | Simulador cronometrado de 20, 40 o 60 preguntas con las materias de la facultad elegida. |
| `/cuenta` | Datos, vigencia del acceso y cambio de contraseña. |

## Pago por transferencia con verificación manual

1. Al registrarse, el estudiante recibe una orden de **$50** (precio editable) con un **código** (`FW` + 5 caracteres) para el concepto.
2. Transfiere y envía el comprobante **por WhatsApp** o lo sube en la pantalla de pago (la orden pasa a «revisar»).
3. En **admin.forwinnersec.com → Plataforma → Pagos** aparece la notificación (contador en el menú y aviso del navegador). Se compara con el estado de cuenta (o el correo del banco que llega a pagos@forwinnersec.com → Gmail) y se pulsa **Activar**: el acceso queda activo por `accessDays` días. **Rechazar** pide un motivo que el estudiante ve en su pantalla.

## Evaluación de cada tema

Cada tema tiene cuatro pestañas: **Teoría**, **Práctica** (libre, con la explicación al calificar), **Evaluación** y **Mis intentos**.

- La evaluación trae `evalQuestions` preguntas (10 por defecto), eligiendo primero los ejercicios que el estudiante **vio menos veces**; en un mismo intento no se repite una pregunta y las plantillas cambian sus datos.
- Con `passScore` % o más (70 por defecto) el tema queda **dominado** (✓ en el temario). No bloquea: el estudiante puede ir al tema que quiera, y se le sugiere el siguiente.
- En **Mis intentos** ve solo la nota de cada intento anterior y, al abrirlo, cada pregunta con su respuesta, la correcta y la explicación (filtro «solo las que fallé»). Lo mismo para los simuladores.
- Cada respuesta se guarda en `pf_attempt_items` (migración `0003`). Ambos valores se editan en el panel (General).

## Editor (admin.forwinnersec.com → Plataforma → Editor)

Todo el contenido vive en la tabla `pf_content` como documentos JSON con **borrador** y **publicado**; la plataforma solo muestra lo publicado (se actualiza en ≤ 30 s). Cada publicación queda en `pf_content_history`.

- `general`: precio, días de acceso, WhatsApp, **banco** (nombre, tipo, número, titular, RUC) y todos los textos de ingreso, registro, pago y listado.
- `uni:<id>`: datos del examen, facultades (materias que evalúa cada una), temario materia → unidad → tema (cada tema puede apuntar a una lección) y si se muestra.
- `lesson:<id>`: título, materia, palabras clave (para usarla en temas de otras universidades), teoría en bloques (`h`, `p`, `ex`, `tip`, `list`, `formula`) y ejercicios.

Ejercicios (`worker/engine.js`, copiado igual en el panel para la vista previa):
- **fija**: pregunta y opciones; la primera es la correcta (se barajan al mostrar).
- **plantilla**: datos al azar. `vars` (`'1..9'`, `'0.5..3:0.5'`, `'2,3,5'`, `'=a*b'`), `answer` (expresión), `wrong` (distractores), `where` (condición), `decimals`, `unit`. En el texto: `{a}`, `{=a*b}`, `{+b}` (con signo), `{*a}` (coeficiente), `{(b)}` (paréntesis si es negativo).

Contenido inicial (`worker/defaults/`): se carga solo la primera vez (nunca pisa lo editado). **UTN** completa: 8 materias (Matemática, Física, Química, Biología, Anatomía, Lenguaje, Estadística, Emprendimiento), 46 lecciones y ~390 ejercicios, con sus 4 grupos de facultades. Las lecciones también aparecen en temas parecidos de otras universidades por palabras clave.

**Lecciones comunes** (`worker/defaults/comun/`, ~300 ejercicios): razonamiento numérico, lógico, abstracto y verbal, atención y concentración, historia y geografía del Ecuador, historia universal, ciudadanía, filosofía y ética, literatura, gramática, geometría, trigonometría, exponentes y logaritmos, inglés básico y computación. Una lección se reutiliza en cualquier universidad cuyo tema contenga una de sus palabras clave (`EXTRA_KEYWORDS` agrega palabras a las lecciones de la UTN para temas equivalentes). Con esto ~89 % de los temas de las demás universidades tienen clase; los que quedan son pruebas específicas (aptitud física, música, artes, kichwa/shuar, vocación docente) y se ven como «Próximamente».

**Temario de referencia** para las instituciones que publicaron solo sus áreas y no un desglose de temas (institutos públicos, UPEC, UNESUM, UTB, UTMACH, UTEQ): razonamiento verbal, numérico, lógico y abstracto, más atención o identidad nacional según la institución, con una nota visible y el enlace oficial. UTELVT usa el desglose de su página de temarios y Amawtay Wasi sus áreas de interculturalidad y plurinacionalidad (`worker/defaults/comun/index.js`). Cuando la institución publique su temario, edítalo desde el panel. Las universidades cuyo examen es solo de razonamiento (UCE, UPEC, Yachay) muestran sus áreas en «Qué evalúa» (campo `areas`, editable en Datos del examen).

Para agregar o quitar universidades y clases: Editor → «Nuevo documento» (en blanco o copiando otro) y «Eliminar». Un tema sin lección asignada busca una por palabras clave; si no encuentra, se muestra como «Próximamente».

Nota: la carga inicial solo inserta documentos que no existen. Si ya cargaste una versión anterior en una base local, borra las filas `uni:*` de `pf_content` (o toda la tabla) para recibir el temario actualizado.

## Protección del contenido (capturas y grabación)

Ningún sitio web puede impedir al 100 % una captura o grabación de pantalla. Netflix lo logra solo con sus **videos**, usando DRM del sistema operativo (la grabación sale en negro). Para texto y ejercicios la plataforma combina (`src/lib/Shield.jsx`):

- **Marca de agua** con el nombre, la cédula, la fecha y la hora del estudiante sobre todo el contenido: cualquier captura que circule identifica quién la filtró. Se redibuja cada 20 s en otra posición; si se borra con las herramientas del navegador, la página se recarga.
- El contenido **se oculta** cuando la ventana pierde el foco o la pestaña se oculta (al abrir Recortes, cambiar de app, etc.) y al presionar las teclas de captura (Impr Pant, Win + Shift, Cmd + Shift en Mac).
- Sin copiar, seleccionar, clic derecho, arrastrar ni imprimir.
- **Una sola sesión por cuenta**: al ingresar en otro equipo se cierra la anterior (evita compartir la cuenta).
- Las **respuestas nunca llegan al navegador**: los ejercicios se corrigen en el servidor; las lecciones solo se entregan a cuentas con pago activo. Límite de 400 preguntas por hora por estudiante.

Cuando se agreguen **clases en video**, se pueden servir con DRM (Widevine/FairPlay, por ejemplo con un servicio de video con DRM) para que la grabación salga en negro, igual que Netflix.

## Puesta en marcha (una sola vez)

```bash
npm install
npx wrangler d1 migrations apply for-winners-db --remote   # crea las tablas pf_* (npm run db:migrate)
npm run deploy                                              # compila y publica en platform.forwinnersec.com
```

Orden: primero `npm run db:migrate` y publicar esta plataforma; después publicar el panel admin. Luego, en el panel: **Plataforma → Editor → General** pon el número de cuenta y los datos reales del banco y **Publicar**. El subdominio ya está en `routes` (Cloudflare crea DNS y certificado al publicar).

## Desarrollo

```bash
npm run db:migrate:local
npx vite build && npx wrangler dev --port 8789   # app + API en http://localhost:8789
```
`npm test` prueba el motor de ejercicios y todos los ejercicios iniciales.

## Base de datos (tablas pf_*)

`pf_students`, `pf_sessions`, `pf_orders`, `pf_attempts`, `pf_pending_answers` (`0001`), `pf_content`, `pf_content_history` (`0002`), `pf_attempt_items` (`0003`). `pf_bank_emails` queda de la versión con lectura automática de correos. Las migraciones de este repositorio se anotan en su propia tabla (`platform_migrations`) para no mezclarse con las de la web.
