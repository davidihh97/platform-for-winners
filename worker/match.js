// Relación entre temas del temario y lecciones. Un tema puede nombrar varios contenidos
// («Exponentes y radicales, razones y proporciones, regla de tres»): en ese caso se arma una
// clase combinada con la teoría y los ejercicios de cada lección.

export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

export const MAX_PARTS = 4;

// Palabras demasiado generales para sumar una segunda clase («ecuaciones químicas» no es la clase de
// ecuaciones; «energía de ionización» no es la de energía). Sí sirven para elegir la clase principal.
const PRIMARY_ONLY = new Set(['ecuaciones', 'energia', 'aritmetica', 'presion', 'inferencia', 'inferencias', 'operaciones basicas', 'medicion', 'seres vivos', 'fisiologia', 'ionizacion']);

// Palabras clave ordenadas de la más larga a la más corta (la más específica gana).
export function keywordList(lessons) {
  return Object.values(lessons)
    .flatMap((l) => (l.keywords || []).map((k) => [norm(k), l.id]))
    .filter(([k]) => k)
    .sort((a, b) => b[0].length - a[0].length);
}

// Lecciones que nombra un tema, en el orden en que aparecen en su título.
// La principal es la de la palabra clave más larga. Cada palabra clave debe empezar al inicio de una
// palabra («revolución» no es «evolución») y las secundarias no pueden pisar un tramo ya reconocido.
export function matchLessons(name, kl, max = MAX_PARTS) {
  const n = norm(name);
  // Posición de la palabra clave al inicio de una palabra (o -1).
  const wordAt = (k, from = 0) => {
    for (let at = n.indexOf(k, from); at >= 0; at = n.indexOf(k, at + 1)) if (at === 0 || !/[a-z0-9]/.test(n[at - 1])) return at;
    return -1;
  };
  const first = kl.find(([k]) => wordAt(k) >= 0);
  if (!first) return [];
  const taken = [];
  const found = new Map();
  const free = (a, b) => taken.every(([x, y]) => b <= x || a >= y);
  const add = (k, id, at) => {
    taken.push([at, at + k.length]);
    if (!found.has(id) || found.get(id) > at) found.set(id, at);
  };
  add(first[0], first[1], wordAt(first[0]));
  for (const [k, id] of kl) {
    if (k.length < 5 || PRIMARY_ONLY.has(k)) continue;
    for (let at = wordAt(k); at >= 0; at = wordAt(k, at + 1)) {
      if (free(at, at + k.length)) {
        add(k, id, at);
        break;
      }
    }
  }
  // En el orden del título; si hay que recortar, la principal se conserva.
  const all = [...found.entries()].sort((a, b) => a[1] - b[1]).map(([id]) => id);
  if (all.length <= max) return all;
  const kept = all.filter((id) => id === first[1]).concat(all.filter((id) => id !== first[1]).slice(0, max - 1));
  return all.filter((id) => kept.includes(id));
}

// Clase combinada: la teoría de cada lección, con su nombre delante de cada parte, y todos sus ejercicios
// (cada uno conserva su clave original para no repetir preguntas ya vistas).
export function mergeLessons(list) {
  if (list.length === 1) return list[0];
  const short = (l) => String(l.title).split(/[:(,]/)[0].trim();
  const theory = [];
  const exercises = [];
  const keys = [];
  for (const l of list) {
    const blocks = l.theory || [];
    if (blocks[0]?.t !== 'h') theory.push({ t: 'h', text: short(l) });
    for (const b of blocks) theory.push(b.t === 'h' ? { ...b, text: `${short(l)} · ${b.text}` } : b);
    (l.exercises || []).forEach((ex, i) => {
      exercises.push(ex);
      keys.push(`${l.id}#${i}`);
    });
  }
  return {
    id: 'mix:' + list.map((l) => l.id).join('+'),
    title: list.map(short).join(' · '),
    parts: list.map((l) => ({ id: l.id, title: l.title })),
    theory,
    exercises,
    keys,
  };
}
