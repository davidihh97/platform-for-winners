// Lecciones comunes a todas las universidades y ajustes del temario inicial.
// Una misma lección sirve para cualquier universidad cuyo tema contenga una de sus palabras clave.
import numerico from './numerico.js';
import logico from './logico.js';
import abstracto from './abstracto.js';
import verbal from './verbal.js';
import sociales from './sociales.js';
import lengua from './lengua.js';
import matematica from './matematica.js';
import otros from './otros.js';

export const commonLessons = [...numerico, ...logico, ...abstracto, ...verbal, ...sociales, ...lengua, ...matematica, ...otros];

// Palabras clave adicionales para reutilizar las lecciones de la UTN en temas equivalentes de otras universidades.
export const EXTRA_KEYWORDS = {
  'ana-digestivo-respiratorio-circulatorio': ['cuerpo humano', 'sistemas del cuerpo', 'sistemas vitales', 'sistema de la nutricion', 'biologia y anatomia'],
  'ana-urinario-nervioso': ['sistemas de relacion', 'organos sensoriales'],
  'ana-oseo-muscular': ['sistemas de la locomocion', 'generalidades de la anatomia'],
  'ana-endocrino-fisiologia': ['procesos vitales', 'procesos y funciones vitales', 'psicobiologia'],
  'ana-enfermedades': ['salud, enfermedad', 'salud publica', 'salud y enfermedad', 'sistema inmune'],
  'bio-genetica': ['genetica', 'biotecnologia', 'adn:'],
  'bio-celula': ['reproduccion', 'biologia del desarrollo'],
  'bio-microbiologia-ecologia': ['biodiversidad', 'diversidad biologica', 'biologia animal y vegetal', 'sistemas vivos'],
  'bio-biomoleculas': ['composicion quimica de los seres vivos'],
  'bio-clasificacion': ['generalidades de la biologia', 'seres vivos'],
  'qui-atomo-tabla': ['estructura de la materia', 'teorias atomicas', 'particulas fundamentales', 'estructura electronica', 'propiedades periodicas', 'clasificacion de la materia', 'conceptos iniciales', 'quimica general', 'el mundo de la quimica', 'fundamentos basicos de quimica'],
  'qui-enlace': ['enlace ionico', 'estructuras de lewis', 'enlaces quimicos'],
  'qui-compuestos-reacciones': ['compuestos binarios', 'quimica inorganica', 'la quimica y su lenguaje', 'acidos, bases', 'acidos y bases', 'ionizacion', 'equilibrio quimico', 'cinetica', 'formulacion y nomenclatura', 'nomenclatura y formulacion'],
  'qui-disoluciones-estequiometria': ['soluciones', 'soluciones y concentracion', 'cantidades y reacciones'],
  'qui-gases': ['estado gaseoso'],
  'qui-organica': ['compuestos organicos'],
  'fis-dinamica': ['primera ley de newton', 'fuerza gravitacional', 'movimiento y fuerza', 'gravitacion', 'diagrama del cuerpo libre', 'sistemas estaticos'],
  'fis-energia-electricidad-ondas': ['circuitos', 'carga electrica', 'campo magnetico', 'electromagnetismo', 'movimiento vibratorio', 'maquinas mecanicas', 'energia'],
  'fis-notacion-unidades': ['cantidades fisicas', 'analisis dimensional', 'introduccion a la fisica', 'fundamentos de fisica', 'medicion'],
  'mat-numeros-reales': ['algebra basica', 'algebra elemental', 'polinomios', 'operaciones con intervalos', 'algebra'],
  'mat-funciones': ['funciones algebraicas', 'funcion cuadratica', 'funciones:', 'algebra y funciones', 'analisis de las funciones', 'funciones lineales', 'modelos funcionales'],
  'mat-limites-derivadas': ['calculo diferencial'],
  'mat-geometria-analitica-integrales': ['la recta', 'ecuacion cartesiana', 'rectas y circunferencias', 'parabola', 'sistema coordenado', 'segmentos de recta', 'bisectriz'],
  'len-oratoria': ['expresion oral', 'comunicacion oral', 'cualidades del orador', 'la comunicacion:', 'elementos y requerimientos', 'importancia de la voz', 'expresion corporal', 'comunicacion y lenguaje'],
  'len-produccion-ensayo': ['textos academicos', 'texto cientifico', 'informe academico', 'comunicacion escrita', 'organizadores graficos', 'discurso como intencion'],
  'len-lectura-critica': ['analisis critico', 'juicio critico', 'evaluacion de discursos', 'veracidad de fuentes', 'estructura de textos', 'analisis, interpretacion'],
  'emp-costos': ['interes simple', 'interes compuesto', 'planificacion financiera', 'matematicas financieras', 'matematica financiera'],
  'emp-entorno': ['emprendimiento y gestion', 'economia, empresa'],
  'eng-basico': ['present continuous', 'simple past', 'there is / there are', 'wh-questions', 'preposiciones de lugar', 'adverbios de frecuencia', 'verbos regulares e irregulares', 'can / could', 'adjetivos posesivos', 'have + noun'],
  'lit-literatura': ['homero, dante', 'el teatro:'],
  'rv-comprension': ['ideas principales'],
  'ra-patrones': ['rotacion y simetria', 'transformacion 2d a 3d'],
  'mat-geometria-plana': ['perimetros y areas'],
  'rn-datos': ['estadistica'],
  'soc-historia-universal': ['acontecimientos importantes'],
};

