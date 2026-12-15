// Pruebas del motor de ejercicios y del contenido inicial (npm test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, fmt, interpolate, makeQuestion, checkExercise, grade, parseNumber, publicQuestion } from '../worker/engine.js';
import general from '../worker/defaults/general.js';
import { utnLessonsForTest } from './helpers.js';

test('evaluador: operaciones, funciones y precedencia', () => {
  assert.equal(evaluate('2 + 3 * 4'), 14);
  assert.equal(evaluate('2^3^2'), 512);
  assert.equal(evaluate('-2^2'), -4);
  assert.equal(evaluate('sqrt(16) + abs(-3)'), 7);
  assert.equal(evaluate('a*b - c', { a: 2, b: 5, c: 1 }), 9);
  assert.equal(evaluate('comb(5,2) + fact(3) + gcd(12,18)'), 22);
  assert.equal(Math.round(evaluate('sin(30)') * 1000) / 1000, 0.5);
  assert.throws(() => evaluate('alert(1)'));
  assert.throws(() => evaluate('constructor'));
});

test('formato e interpolación', () => {
  assert.equal(fmt(2.5), '2,5');
  assert.equal(fmt(3), '3');
  assert.equal(interpolate('{a}x {+b} = {=a+b}', { a: 2, b: -3 }), '2x − 3 = -1');
  assert.equal(interpolate('{*a}x', { a: 1 }), 'x');
  assert.equal(interpolate('{(b)}', { b: -4 }).startsWith('('), true);
});

test('plantilla: respuesta correcta entre las opciones', () => {
  const ex = { type: 'plantilla', q: '¿Cuánto es {a} + {b}?', vars: { a: '1..9', b: '1..9' }, answer: 'a+b' };
  for (let i = 0; i < 50; i++) {
    const q = makeQuestion(ex, { input: false });
    assert.ok(q.options.includes(q.answer));
    assert.equal(new Set(q.options).size, q.options.length);
    const [, a, b] = q.q.match(/(\d) \+ (\d)/);
    assert.equal(q.answer, String(+a + +b));
  }
});

test('fija: la primera opción es la correcta', () => {
  const q = makeQuestion({ type: 'fija', q: '¿Capital del Ecuador?', options: ['Quito', 'Guayaquil', 'Cuenca'] });
  assert.equal(q.answer, 'Quito');
  assert.equal(q.options.length, 3);
});

test('errores se reportan para el editor', () => {
  assert.ok(checkExercise({ type: 'fija', q: 'x', options: ['a'] }));
  assert.ok(checkExercise({ type: 'plantilla', q: 'x', vars: { a: '1..3' }, answer: 'a', where: 'a > 10' }));
});

test('contenido inicial: todos los ejercicios de la UTN funcionan', async () => {
  const lessons = await utnLessonsForTest();
  assert.ok(lessons.length >= 40);
  const bad = [];
  for (const l of lessons) {
    assert.ok(l.theory.length, `${l.id} sin teoría`);
    l.exercises.forEach((ex, i) => {
      const err = checkExercise(ex);
      if (err) bad.push(`${l.id}#${i}: ${err}`);
    });
  }
  assert.deepEqual(bad, []);
});

test('textos generales: precio de $50', () => {
  assert.equal(general.price, 50);
  assert.ok(general.texts.payWhatsapp.includes('{codigo}'));
});

test('lecciones: identificadores únicos y palabras clave extra válidas', async () => {
  const lessons = await utnLessonsForTest();
  const ids = lessons.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  const { EXTRA_KEYWORDS, adjustUni } = await import('../worker/defaults/comun/index.js');
  for (const k of Object.keys(EXTRA_KEYWORDS)) assert.ok(ids.includes(k), `palabras clave para lección inexistente: ${k}`);
  const u = adjustUni({ id: 'utb', name: 'UTB', faculties: [{ name: 'Área', careers: 'x' }] });
  assert.equal(u.faculties.length, 0);
  assert.equal(u.areas[0].name, 'Área');
  assert.ok(u.subjects.length >= 4);
  // Las lecciones asignadas directamente en los temarios de referencia existen.
  for (const id of ['utelvt', 'uinpiaw', 'utb', 'utmach', 'institutos', 'upec', 'unesum', 'uteq']) {
    const r = adjustUni({ id, name: id });
    for (const s of r.subjects) for (const t of s.units[0].topics) if (t.lesson) assert.ok(ids.includes(t.lesson), `${id}: ${t.lesson}`);
  }
});

