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
const AREAS = {
  verbal: ['Razonamiento Verbal', ['Sinónimos y antónimos', 'Oraciones incompletas y precisión semántica', 'Término excluido y categorización', 'Analogías', 'Interpretación de refranes', 'Comprensión lectora']],
  numerico: ['Razonamiento Numérico', ['Operaciones básicas y manejo de símbolos', 'Fracciones y decimales', 'Porcentajes', 'Razones y proporciones', 'Comprensión y análisis de problemas matemáticos', 'Análisis de datos']],
  logico: ['Razonamiento Lógico', ['Series numéricas', 'Series alfabéticas y alfanuméricas', 'Ordenamiento y certezas', 'Inferencias y silogismos', 'Lógica proposicional']],
  abstracto: ['Razonamiento Abstracto', ['Secuencias y patrones gráficos', 'Rotación de figuras y dominós']],
  atencion: ['Atención y Concentración', ['Atención y concentración: discriminación visual']],
  sociales: ['Cultura e interculturalidad', ['Pueblos y nacionalidades, ciudadanía y derechos', 'Historia del Ecuador']],
};
const REFERENCE = {
  institutos: { areas: ['numerico', 'verbal', 'abstracto'], exam: 'Razonamientos', format: '40 preguntas de razonamiento numérico, verbal y abstracto (prueba para institutos públicos).' },
  upec: { areas: ['verbal', 'numerico', 'logico', 'abstracto', 'atencion'] },
  unesum: { areas: ['verbal', 'numerico', 'logico', 'abstracto'] },
  utelvt: { areas: ['verbal', 'numerico', 'logico', 'abstracto'] },
  utb: { areas: ['verbal', 'numerico', 'logico', 'abstracto'] },
  utmach: { areas: ['logico', 'numerico', 'verbal', 'abstracto'] },
  uteq: { areas: ['verbal', 'numerico', 'logico', 'abstracto'], keep: true },
  uinpiaw: { areas: ['verbal', 'numerico', 'logico', 'sociales'] },
};
const REF_NOTE = 'Temario de referencia: la institución no publicó un desglose oficial de temas. Se basa en las pruebas de razonamiento de las universidades públicas del Ecuador; revisa la convocatoria oficial y ajusta desde el panel cuando se publique.';

export function adjustUni(u) {
  // «Facultades» sin materias son en realidad descripciones de áreas: pasan al campo areas.
  if ((u.faculties || []).some((f) => !Array.isArray(f.subjects))) {
    u = { ...u, areas: u.faculties.map((f) => ({ name: f.name, text: f.careers || '' })), faculties: [] };
  }
  const ref = REFERENCE[u.id];
  if (!ref) return u;
  const subjects = ref.areas.map((k) => {
    const [name, topics] = AREAS[k];
    return { id: k, name, units: [{ name, topics: topics.map((t, i) => ({ id: `${k}-${i + 1}`, name: t })) }] };
  });
  return {
    ...u,
    exam: ref.exam || u.exam,
    format: ref.format || u.format,
    note: [u.note, REF_NOTE].filter(Boolean).join(' '),
    subjects: ref.keep ? [...(u.subjects || []).filter((s) => !/contenidos|habilidades sociales/i.test(s.name)), ...subjects] : subjects,
  };
}
