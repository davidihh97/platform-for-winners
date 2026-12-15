// Datos iniciales de la plataforma. Se cargan UNA vez en la base (tabla pf_content);
// después todo se edita desde el panel admin. Cambiar este archivo no pisa lo ya editado:
// para agregar contenido nuevo desde el código, sube SEED_VERSION: se agregan los documentos nuevos y se
// actualizan solo los que nadie editó desde el panel (ver worker/content.js).
import catalog from '../data/catalog.json';
import general from './general.js';
import generic from './lessons-generic.js';
import utnMat from './utn/matematica.js';
import utnFis from './utn/fisica.js';
import utnQui from './utn/quimica.js';
import utnBio from './utn/biologia.js';
import utnAna from './utn/anatomia.js';
import utnLen from './utn/lenguaje.js';
import utnEst from './utn/estadistica.js';
import utnEmp from './utn/emprendimiento.js';
import { commonLessons, EXTRA_KEYWORDS, adjustUni, finishUni } from './comun/index.js';
import { applyExtra } from './extra/index.js';
import { keywordList } from '../match.js';

// 1: UTN. 2: lecciones comunes y temarios de referencia. 3: términos. 4: clases interactivas (Matemática UTN).
// 5: todas las clases revisadas y ampliadas (worker/defaults/extra/).
// 7: temas que nombran varios contenidos llevan todas sus lecciones (clase combinada).
// 6: lecciones para los temas que faltaban (comun/ampliacion.js) y temas informativos (requisitos y pruebas prácticas).
// Al subir la versión se agregan los documentos nuevos y se actualizan los que nadie editó desde el panel.
export const SEED_VERSION = 7;

const UTN_SUBJECTS = [
  ['mat', 'Matemática', utnMat],
  ['fis', 'Física', utnFis],
  ['qui', 'Química', utnQui],
  ['bio', 'Biología', utnBio],
  ['ana', 'Anatomía', utnAna],
  ['len', 'Lenguaje', utnLen],
  ['est', 'Estadística', utnEst],
  ['emp', 'Emprendimiento', utnEmp],
];

function utn(base) {
  return {
    ...base,
    format: 'Examen de conocimientos: las materias cambian según la facultad (elige la tuya arriba del temario).',
    note: 'El examen es de conocimientos y cambia según la facultad. Elige tu facultad para ver solo las materias que te evalúan.',
    faculties: [
      { name: 'FICA · Ingenierías en Ciencias Aplicadas', careers: base.faculties[0]?.careers || '', subjects: ['Matemática', 'Física', 'Química', 'Lenguaje', 'Estadística'], exam: '90 preguntas · 120 minutos' },
      { name: 'FICAYA · Ciencias Agropecuarias y Ambientales', careers: base.faculties[1]?.careers || '', subjects: ['Matemática', 'Física', 'Química', 'Biología', 'Lenguaje', 'Estadística'], exam: '90 preguntas · 120 minutos' },
      { name: 'FECYT · FACAE · Educación y Administración', careers: base.faculties[2]?.careers || '', subjects: ['Matemática', 'Lenguaje', 'Emprendimiento', 'Estadística'], exam: '100 preguntas' },
      { name: 'Ciencias de la Salud', careers: base.faculties[3]?.careers || '', subjects: ['Biología', 'Anatomía', 'Química', 'Lenguaje', 'Estadística'], exam: '90 preguntas · 90 minutos' },
    ],
    subjects: UTN_SUBJECTS.map(([k, name, lessons]) => ({
      id: k,
      name,
      units: [{ name, topics: lessons.map((l, i) => ({ id: `${k}-${i + 1}`, name: l.title, lesson: l.id })) }],
    })),
  };
}

export function buildDefaults() {
  const lessons = [...generic, ...UTN_SUBJECTS.flatMap(([, , l]) => l), ...commonLessons].map((l) =>
    applyExtra(EXTRA_KEYWORDS[l.id] ? { ...l, keywords: [...new Set([...(l.keywords || []), ...EXTRA_KEYWORDS[l.id]])] } : l)
  );
  const titles = Object.fromEntries(lessons.map((l) => [l.id, l.title]));
  const kl = keywordList(Object.fromEntries(lessons.map((l) => [l.id, l])));
  const unis = catalog.universities.map((u) => {
    const { topics, ...rest } = u;
    void topics;
    const base = { ...rest, visible: true };
    return base.id === 'utn' ? utn(base) : finishUni(adjustUni(base), titles, kl);
  });
  return [
    { key: 'general', kind: 'general', title: 'General', value: general },
    ...unis.map((u) => ({ key: `uni:${u.id}`, kind: 'uni', title: `${u.sigla} · ${u.name}`, value: u })),
    ...lessons.map((l) => ({ key: `lesson:${l.id}`, kind: 'lesson', title: l.title, value: l })),
  ];
}