test('interactivos: escribir, completar, ordenar, emparejar y verdadero/falso', () => {
  const w = makeQuestion({ type: 'plantilla', q: '{a} / 4', vars: { a: '1..9' }, answer: 'a/4', input: 'si' });
  assert.equal(w.kind, 'escribir');
  assert.ok(grade(w, String(w.num).replace('.', ',')).correct);
  assert.ok(!grade(w, String(w.num + 1)).correct);
  assert.equal(parseNumber(' 2,5 m '), 2.5);
  assert.equal(makeQuestion({ type: 'plantilla', q: 'x', vars: { a: '1..9' }, answer: 'a' }, { input: false }).kind, 'opcion');

  const c = makeQuestion({ type: 'completar', q: 'La capital es ___.', answers: ['Quito'] });
  assert.ok(grade(c, ' QUITO ').correct);
  assert.equal(publicQuestion(c).answer, undefined);

  const o = makeQuestion({ type: 'ordenar', q: 'Ordena', items: ['uno', 'dos', 'tres', 'cuatro'] });
  assert.notDeepEqual(o.items, ['uno', 'dos', 'tres', 'cuatro']);
  assert.ok(grade(o, ['uno', 'dos', 'tres', 'cuatro']).correct);
  assert.ok(!grade(o, o.items).correct);

  const e = makeQuestion({ type: 'emparejar', q: 'Une', pairs: [['H', 'hidrógeno'], ['O', 'oxígeno'], ['N', 'nitrógeno']] });
  const map = { H: 'hidrógeno', O: 'oxígeno', N: 'nitrógeno' };
  assert.ok(grade(e, e.left.map((l) => map[l])).correct);
  assert.ok(!grade(e, [...e.left].reverse().map((l) => map[l])).correct || e.left.length === 1);

  const v = makeQuestion({ type: 'vf', q: 'El agua hierve a 100 °C al nivel del mar.', answer: true });
  assert.deepEqual(v.options, ['Verdadero', 'Falso']);
  assert.ok(grade(v, 'Verdadero').correct);
  assert.ok(checkExercise({ type: 'ordenar', q: 'x', items: ['a', 'b'] }));
  assert.ok(checkExercise({ type: 'completar', q: 'sin espacio', answers: ['a'] }));
});

test('temas con varios contenidos: clase combinada', async () => {
  const { keywordList, matchLessons, mergeLessons } = await import('../worker/match.js');
  const lessons = Object.fromEntries((await utnLessonsForTest()).map((l) => [l.id, l]));
  const kl = keywordList(lessons);
  assert.deepEqual(matchLessons('Exponentes y radicales, Razones y proporciones, Regla de tres simple y compuesta', kl), ['mat-potencias-radicales', 'regla-de-tres']);
  // Falsos parecidos que no deben sumar clases.
  assert.deepEqual(matchLessons('Trabajo, potencia y energía cinética', kl), ['fis-energia-electricidad-ondas']);
  assert.ok(!matchLessons('Revolución liberal', kl).includes('bio-evolucion'));
  assert.ok(!matchLessons('Disoluciones: concentración, dilución y tipos', kl).includes('at-atencion'));
  const m = mergeLessons([lessons['porcentajes'], lessons['rn-fracciones']]);
  assert.equal(m.exercises.length, lessons['porcentajes'].exercises.length + lessons['rn-fracciones'].exercises.length);
  assert.equal(m.keys.length, m.exercises.length);
  assert.ok(m.keys[0].startsWith('porcentajes#'));
  assert.equal(m.parts.length, 2);
  assert.ok(m.theory.filter((b) => b.t === 'h' && b.text.startsWith('Porcentajes')).length >= 1);
});
