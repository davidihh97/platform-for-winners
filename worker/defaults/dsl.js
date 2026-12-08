// Atajos para escribir lecciones de forma compacta (solo para los datos iniciales).
// En la base de datos queda JSON simple, que se edita desde el panel admin.
export const H = (text) => ({ t: 'h', text });       // subtítulo
export const P = (text) => ({ t: 'p', text });       // párrafo
export const EX = (text) => ({ t: 'ex', text });     // ejemplo resuelto
export const TIP = (text) => ({ t: 'tip', text });   // consejo para el examen
export const LI = (...items) => ({ t: 'list', text: items.join('\n') }); // lista (una línea por punto)
export const FORM = (text) => ({ t: 'formula', text }); // fórmula destacada

// Pregunta fija: la primera opción es la correcta.
export const F = (q, options, explain = '') => ({ type: 'fija', q, options, explain });
// Plantilla con datos al azar.
export const T = (q, vars, answer, more = {}) => ({ type: 'plantilla', q, vars, answer, ...more });

export const L = (id, title, subject, theory, exercises, keywords = []) => ({ id, title, subject, keywords, theory, exercises });
