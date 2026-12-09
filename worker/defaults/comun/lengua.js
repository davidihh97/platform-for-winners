// Lengua y Literatura (BGU): literatura, gramática básica y redacción.
import { H, P, EX, TIP, LI, F, L } from '../dsl.js';

export default [
  L('lit-literatura', 'Literatura: géneros, figuras literarias y autores', 'Lengua y Literatura', [
    H('Géneros literarios'),
    LI('Lírico: expresa sentimientos, generalmente en verso (oda, elegía, soneto, égloga).', 'Narrativo: cuenta hechos mediante un narrador (cuento, novela, fábula, leyenda, mito).', 'Dramático: se representa con diálogos (tragedia, comedia, drama).', 'Didáctico o ensayo: expone ideas y argumentos.'),
    H('Figuras literarias'),
    LI('Metáfora: identifica dos elementos sin usar «como» («tus ojos son luceros»).', 'Símil o comparación: usa «como», «cual» («blanco como la nieve»).', 'Personificación: atribuye cualidades humanas a objetos («el viento susurra»).', 'Hipérbole: exageración («te lo dije mil veces»).', 'Anáfora: repetición al inicio de versos.', 'Onomatopeya: imita sonidos («el tic tac del reloj»).', 'Antítesis: contrapone ideas («es tan corto el amor y tan largo el olvido»).'),
    H('Autores clave'),
    LI('Universales: Homero (La Ilíada), Dante (La Divina Comedia), Cervantes (Don Quijote), Shakespeare (Hamlet), García Márquez (Cien años de soledad).', 'Modernismo: Rubén Darío (Azul…); en Ecuador, la Generación Decapitada (Medardo Ángel Silva, Arturo Borja, Humberto Fierro, Ernesto Noboa y Caamaño).', 'Ecuador: Juan Montalvo (Siete tratados), Jorge Icaza (Huasipungo, indigenismo), Juan León Mera (Cumandá, romanticismo), José de la Cuadra y el Grupo de Guayaquil, Pablo Palacio (vanguardia), Jorge Enrique Adoum.'),
    TIP('Para identificar la figura, busca la palabra clave: «como» → símil; exageración → hipérbole; un objeto que actúa como persona → personificación.'),
  ], [
    F('«Tus dientes son perlas» es un ejemplo de:', ['metáfora', 'símil', 'hipérbole', 'onomatopeya'], 'Identifica dientes con perlas sin usar «como».'),
    F('«Lloró un río de lágrimas» es un ejemplo de:', ['hipérbole', 'metáfora', 'personificación', 'anáfora'], 'Es una exageración.'),
    F('«La luna nos miraba en silencio» es un ejemplo de:', ['personificación', 'símil', 'hipérbole', 'antítesis'], 'Se atribuye a la luna una acción humana: mirar.'),
    F('«Era fuerte como un roble» es un ejemplo de:', ['símil o comparación', 'metáfora', 'onomatopeya', 'hipérbaton'], 'Usa la palabra «como».'),
    F('¿Quién escribió «Huasipungo»?', ['Jorge Icaza', 'Juan Montalvo', 'Juan León Mera', 'Pablo Palacio'], 'Novela indigenista de 1934.'),
    F('¿Quién escribió «Cumandá»?', ['Juan León Mera', 'Jorge Icaza', 'Medardo Ángel Silva', 'José de la Cuadra'], 'Novela romántica ecuatoriana (1879).'),
    F('«Cien años de soledad» pertenece al:', ['realismo mágico', 'romanticismo', 'modernismo', 'neoclasicismo'], 'Gabriel García Márquez, 1967.'),
    F('¿Qué autor encabezó el Modernismo hispanoamericano con «Azul…»?', ['Rubén Darío', 'José Martí', 'Pablo Neruda', 'Jorge Luis Borges'], 'Rubén Darío publicó «Azul…» en 1888.'),
    F('La tragedia y la comedia pertenecen al género:', ['dramático', 'lírico', 'narrativo', 'didáctico'], 'Son obras escritas para ser representadas.'),
    F('¿A qué grupo pertenece Medardo Ángel Silva?', ['Generación Decapitada', 'Grupo de Guayaquil', 'Tzántzicos', 'Generación del 98'], 'Poetas modernistas ecuatorianos que murieron jóvenes.'),
    F('«Don Quijote de la Mancha» fue escrito por:', ['Miguel de Cervantes', 'Lope de Vega', 'Federico García Lorca', 'Gustavo Adolfo Bécquer'], 'Publicado en 1605 y 1615.'),
  ], ['literatura', 'generos literarios', 'figuras retoricas', 'recursos literarios', 'figuras literarias', 'modernismo', 'analisis literario', 'fragmentos literarios', 'arte y cultura']),

  L('len-gramatica-basica', 'Gramática: categorías, oración, conectores y vicios del lenguaje', 'Lengua y Literatura', [
    H('Categorías gramaticales'),
    LI('Sustantivo: nombra (mesa, Quito, alegría).', 'Adjetivo: califica o determina al sustantivo (alta, tres).', 'Verbo: acción, estado o proceso (corre, es).', 'Adverbio: modifica al verbo, adjetivo u otro adverbio (rápidamente, muy, aquí).', 'Pronombre: reemplaza al sustantivo (él, nosotros, eso).', 'Preposición: une palabras (a, de, en, con, para…).', 'Artículo: el, la, los, las, un, una…'),
    H('Sujeto y predicado'),
    P('El sujeto es de quien se dice algo; concuerda en número y persona con el verbo. El predicado es lo que se dice del sujeto y su núcleo es el verbo. Para hallar el sujeto pregunta «¿quién?» al verbo.'),
    EX('[Los estudiantes de la UTN] (sujeto) [prepararon su examen con anticipación] (predicado)'),
    H('Conectores'),
    LI('Adición: además, también, asimismo.', 'Contraste: pero, sin embargo, no obstante, aunque.', 'Causa: porque, ya que, puesto que.', 'Consecuencia: por lo tanto, por eso, en consecuencia.', 'Orden: primero, luego, finalmente.'),
    H('Vicios del lenguaje'),
    LI('Redundancia o pleonasmo: «subir para arriba».', 'Dequeísmo: «pienso de que…» (correcto: pienso que).', 'Queísmo: «me acuerdo que…» (correcto: me acuerdo de que).', 'Barbarismo: palabra mal escrita o pronunciada («haiga» por haya).', 'Cacofonía: sonidos repetidos que suenan mal.'),
    TIP('Para detectar dequeísmo, cambia la frase por «eso»: «pienso eso» (sin «de») → «pienso que».'),
  ], [
    F('En «El perro de mi vecino ladra toda la noche», el sujeto es:', ['El perro de mi vecino', 'mi vecino', 'ladra toda la noche', 'toda la noche'], '¿Quién ladra? El perro de mi vecino.'),
    F('En «Ayer llegaron mis primos de Loja», el núcleo del sujeto es:', ['primos', 'Ayer', 'llegaron', 'Loja'], 'El sujeto es «mis primos de Loja» y su núcleo, «primos».'),
    F('¿Qué categoría gramatical es «rápidamente»?', ['adverbio', 'adjetivo', 'verbo', 'sustantivo'], 'Modifica al verbo e indica modo.'),
    F('¿Qué oración tiene dequeísmo?', ['Pienso de que vendrá mañana', 'Me alegro de que vengas', 'Estoy seguro de que aprobará', 'Me acuerdo de que llovió'], '«Pienso que» no lleva «de».'),
    F('«Subir para arriba» es un ejemplo de:', ['redundancia', 'barbarismo', 'queísmo', 'cacofonía'], 'Subir ya implica ir hacia arriba.'),
    F('Elige el conector adecuado: «Estudió mucho; ______, aprobó el examen».', ['por lo tanto', 'sin embargo', 'aunque', 'en cambio'], 'Es una consecuencia de haber estudiado.'),
    F('Elige el conector adecuado: «Llovía mucho; ______, el partido se jugó».', ['sin embargo', 'por eso', 'porque', 'además'], 'Hay contraste entre la lluvia y que se jugara.'),
    F('¿Qué palabra es un sustantivo abstracto?', ['libertad', 'mesa', 'Quito', 'perro'], 'Nombra una idea que no se percibe con los sentidos.'),
    F('¿Cuál es el verbo en «Mañana viajaremos a Cuenca»?', ['viajaremos', 'Mañana', 'a', 'Cuenca'], 'Indica la acción.'),
  ], ['morfologia', 'sujeto y predicado', 'conectores', 'vicios del lenguaje', 'sustantivo, verbo', 'el parrafo', 'construccion del parrafo', 'linguistica del texto', 'propiedades del texto', 'funciones de la lengua', 'semantica']),
];