// Temario de referencia para universidades que no publicaron un desglose oficial.
// Sigue la estructura de las pruebas de razonamiento de las universidades públicas del Ecuador.
// Un tema puede ser un texto (se busca la lección por palabras clave) o [texto, id de lección].
const AREAS = {
  verbal: ['Razonamiento Verbal', ['Sinónimos y antónimos', 'Oraciones incompletas y precisión semántica', 'Término excluido y categorización', 'Analogías', 'Interpretación de refranes', 'Comprensión lectora']],
  numerico: ['Razonamiento Numérico', ['Operaciones básicas y manejo de símbolos', 'Fracciones y decimales', 'Porcentajes', 'Razones y proporciones', 'Comprensión y análisis de problemas matemáticos', 'Análisis de datos']],
  logico: ['Razonamiento Lógico', ['Series numéricas', 'Series alfabéticas y alfanuméricas', 'Ordenamiento y certezas', 'Inferencias y silogismos', 'Lógica proposicional']],
  abstracto: ['Razonamiento Abstracto', ['Secuencias y patrones gráficos', 'Rotación de figuras y dominós']],
  atencion: ['Atención y Concentración', ['Atención y concentración: discriminación visual']],
  sociales: ['Cultura e interculturalidad', ['Pueblos y nacionalidades, ciudadanía y derechos', 'Historia del Ecuador']],
  identidad: ['Identidad social y nacional', ['Historia del Ecuador', 'Geografía del Ecuador', 'Pueblos y nacionalidades, símbolos patrios y ciudadanía']],
  // UTELVT: desglose publicado en su página de temarios de admisión.
  utelvtVerbal: ['Razonamiento Verbal', [['Comunicación oral: debate, conversación y declamación', 'len-oratoria'], ['Textos expositivos, de opinión y argumentativos', 'len-produccion-ensayo'], ['Vicios del lenguaje, metaplasmos y puntuación', 'len-gramatica-basica'], ['Escritura académica: lectura, resumen y párrafo', 'len-lectura-critica'], ['Sinónimos y antónimos', 'rv-sinonimos-antonimos']]],
  utelvtNumerico: ['Razonamiento Numérico', [['Números reales, potencias, raíces y operaciones combinadas', 'mat-numeros-reales'], ['Intervalos, conjuntos, valor absoluto y distancia', 'rl-conjuntos'], ['Ecuaciones lineales, cuadráticas y sistemas', 'mat-ecuaciones-inecuaciones'], ['Circunferencia, parábola, elipse e hipérbola', 'mat-geometria-analitica-integrales'], ['Funciones y tipos de correspondencia', 'mat-funciones'], ['Funciones exponenciales y logarítmicas', 'mat-exp-log'], ['Matrices y determinantes', 'mat-matrices-progresiones'], ['Trigonometría y triángulos rectángulos', 'mat-trigonometria']]],
  utelvtLogico: ['Razonamiento Lógico', [['Series verbales y numéricas', 'rl-series-numericas'], ['Series de letras', 'rl-series-alfa'], ['Reconocimiento de patrones', 'ra-patrones'], ['Ordenamiento y relaciones', 'rl-ordenamiento']]],
  utelvtAtencion: ['Atención y Concentración', [['Percepción, discriminación visual y memoria visual', 'at-atencion']]],
  // Amawtay Wasi: la evaluación aborda interculturalidad y plurinacionalidad.
  intercultural: ['Interculturalidad', [['Diversidad cultural y lingüística del Ecuador', 'soc-ciudadania'], ['Identidad cultural y saberes de los pueblos', 'soc-historia-ecuador']]],
  plurinacional: ['Plurinacionalidad', [['Pueblos y nacionalidades del Ecuador', 'soc-historia-ecuador'], ['Interculturalidad y plurinacionalidad: diferencias', 'soc-ciudadania'], ['Derechos colectivos y participación', 'soc-ciudadania']]],
};
const NOTE_REF = 'Temario de referencia: la institución no publicó un desglose oficial de temas. Se basa en las pruebas de razonamiento de las universidades públicas del Ecuador; revisa la convocatoria oficial y ajusta desde el panel cuando se publique.';
const NOTE_AREAS = 'Las áreas son las que publicó la institución; el desglose de subtemas aún no está confirmado oficialmente. Revisa la convocatoria y ajusta desde el panel.';
const REFERENCE = {
  institutos: { areas: ['numerico', 'verbal', 'logico', 'abstracto'], exam: 'Razonamientos', format: '40 preguntas de razonamiento numérico, verbal y lógico-abstracto (prueba para institutos públicos).', officialSyllabus: 'https://admision.educacion.gob.ec/' },
  upec: { areas: ['verbal', 'numerico', 'logico', 'abstracto', 'atencion'], officialSyllabus: 'https://upec.edu.ec/index.php/boletin-016-2026/', note: NOTE_AREAS },
  unesum: { areas: ['verbal', 'numerico', 'logico', 'abstracto', 'atencion'], officialSyllabus: 'https://admision.unesum.edu.ec/info' },
  utelvt: { areas: ['utelvtVerbal', 'utelvtNumerico', 'utelvtLogico', 'utelvtAtencion'], officialSyllabus: 'https://utelvt.edu.ec/admision/temarios/', note: 'Temario publicado por la UTELVT en su página de temarios de admisión.' },
  utb: { areas: ['verbal', 'numerico', 'logico', 'abstracto', 'atencion', 'identidad'], officialSyllabus: 'https://admision.utb.edu.ec/' },
  utmach: { areas: ['logico', 'numerico', 'verbal', 'abstracto'], format: '50 preguntas en 50 minutos, cuatro opciones y una correcta. Nota de postulación: 50 % prueba y 50 % antecedentes académicos.', officialSyllabus: 'https://www.utmachala.edu.ec/archivos/filesportal/2026/Reglamentos/REGLAMENTO_ADMISION_Y_NIVELACION_DE_GRADO_UNIVERSIDAD_TECNICA_DE_MACHALA%20_%2809demarzode2026%29.pdf', note: 'Áreas y formato según el Reglamento de Admisión y Nivelación de la UTMACH (marzo de 2026). El reglamento no detalla subtemas: se usa el temario de referencia de razonamiento.' },
  uteq: { areas: ['verbal', 'numerico', 'logico', 'abstracto'], keep: true, officialSyllabus: 'https://www.uteq.edu.ec/admision/evaluacion-por-competencias-generales-especificas' },
  uinpiaw: { areas: ['intercultural', 'plurinacional'], officialSyllabus: 'https://uaw.edu.ec/proceso-de-admision/', note: NOTE_AREAS },
};

export function adjustUni(u) {
  // «Facultades» sin materias son en realidad descripciones de áreas: pasan al campo areas.
  if ((u.faculties || []).some((f) => !Array.isArray(f.subjects))) {
    u = { ...u, areas: u.faculties.map((f) => ({ name: f.name, text: f.careers || '' })), faculties: [] };
  }
  const ref = REFERENCE[u.id];
  if (!ref) return u;
  const subjects = ref.areas.map((k) => {
    const [name, topics] = AREAS[k];
    const id = k.replace(/^utelvt/, '').toLowerCase();
    return { id, name, units: [{ name, topics: topics.map((t, i) => (Array.isArray(t) ? { id: `${id}-${i + 1}`, name: t[0], lesson: t[1] } : { id: `${id}-${i + 1}`, name: t })) }] };
  });
  return {
    ...u,
    exam: ref.exam || u.exam,
    format: ref.format || u.format,
    officialSyllabus: u.officialSyllabus || ref.officialSyllabus || '',
    note: [u.note, ref.note || NOTE_REF].filter(Boolean).join(' '),
    subjects: ref.keep ? [...(u.subjects || []).filter((s) => !/contenidos|habilidades sociales/i.test(s.name)), ...subjects] : subjects,
  };
}
