// Biblioteca de lecciones compartida entre universidades.
//
// Cada LECCIÓN es un concepto (ej. "Ecuaciones de primer grado") con:
//   - theory: explicación en bloques ({ h } subtítulo, { p } párrafo, { ex } ejemplo resuelto, { tip })
//   - gen: generador de ejercicios con datos al azar (se pueden resolver una y otra vez)
//   - match: expresión que reconoce el concepto en el nombre de un tema del temario
// Un tema del temario de cualquier universidad usa la primera lección cuyo `match` coincide.
// Para agregar contenido: añade una lección aquí; aparecerá en todas las universidades que la evalúan.

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const fmt = (n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100).replace('.', ','));
// 4 opciones: la correcta y 3 distractores distintos.
function options(correct, distract) {
  const set = new Set([fmt(correct)]);
  for (const d of distract) if (set.size < 4 && Number.isFinite(d)) set.add(fmt(d));
  let k = 1;
  while (set.size < 4) set.add(fmt(correct + k++ * (Math.random() < 0.5 ? -1 : 1) * Math.max(1, Math.round(Math.abs(correct) * 0.1))));
  return shuffle([...set]);
}

export const LESSONS = [
  // El orden importa: los conceptos más específicos van primero ("Sistemas de ecuaciones" antes que "Ecuaciones").
  {
    id: 'sistemas-2x2',
    title: 'Sistemas de ecuaciones 2×2',
    match: /sistemas? de ecuaciones/i,
    theory: [
      { p: 'Un sistema 2×2 son dos ecuaciones con dos incógnitas. La solución es el par (x, y) que cumple ambas a la vez.' },
      { h: 'Método de reducción' },
      { p: 'Multiplica una o ambas ecuaciones para que una incógnita tenga coeficientes opuestos; súmalas para eliminarla, despeja la otra y reemplaza.' },
      { ex: 'x + y = 10 y x − y = 4 → sumando: 2x = 14 → x = 7 → y = 3' },
      { h: 'Método de sustitución' },
      { p: 'Despeja una incógnita en una ecuación y reemplázala en la otra.' },
      { tip: 'En el examen suele ser más rápido probar las opciones en las dos ecuaciones.' },
    ],
    gen() {
      const x = ri(-4, 9), y = ri(-4, 9), a = ri(1, 4), b = ri(1, 4), c = ri(1, 4), d = -ri(1, 4);
      if (a * d - b * c === 0) return this.gen();
      const e = a * x + b * y, f = c * x + d * y;
      const term = (k, v, first) => `${k < 0 ? (first ? '−' : '− ') : first ? '' : '+ '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`;
      const opts = shuffle([`x = ${x}, y = ${y}`, `x = ${y}, y = ${x}`, `x = ${x + 1}, y = ${y - 1}`, `x = ${-x}, y = ${y + 2}`].filter((v, i, s) => s.indexOf(v) === i));
      while (opts.length < 4) opts.push(`x = ${x + opts.length}, y = ${y}`);
      return {
        q: `Resuelve el sistema: ${term(a, 'x', true)} ${term(b, 'y')} = ${e}  ;  ${term(c, 'x', true)} ${term(d, 'y')} = ${f}`,
        options: opts,
        answer: `x = ${x}, y = ${y}`,
        explain: `Comprobación: ${a}(${x}) + ${b}(${y}) = ${e} y ${c}(${x}) + (${d})(${y}) = ${f}`,
      };
    },
  },
  {
    id: 'ecuaciones-lineales',
    title: 'Ecuaciones de primer grado',
    match: /ecuaci[oó]n(es)? (de primer grado|lineal)|ecuaciones e inecuaciones|ecuaciones de primer|ecuaciones$/i,
    theory: [
      { p: 'Una ecuación de primer grado tiene una sola incógnita elevada a la potencia 1, por ejemplo 3x + 5 = 20. Resolverla es encontrar el valor de x que hace verdadera la igualdad.' },
      { h: 'Pasos' },
      { p: '1. Quita paréntesis y denominadores. 2. Agrupa los términos con x a un lado y los números al otro (lo que suma pasa restando y viceversa). 3. Reduce términos semejantes. 4. Despeja x dividiendo para su coeficiente.' },
      { ex: '3x + 5 = 20 → 3x = 20 − 5 → 3x = 15 → x = 15 ÷ 3 = 5' },
      { ex: '2(x − 4) = x + 3 → 2x − 8 = x + 3 → 2x − x = 3 + 8 → x = 11' },
      { tip: 'Comprueba siempre: reemplaza tu respuesta en la ecuación original. En el examen esto también sirve para descartar opciones.' },
    ],
    gen() {
      const x = ri(-9, 12), a = pick([2, 3, 4, 5, 6, 7]), b = ri(-15, 20), c = a * x + b;
      if (Math.random() < 0.5) {
        const bs = b < 0 ? `− ${-b}` : `+ ${b}`;
        return {
          q: `Resuelve: ${a}x ${bs} = ${c}`,
          options: options(x, [x + 1, -x, (c + b) / a, x - 2]),
          answer: fmt(x),
          explain: `${a}x = ${c} ${b < 0 ? '+ ' + -b : '− ' + b} = ${c - b} → x = ${c - b} ÷ ${a} = ${fmt(x)}`,
        };
      }
      const d = ri(1, 6), k = pick([2, 3]), r = k * (x - d) - x; // k(x − d) = x + r
      return {
        q: `Resuelve: ${k}(x − ${d}) = x ${r < 0 ? '− ' + -r : '+ ' + r}`,
        options: options(x, [x + d, x - d, (r + d) / (k - 1), -x]),
        answer: fmt(x),
        explain: `${k}x − ${k * d} = x ${r < 0 ? '− ' + -r : '+ ' + r} → ${k - 1}x = ${r + k * d} → x = ${fmt(x)}`,
      };
    },
  },
  {
    id: 'porcentajes',
    title: 'Porcentajes',
    match: /porcentaje|tanto por ciento|descuento/i,
    theory: [
      { p: 'Un porcentaje es una fracción de 100: el 25 % significa 25 de cada 100, es decir 25/100 = 0,25.' },
      { h: 'Las tres preguntas típicas' },
      { p: 'El p % de N: multiplica N × p ÷ 100. Qué porcentaje es A de B: (A ÷ B) × 100. Aumentos y descuentos: precio × (1 ± p/100).' },
      { ex: 'El 15 % de 80 = 80 × 0,15 = 12' },
      { ex: 'Un producto de $50 con 20 % de descuento: 50 × 0,80 = $40' },
      { tip: 'Dos descuentos seguidos no se suman: 20 % y luego 10 % equivalen a 0,8 × 0,9 = 0,72, es decir 28 % de descuento.' },
    ],
    gen() {
      const t = ri(0, 2);
      if (t === 0) {
        const p = pick([5, 10, 12, 15, 20, 25, 30, 40, 75]), n = pick([40, 60, 80, 120, 150, 200, 240, 360]);
        const r = (n * p) / 100;
        return { q: `¿Cuánto es el ${p} % de ${n}?`, options: options(r, [r * 2, n - r, p, r / 2]), answer: fmt(r), explain: `${n} × ${p} ÷ 100 = ${fmt(r)}` };
      }
      if (t === 1) {
        const price = pick([40, 50, 80, 120, 150, 250]), p = pick([10, 15, 20, 25, 30, 40]);
        const r = (price * (100 - p)) / 100;
        return { q: `Un artículo cuesta $${price} y tiene ${p} % de descuento. ¿Cuánto se paga?`, options: options(r, [price - p, (price * p) / 100, price * (1 + p / 100)]), answer: fmt(r), explain: `${price} × (1 − ${p}/100) = ${price} × ${fmt((100 - p) / 100)} = ${fmt(r)}` };
      }
      const b = pick([20, 25, 40, 50, 80, 200]), p = pick([10, 20, 25, 40, 60, 75]), a = (b * p) / 100;
      return { q: `¿Qué porcentaje de ${b} es ${fmt(a)}?`, options: options(p, [100 - p, p / 2, p + 10]).map((o) => o + ' %'), answer: fmt(p) + ' %', explain: `(${fmt(a)} ÷ ${b}) × 100 = ${p} %` };
    },
  },
  {
    id: 'sucesiones',
    title: 'Sucesiones numéricas',
    match: /sucesi[oó]n|series? num[eé]ricas?|progresi[oó]n/i,
    theory: [
      { p: 'Una sucesión es una lista de números que sigue una regla. Encontrar el siguiente término es descubrir esa regla.' },
      { h: 'Cómo encontrar la regla' },
      { p: 'Mira primero las diferencias entre términos consecutivos (sucesión aritmética: se suma siempre lo mismo). Si no son iguales, prueba con cocientes (geométrica: se multiplica siempre por lo mismo). Si tampoco, revisa las diferencias de las diferencias o dos sucesiones intercaladas.' },
      { ex: '3, 7, 11, 15, … → diferencia +4 → siguiente 19' },
      { ex: '2, 6, 18, 54, … → razón ×3 → siguiente 162' },
      { ex: '1, 2, 4, 7, 11, … → diferencias +1, +2, +3, +4 → siguiente 16' },
      { tip: 'Término n de una aritmética: aₙ = a₁ + (n − 1)·d.' },
    ],
    gen() {
      const t = ri(0, 2);
      let seq, next, rule;
      if (t === 0) {
        const a = ri(-5, 20), d = pick([-7, -4, -3, 3, 4, 5, 6, 8, 9]);
        seq = Array.from({ length: 5 }, (_, i) => a + i * d); next = a + 5 * d; rule = `se suma ${d} cada vez`;
      } else if (t === 1) {
        const a = pick([1, 2, 3, 5]), r = pick([2, 3]);
        seq = Array.from({ length: 5 }, (_, i) => a * r ** i); next = a * r ** 5; rule = `se multiplica por ${r}`;
      } else {
        const a = ri(1, 10), d = ri(1, 3);
        seq = [a]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + d + (i - 1)); next = seq[4] + d + 4; rule = `las diferencias aumentan de 1 en 1 (${d}, ${d + 1}, ${d + 2}, …)`;
      }
      return { q: `¿Qué número sigue? ${seq.join(', ')}, …`, options: options(next, [next + 1, next - 2, seq[4] * 2]), answer: fmt(next), explain: `Regla: ${rule} → ${fmt(next)}` };
    },
  },
  {
    id: 'regla-de-tres',
    title: 'Regla de tres y proporcionalidad',
    match: /regla de (tres|3)|proporcionalidad|razones y proporciones|magnitudes/i,
    theory: [
      { p: 'Dos magnitudes son directamente proporcionales si al duplicar una se duplica la otra (más obreros → más paredes). Son inversamente proporcionales si al duplicar una la otra se reduce a la mitad (más obreros → menos días).' },
      { h: 'Regla de tres directa' },
      { ex: '4 cuadernos cuestan $10. ¿Cuánto cuestan 6? → x = 6 × 10 ÷ 4 = $15' },
      { h: 'Regla de tres inversa' },
      { ex: '6 obreros tardan 10 días. ¿Cuánto tardan 4? → x = 6 × 10 ÷ 4 = 15 días' },
      { tip: 'Antes de calcular pregúntate: si una magnitud aumenta, ¿la otra aumenta o disminuye? Eso decide si es directa o inversa.' },
    ],
    gen() {
      if (Math.random() < 0.5) {
        const a = pick([2, 3, 4, 5, 6]), unit = pick([2, 3, 4, 5, 7]), b = a * unit, c = pick([6, 8, 9, 10, 12, 15]);
        const r = c * unit;
        return { q: `${a} libros cuestan $${b}. ¿Cuánto cuestan ${c} libros?`, options: options(r, [(a * b) / c, r + unit, b + c]), answer: fmt(r), explain: `Directa: x = ${c} × ${b} ÷ ${a} = ${fmt(r)}` };
      }
      const w = pick([2, 3, 4, 6]), d = pick([6, 8, 12, 18, 24]), w2 = pick([2, 3, 4, 6, 8, 12].filter((x) => x !== w && (w * d) % x === 0));
      const r = (w * d) / w2;
      return { q: `${w} obreros construyen un muro en ${d} días. ¿En cuántos días lo harían ${w2} obreros?`, options: options(r, [(w2 * d) / w, d + w2 - w, d]), answer: fmt(r), explain: `Inversa: x = ${w} × ${d} ÷ ${w2} = ${fmt(r)} días` };
    },
  },
];

const byId = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
export const lessonFor = (topicName) => LESSONS.find((l) => l.match.test(topicName)) || null;
export const lessonById = (id) => byId[id] || null;
