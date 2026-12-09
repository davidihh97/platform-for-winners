// Razonamiento verbal: vocabulario, oraciones incompletas, término excluido, refranes, homónimas y comprensión.
import { H, P, EX, TIP, LI, F, L } from '../dsl.js';

export default [
  L('rv-sinonimos-antonimos', 'Sinónimos y antónimos', 'Razonamiento verbal', [
    P('Sinónimos son palabras de significado igual o parecido (rápido – veloz). Antónimos son palabras de significado opuesto (generoso – tacaño).'),
    H('Cómo resolver'),
    LI('Piensa en una oración donde se use la palabra y reemplázala por cada opción.', 'Respeta la categoría gramatical: un adjetivo se cambia por otro adjetivo.', 'Cuidado con las opciones «del mismo tema» que no significan lo mismo.', 'En antónimos, primero busca el sinónimo y luego su contrario.'),
    EX('EFÍMERO: pasajero (sinónimo) – duradero (antónimo)'),
    TIP('Los prefijos ayudan: in-, des-, a- suelen negar (útil → inútil); pre- es antes; post- es después.'),
  ], [
    F('Sinónimo de EFÍMERO:', ['pasajero', 'eterno', 'sencillo', 'brillante'], 'Efímero: que dura poco.'),
    F('Sinónimo de PERSPICAZ:', ['agudo', 'lento', 'torpe', 'callado'], 'Perspicaz: que percibe y comprende con rapidez.'),
    F('Sinónimo de EXIGUO:', ['escaso', 'abundante', 'enorme', 'exacto'], 'Exiguo: insuficiente, escaso.'),
    F('Sinónimo de INICUO:', ['injusto', 'inicial', 'ingenuo', 'inmóvil'], 'Inicuo: contrario a la equidad, malvado.'),
    F('Sinónimo de LACÓNICO:', ['breve', 'extenso', 'triste', 'confuso'], 'Lacónico: que usa pocas palabras.'),
    F('Sinónimo de OBSOLETO:', ['anticuado', 'moderno', 'útil', 'oscuro'], 'Obsoleto: que ya no se usa por antiguo.'),
    F('Antónimo de PRÓDIGO:', ['tacaño', 'generoso', 'derrochador', 'hábil'], 'Pródigo: que gasta sin medida. Lo contrario es tacaño o avaro.'),
    F('Antónimo de DILIGENTE:', ['negligente', 'cuidadoso', 'rápido', 'activo'], 'Diligente: cuidadoso y activo. Lo opuesto: descuidado, negligente.'),
    F('Antónimo de ACÉRRIMO:', ['tibio', 'fanático', 'tenaz', 'firme'], 'Acérrimo: muy firme o tenaz. Lo contrario: tibio, indiferente.'),
    F('Antónimo de ESCATIMAR:', ['prodigar', 'ahorrar', 'reducir', 'limitar'], 'Escatimar: dar lo mínimo. Lo contrario: dar en abundancia, prodigar.'),
    F('Antónimo de VERAZ:', ['mentiroso', 'sincero', 'rápido', 'valiente'], 'Veraz: que dice la verdad.'),
    F('Antónimo de EXHAUSTIVO:', ['superficial', 'completo', 'cansado', 'minucioso'], 'Exhaustivo: que trata algo a fondo.'),
  ], ['sinonimos', 'antonimos', 'sinonimos y antonimos', 'significado de palabras', 'vocabulario', 'lexico', 'precision lexica']),

  L('rv-oraciones', 'Oraciones incompletas y precisión semántica', 'Razonamiento verbal', [
    P('En las oraciones incompletas debes elegir la palabra o par de palabras que dan sentido completo y lógico a la oración.'),
    H('Pistas en la oración'),
    LI('Conectores de contraste (pero, sin embargo, aunque): las ideas se oponen.', 'Conectores de causa o consecuencia (porque, por eso, por lo tanto): las ideas se refuerzan.', 'Concordancia: género, número y tiempo verbal deben coincidir.'),
    EX('Aunque era muy ______, nunca presumía de su dinero. → adinerado (el «aunque» anuncia contraste).'),
    H('Precisión semántica'),
    P('Consiste en reemplazar una palabra general (cosa, hacer, tener, decir) por otra más exacta según el contexto.'),
    EX('Hizo una casa → construyó una casa. Tiene una enfermedad → padece una enfermedad.'),
    TIP('Lee la oración completa con cada opción: la correcta «suena» natural y respeta la lógica de los conectores.'),
  ], [
    F('A pesar de su ______, el atleta logró terminar la maratón.', ['cansancio', 'entusiasmo', 'velocidad', 'triunfo'], '«A pesar de» anuncia un obstáculo: el cansancio.'),
    F('El juez fue ______: escuchó a ambas partes antes de decidir.', ['imparcial', 'arbitrario', 'indiferente', 'severo'], 'Escuchar a ambas partes es propio de alguien imparcial.'),
    F('La medicina no fue ______, por eso el médico cambió el tratamiento.', ['eficaz', 'costosa', 'nueva', 'amarga'], 'Se cambia el tratamiento porque no funcionó: no fue eficaz.'),
    F('Como el puente estaba ______, las autoridades ______ el paso de vehículos.', ['deteriorado – restringieron', 'reparado – prohibieron', 'nuevo – cerraron', 'seguro – impidieron'], 'Un puente en mal estado lleva a restringir el paso.'),
    F('Elige la palabra más precisa: «El científico HIZO un descubrimiento importante».', ['realizó', 'tuvo', 'puso', 'dijo'], 'Un descubrimiento se realiza o se logra.'),
    F('Elige la palabra más precisa: «El acusado DIJO que era inocente».', ['afirmó', 'contó', 'habló', 'preguntó'], 'Sostener la inocencia es afirmar.'),
    F('¿Qué oración tiene concordancia correcta?', ['La mayoría de los estudiantes aprobó el examen', 'Los estudiante aprobaron el examen', 'La mayoría de estudiantes aprobaron los examen', 'El grupo de estudiantes aprobaron'], '«La mayoría» es el núcleo singular; concuerda con «aprobó».'),
    F('Ella es tan ______ que siempre comparte lo poco que tiene.', ['generosa', 'egoísta', 'rica', 'tímida'], 'Compartir lo poco que se tiene muestra generosidad.'),
  ], ['oraciones incompletas', 'completamiento de oraciones', 'precision semantica', 'concordancia', 'palabra idonea', 'relaciones sintacticas']),

  L('rv-termino-excluido', 'Término excluido y categorización', 'Razonamiento verbal', [
    P('Te dan un grupo de palabras: todas comparten una característica menos una. Debes encontrar la que no pertenece (término excluido) o el nombre del grupo (categorización).'),
    H('Criterios para agrupar'),
    LI('Mismo campo semántico (frutas, herramientas, profesiones).', 'Relación de sinonimia: todas significan lo mismo menos una.', 'Género y especie: un término puede ser el que incluye a los demás (hiperónimo).', 'Función o característica común.'),
    EX('martillo, serrucho, alicate, clavo → clavo (no es una herramienta, es lo que se usa con ella).'),
    EX('alegre, contento, feliz, eufórico, triste → triste (las demás expresan alegría).'),
    TIP('Si dos palabras parecen sobrar, busca un criterio más fino: el término excluido es único.'),
  ], [
    F('¿Qué palabra no pertenece al grupo? martillo – serrucho – alicate – clavo', ['clavo', 'martillo', 'serrucho', 'alicate'], 'Las demás son herramientas; el clavo es un material.'),
    F('¿Qué palabra no pertenece al grupo? sereno – tranquilo – sosegado – inquieto', ['inquieto', 'sereno', 'tranquilo', 'sosegado'], 'Las demás son sinónimos de calma.'),
    F('¿Qué palabra no pertenece al grupo? Quito – Cuenca – Loja – Guayas', ['Guayas', 'Quito', 'Cuenca', 'Loja'], 'Guayas es una provincia; las demás son ciudades.'),
    F('¿Qué palabra no pertenece al grupo? violín – guitarra – arpa – trompeta', ['trompeta', 'violín', 'guitarra', 'arpa'], 'La trompeta es de viento; las demás son de cuerda.'),
    F('¿Qué palabra no pertenece al grupo? cardiólogo – pediatra – odontólogo – farmacia', ['farmacia', 'cardiólogo', 'pediatra', 'odontólogo'], 'Farmacia es un lugar; los demás son profesionales.'),
    F('Categoriza: mercurio, cobre, hierro, oro', ['metales', 'planetas', 'minerales preciosos', 'líquidos'], 'Todos son metales (aunque «Mercurio» también sea un planeta, aquí va con los metales).'),
    F('Categoriza: soneto, oda, elegía, égloga', ['composiciones poéticas', 'novelas', 'obras de teatro', 'cuentos'], 'Son formas de la lírica (poesía).'),
    F('¿Qué palabra incluye a las demás? rosa – clavel – flor – orquídea', ['flor', 'rosa', 'clavel', 'orquídea'], 'Flor es el hiperónimo: rosa, clavel y orquídea son flores.'),
  ], ['termino excluido', 'categorizacion', 'seleccion logica', 'relaciones semanticas', 'campo semantico']),

  L('rv-refranes', 'Interpretación de refranes', 'Razonamiento verbal', [
    P('Un refrán es un dicho popular que expresa una enseñanza con lenguaje figurado. Interpretarlo es explicar su sentido, no su significado literal.'),
    EX('«Camarón que se duerme se lo lleva la corriente» → quien se descuida pierde oportunidades.'),
    TIP('Elimina las opciones que hablan literalmente de los elementos del refrán (camarones, perros, árboles): casi nunca son la respuesta.'),
  ], [
    F('«Más vale prevenir que lamentar» significa:', ['Es mejor tomar precauciones antes de que ocurra un problema', 'Lamentarse ayuda a resolver los problemas', 'Hay que esperar a que pase algo para actuar', 'Prevenir es imposible'], 'Recomienda anticiparse a los problemas.'),
    F('«A quien madruga, Dios le ayuda» significa:', ['El esfuerzo y la diligencia traen buenos resultados', 'Hay que dormir poco', 'Solo los religiosos tienen éxito', 'Levantarse temprano es obligatorio'], 'Valora el esfuerzo y la constancia.'),
    F('«No hay mal que por bien no venga» significa:', ['De una situación negativa puede surgir algo bueno', 'Todo lo malo es bueno', 'Los problemas nunca terminan', 'Hay que buscar problemas'], 'Expresa optimismo frente a la adversidad.'),
    F('«Dime con quién andas y te diré quién eres» significa:', ['Las amistades reflejan cómo es una persona', 'Hay que caminar acompañado', 'Los amigos siempre dicen la verdad', 'Es mejor estar solo'], 'Se nos juzga por nuestras compañías.'),
    F('«En casa de herrero, cuchillo de palo» significa:', ['A veces falta algo justo donde debería abundar', 'Los herreros son pobres', 'Los cuchillos de palo son mejores', 'Hay que comprar en casa del herrero'], 'Señala la contradicción de carecer de lo que uno mismo produce.'),
    F('«Del dicho al hecho hay mucho trecho» significa:', ['Es más fácil decir que hacer', 'Los caminos son largos', 'Lo dicho siempre se cumple', 'Hay que hablar mucho'], 'Prometer es más fácil que cumplir.'),
    F('«Agua que no has de beber, déjala correr» significa:', ['No te metas en lo que no te concierne o no te beneficia', 'Hay que ahorrar agua', 'El agua corriente es mejor', 'Hay que beber mucha agua'], 'Aconseja no interferir en lo que no nos corresponde.'),
  ], ['refranes', 'refranes interpretados', 'comprension de refranes', 'interpretacion de refranes']),

  L('rv-homonimas', 'Homófonas, homógrafas, parónimas y polisemia', 'Razonamiento verbal', [
    H('Definiciones'),
    LI('Homófonas: suenan igual pero se escriben distinto (hola – ola; tubo – tuvo; vello – bello).', 'Homógrafas: se escriben igual y significan distinto (vela de barco – vela de cera; banco de sentarse – banco de dinero).', 'Parónimas: se parecen en sonido y escritura pero significan distinto (actitud – aptitud; afecto – efecto; prever – proveer).', 'Polisemia: una misma palabra con varios significados relacionados (la pata de la mesa, la pata del perro).'),
    EX('Actitud: disposición de ánimo. Aptitud: capacidad para hacer algo.'),
    TIP('Lee el contexto completo: es el que decide cuál de las dos palabras corresponde.'),
  ], [
    F('Completa: «El jugador ______ un gran partido».', ['tuvo', 'tubo', 'tuvó', 'tubó'], 'Tuvo es del verbo tener; tubo es un objeto cilíndrico.'),
    F('Completa: «Demostró gran ______ para las matemáticas».', ['aptitud', 'actitud', 'altitud', 'latitud'], 'Aptitud es capacidad; actitud es disposición de ánimo.'),
    F('Completa: «Hay que ______ los alimentos antes del viaje».', ['proveer', 'prever', 'proveher', 'preveer'], 'Proveer es abastecer; prever es ver con anticipación.'),
    F('Completa: «El ______ del medicamento fue inmediato».', ['efecto', 'afecto', 'efectó', 'afectó'], 'Efecto es resultado; afecto es cariño.'),
    F('¿Qué par de palabras son homófonas?', ['hola – ola', 'actitud – aptitud', 'casa – caza', 'vela – vela'], 'Hola y ola suenan igual y se escriben distinto (casa/caza solo suenan igual en el habla seseante).'),
    F('«Me senté en el banco del parque» y «Deposité dinero en el banco». La palabra banco es:', ['homógrafa', 'parónima', 'antónima', 'sinónima'], 'Se escribe igual y tiene significados distintos.'),
    F('Completa: «Juan ______ la carta antes de enviarla».', ['revisó', 'rebisó', 'revizó', 'rebizó'], 'Revisar se escribe con v y s.'),
    F('Completa: «Qué paisaje tan ______».', ['bello', 'vello', 'belo', 'veyo'], 'Bello (hermoso) y vello (pelo corto y suave) son homófonas.'),
  ], ['homografas', 'homofonas', 'paronimas', 'paronimos', 'homonimia', 'polisemia', 'palabras homografas']),

  L('rv-comprension', 'Comprensión lectora, inferencias y orden de oraciones', 'Razonamiento verbal', [
    P('En comprensión lectora te dan un texto corto y preguntas sobre la idea principal, detalles, el significado de una palabra en el contexto, lo que se puede inferir o la intención del autor.'),
    H('Estrategia'),
    LI('Lee primero las preguntas y luego el texto.', 'La idea principal resume todo el texto, no solo un párrafo.', 'Una inferencia se deduce del texto, pero no está escrita literalmente; nunca contradice el texto ni agrega datos nuevos.', 'Para ordenar oraciones (plan de redacción), busca la oración que introduce el tema y los conectores que indican continuación o conclusión.'),
    EX('Texto: «Las abejas polinizan gran parte de los cultivos. Su número ha disminuido por los pesticidas.» → Inferencia válida: el uso de pesticidas puede afectar la producción de alimentos.'),
    TIP('Desconfía de las opciones con palabras absolutas («siempre», «nunca», «todos») si el texto no las usa.'),
  ], [
    F('«El agua dulce representa menos del 3 % del agua del planeta y la mayor parte está congelada en los polos.» ¿Cuál es la idea principal?', ['El agua dulce disponible es muy escasa', 'Los polos están congelados', 'El planeta tiene mucha agua salada', 'El agua es indispensable'], 'El texto destaca lo poco que hay de agua dulce disponible.'),
    F('«Desde que se instalaron semáforos en la avenida, los accidentes disminuyeron a la mitad.» Se infiere que:', ['Los semáforos ayudaron a reducir los accidentes', 'Ya no hay accidentes en la ciudad', 'Los conductores respetan siempre las leyes', 'Los semáforos son caros'], 'Es la deducción directa; las demás exageran o agregan datos.'),
    F('«Aunque la novela recibió críticas negativas, se convirtió en un éxito de ventas.» Según el texto:', ['La opinión de los críticos no impidió su éxito comercial', 'Los críticos elogiaron la novela', 'La novela no se vendió', 'Los lectores coinciden con los críticos'], '«Aunque» marca el contraste entre críticas y ventas.'),
    F('Ordena: (1) Finalmente, se sirve caliente. (2) Primero, se hierve el agua. (3) Luego, se agrega el arroz. (4) Después, se tapa la olla a fuego bajo.', ['2 – 3 – 4 – 1', '2 – 4 – 3 – 1', '3 – 2 – 4 – 1', '1 – 2 – 3 – 4'], 'Los conectores marcan el orden: primero, luego, después, finalmente.'),
    F('«El autor sostiene que la lectura diaria desarrolla el pensamiento crítico.» La intención del autor es:', ['Persuadir sobre los beneficios de leer', 'Narrar una historia', 'Describir una biblioteca', 'Dar instrucciones para leer'], 'Defiende una idea: es un texto argumentativo.'),
    F('En «Su discurso fue tan árido que el público se durmió», la palabra árido significa:', ['aburrido', 'seco', 'caluroso', 'corto'], 'En el contexto, árido se refiere a algo poco interesante.'),
    F('Ordena: (1) Por eso, conviene reciclar. (2) Cada año se producen millones de toneladas de basura. (3) Gran parte termina en ríos y mares.', ['2 – 3 – 1', '1 – 2 – 3', '3 – 2 – 1', '2 – 1 – 3'], 'Primero el dato general, luego la consecuencia y al final la conclusión con «por eso».'),
  ], ['comprension lectora', 'comprension de lectura', 'comprension textual', 'ordenar oraciones', 'plan de redaccion', 'analisis e interpretacion de textos', 'lectura comprensiva', 'componente verbal']),
];
