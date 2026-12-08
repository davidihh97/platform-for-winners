// Inglés básico (A1–A2) y computación / competencias digitales.
import { H, P, EX, TIP, LI, F, L } from '../dsl.js';

export default [
  L('eng-basico', 'Inglés básico: gramática y lectura (A1–A2)', 'Inglés', [
    H('Tiempos verbales esenciales'),
    LI('Present simple: rutinas. «She works every day.» (3.ª persona singular + s).', 'Present continuous: acción en curso. «They are studying now.»', 'Past simple: acción terminada. «I visited Quito last year.» Irregulares: go → went, have → had, see → saw.', 'Future «going to»: planes. «We are going to travel.»', 'Modales: can (poder), could (podía/podría), must (deber), should (debería).'),
    H('Pronombres'),
    LI('Sujeto: I, you, he, she, it, we, they.', 'Objeto: me, you, him, her, it, us, them.', 'Posesivos: my, your, his, her, its, our, their.'),
    H('Preguntas y negaciones'),
    EX('Do you like music? – Yes, I do. / Does he play soccer? – No, he doesn’t. / Did they come? – Yes, they did.'),
    TIP('Con does, doesn’t, did y didn’t el verbo principal va en forma base: «Does she work?» (no «works»).'),
  ], [
    F('She ______ to school every day.', ['goes', 'go', 'going', 'gone'], 'Present simple, tercera persona singular: goes.'),
    F('They ______ soccer right now.', ['are playing', 'plays', 'played', 'play'], 'Acción en curso: present continuous.'),
    F('I ______ my grandparents last weekend.', ['visited', 'visit', 'am visiting', 'will visit'], '«Last weekend» indica pasado.'),
    F('______ you speak English?', ['Can', 'Does', 'Are', 'Is'], 'Can + sujeto + verbo base.'),
    F('He ______ like vegetables.', ['doesn’t', 'don’t', 'isn’t', 'not'], 'Tercera persona singular: doesn’t.'),
    F('This is Maria and ______ brother.', ['her', 'his', 'she', 'their'], 'Posesivo femenino singular: her.'),
    F('Please, give the book to ______ (a mí).', ['me', 'I', 'my', 'mine'], 'Pronombre objeto: me.'),
    F('We ______ going to travel to Galápagos next month.', ['are', 'is', 'am', 'be'], 'We are going to…'),
    F('The past of «go» is:', ['went', 'goed', 'gone', 'going'], 'Verbo irregular: go – went – gone.'),
    F('«I feel tired» means:', ['Me siento cansado', 'Estoy feliz', 'Tengo hambre', 'Me voy a dormir'], 'Tired = cansado.'),
  ], ['ingles', 'english', 'present simple', 'reading', 'oral communication', 'writing & grammar', 'pronombres sujeto']),

  L('comp-digital', 'Computación y competencias digitales', 'Computación', [
    H('Conceptos básicos'),
    LI('Hardware: partes físicas (CPU, memoria RAM, disco, teclado). Software: programas (sistema operativo, aplicaciones).', 'Memoria RAM: temporal, se borra al apagar. Almacenamiento (disco, SSD, USB): permanente.', 'Unidades: 1 byte = 8 bits; 1 KB ≈ 1024 bytes; luego MB, GB, TB.', 'Sistema operativo: Windows, macOS, Linux, Android.'),
    H('Internet'),
    LI('Navegador: programa para ver páginas web (Chrome, Firefox, Edge).', 'URL: dirección de una página. «https» indica conexión cifrada.', 'Nube: guardar y usar archivos en servidores por internet (Drive, OneDrive).'),
    H('Ciudadanía digital y seguridad'),
    LI('Contraseñas largas y distintas para cada servicio; activa la verificación en dos pasos.', 'Phishing: mensajes falsos que piden datos o claves. No abras enlaces sospechosos.', 'Respeta la privacidad y los derechos de autor; verifica la fuente antes de compartir información.'),
    H('Pensamiento computacional'),
    P('Resolver problemas dividiéndolos en partes (descomposición), encontrando patrones, quedándose con lo esencial (abstracción) y escribiendo pasos ordenados (algoritmo).'),
    TIP('Atajos útiles: Ctrl + C (copiar), Ctrl + V (pegar), Ctrl + Z (deshacer), Ctrl + S (guardar).'),
  ], [
    F('¿Cuál de estos es un dispositivo de entrada?', ['teclado', 'monitor', 'impresora', 'parlante'], 'El teclado introduce datos en la computadora.'),
    F('¿Qué memoria se borra al apagar la computadora?', ['RAM', 'disco duro', 'SSD', 'memoria USB'], 'La RAM es volátil.'),
    F('¿Cuántos bits tiene un byte?', ['8', '2', '10', '1024'], '1 byte = 8 bits.'),
    F('¿Cuál de estos es un sistema operativo?', ['Linux', 'Excel', 'Chrome', 'Word'], 'Linux administra el hardware; los demás son aplicaciones.'),
    F('Un correo que imita a tu banco y te pide la clave es un caso de:', ['phishing', 'spam legítimo', 'antivirus', 'firewall'], 'El phishing busca robar datos haciéndose pasar por una entidad confiable.'),
    F('El atajo Ctrl + Z sirve para:', ['deshacer', 'copiar', 'pegar', 'guardar'], 'Deshace la última acción.'),
    F('Una secuencia ordenada de pasos para resolver un problema se llama:', ['algoritmo', 'hardware', 'navegador', 'servidor'], 'Es la base de la programación.'),
    F('«https» al inicio de una dirección web indica que:', ['la conexión está cifrada', 'la página es gratuita', 'la página es del gobierno', 'no hay internet'], 'La «s» significa seguro (cifrado TLS).'),
  ], ['computacion', 'competencias digitales', 'internet', 'pensamiento computacional', 'ciudadania digital', 'powerpoint', 'comunicacion efectiva en tic', 'medios de comunicacion y tic']),
];
