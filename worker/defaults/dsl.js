// Atajos para escribir lecciones de forma compacta (solo para los datos iniciales).
// En la base de datos queda JSON simple, que se edita desde el panel admin.
export const H = (text) => ({ t: 'h', text });       // subtítulo
export const P = (text) => ({ t: 'p', text });       // párrafo
export const EX = (text) => ({ t: 'ex', text });     // ejemplo resuelto
export const TIP = (text) => ({ t: 'tip', text });   // consejo para el examen
export const LI = (...items) => ({ t: 'list', text: items.join('\n') }); // lista (una línea por punto)
export const FORM = (text) => ({ t: 'formula', text }); // fórmula destacada
// Pregunta de comprobación dentro de la teoría (la primera opción es la correcta).
export const CHK = (text, options, explain = '') => ({ t: 'check', text, options, explain });

// Pregunta fija: la primera opción es la correcta.
// «more» admite hint (pista) y steps (solución paso a paso) en todos los tipos.
export const F = (q, options, explain = '', more = {}) => ({ type: 'fija', q, options, explain, ...more });
// Verdadero o falso.
export const VF = (q, answer, explain = '', more = {}) => ({ type: 'vf', q, answer, explain, ...more });
// Completar: el espacio se marca con ___; answers son las respuestas aceptadas.
export const CMP = (q, answers, explain = '', more = {}) => ({ type: 'completar', q, answers, explain, ...more });
// Ordenar: items en el orden correcto (se muestran mezclados).
export const ORD = (q, items, explain = '', more = {}) => ({ type: 'ordenar', q, items, explain, ...more });
// Emparejar: pares [izquierda, derecha].
export const EMP = (q, pairs, explain = '', more = {}) => ({ type: 'emparejar', q, pairs, explain, ...more });
// Plantilla con datos al azar.
export const T = (q, vars, answer, more = {}) => ({ type: 'plantilla', q, vars, answer, ...more });

export const L = (id, title, subject, theory, exercises, keywords = []) => ({ id, title, subject, keywords, theory, exercises });
