// Ampliaciones de las lecciones: partes nuevas de teoría, comprobaciones, ejercicios interactivos y
// pistas o soluciones paso a paso para ejercicios existentes (patch: { posición: { hint, steps } }).
import matematicaUtn from './matematica-utn.js';
import fisicaUtn from './fisica-utn.js';
import quimicaUtn from './quimica-utn.js';
import biologiaUtn from './biologia-utn.js';
import anatomiaUtn from './anatomia-utn.js';
import lenguajeUtn from './lenguaje-utn.js';
import estadisticaUtn from './estadistica-utn.js';
import emprendimientoUtn from './emprendimiento-utn.js';
import generales from './generales.js';
import comunNumerico from './comun-numerico.js';
import comunLogico from './comun-logico.js';
import comunVerbal from './comun-verbal-abstracto.js';
import comunSociales from './comun-sociales-lengua.js';
import comunMatematica from './comun-matematica-otros.js';

const ALL = [matematicaUtn, fisicaUtn, quimicaUtn, biologiaUtn, anatomiaUtn, lenguajeUtn, estadisticaUtn, emprendimientoUtn, generales, comunNumerico, comunLogico, comunVerbal, comunSociales, comunMatematica];

export const EXTRA = Object.assign({}, ...ALL);

export function applyExtra(l) {
  const x = EXTRA[l.id];
  if (!x) return l;
  const exercises = (l.exercises || []).map((e, i) => (x.patch?.[i] ? { ...e, ...x.patch[i] } : e));
  // Los bloques nuevos antes del primer subtítulo (p. ej. una comprobación) se agregan al final de la primera parte.
  const add = x.theory || [];
  const lead = add.findIndex((b) => b.t === 'h');
  const head = lead < 0 ? add : add.slice(0, lead);
  const rest = lead < 0 ? [] : add.slice(lead);
  const base = l.theory || [];
  const firstH = base.findIndex((b) => b.t === 'h');
  const second = firstH < 0 ? -1 : base.findIndex((b, i) => i > firstH && b.t === 'h');
  const cut = base.length && base[0].t !== 'h' ? (firstH < 0 ? base.length : firstH) : second < 0 ? base.length : second;
  const theory = [...base.slice(0, cut), ...head, ...base.slice(cut), ...rest];
  return { ...l, theory, exercises: [...exercises, ...(x.exercises || [])] };
}
