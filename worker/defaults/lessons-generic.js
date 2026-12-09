// Lecciones generales que se reconocen solas en el temario de cualquier universidad
// (por sus palabras clave), además de las asignadas tema por tema.
import { H, P, EX, TIP, FORM, F, T, L } from './dsl.js';

export default [
  L('sistemas-2x2', 'Sistemas de ecuaciones 2×2', 'Matemática', [
    P('Un sistema 2×2 son dos ecuaciones con dos incógnitas. La solución es el par (x, y) que cumple las dos a la vez.'),
    H('Método de reducción'),
    P('Multiplica una o ambas ecuaciones para que una incógnita tenga coeficientes opuestos; súmalas para eliminarla, despeja la otra y reemplaza.'),
    EX('x + y = 10 y x − y = 4 → sumando: 2x = 14 → x = 7 → y = 3'),
    H('Método de sustitución'),
    P('Despeja una incógnita en una ecuación y reemplázala en la otra.'),
    TIP('En el examen suele ser más rápido probar las opciones en las dos ecuaciones.'),
  ], [
    T('Resuelve el sistema:  {*a}x {+*b}y = {=a*x+b*y}  ;  {*c}x {+*d}y = {=c*x+d*y}', { x: '-4..8', y: '-4..8', a: '1..4', b: '1..4', c: '1..4', d: '-4..-1' }, 'x = {x}, y = {y}', {
      answerType: 'texto', wrong: ['x = {y}, y = {x}', 'x = {=x+1}, y = {=y-1}', 'x = {=-x}, y = {=y+2}'], where: 'a*d - b*c != 0 && x != y',
      explain: 'Comprobación: {a}({x}) {+b}({y}) = {=a*x+b*y} y {c}({x}) {+d}({y}) = {=c*x+d*y}',
    }),
    T('La suma de dos números es {=x+y} y su diferencia es {=x-y}. ¿Cuál es el mayor?', { x: '10..60', y: '1..40' }, 'x', { wrong: ['y', 'x+y', '(x+y)/2'], where: 'x > y', explain: 'Sumando ambas ecuaciones: 2x = {=2*x} → x = {x}' }),
  ], ['sistemas de ecuaciones', 'sistema de ecuaciones']),

  L('ecuaciones-lineales', 'Ecuaciones de primer grado', 'Matemática', [
    P('Una ecuación de primer grado tiene una sola incógnita elevada a la potencia 1, por ejemplo 3x + 5 = 20. Resolverla es encontrar el valor de x que hace verdadera la igualdad.'),
    H('Pasos'),
    P('1. Quita paréntesis y denominadores. 2. Agrupa los términos con x a un lado y los números al otro (lo que suma pasa restando y viceversa). 3. Reduce términos semejantes. 4. Despeja x dividiendo para su coeficiente.'),
    EX('3x + 5 = 20 → 3x = 20 − 5 → 3x = 15 → x = 15 ÷ 3 = 5'),
    EX('2(x − 4) = x + 3 → 2x − 8 = x + 3 → 2x − x = 3 + 8 → x = 11'),
    TIP('Comprueba siempre: reemplaza tu respuesta en la ecuación original. En el examen esto también sirve para descartar opciones.'),
  ], [
    T('Resuelve: {a}x {+b} = {=a*x+b}', { x: '-9..12', a: '2..7', b: '-15..20' }, 'x', { wrong: ['x+1', '-x', '(a*x+2*b)/a'], where: 'b != 0', explain: '{a}x = {=a*x+b} {+-b} = {=a*x} → x = {=a*x} ÷ {a} = {x}' }),
    T('Resuelve: {k}(x − {d}) = x {+r}', { x: '-6..12', d: '1..6', k: '2,3', r: '=k*(x-d)-x' }, 'x', { wrong: ['x+d', 'x-d', '-x'], where: 'r != 0', explain: '{k}x − {=k*d} = x {+r} → {*=k-1}x = {=r+k*d} → x = {x}' }),
  ], ['ecuaciones de primer grado', 'ecuacion lineal', 'ecuaciones lineales', 'ecuaciones e inecuaciones', 'ecuaciones']),

  L('porcentajes', 'Porcentajes', 'Matemática', [
    P('Un porcentaje es una fracción de 100: el 25 % significa 25 de cada 100, es decir 25/100 = 0,25.'),
    H('Las tres preguntas típicas'),
    P('El p % de N: N × p ÷ 100. Qué porcentaje es A de B: (A ÷ B) × 100. Aumentos y descuentos: precio × (1 ± p/100).'),
    EX('El 15 % de 80 = 80 × 0,15 = 12'),
    EX('Un producto de $50 con 20 % de descuento: 50 × 0,80 = $40'),
    TIP('Dos descuentos seguidos no se suman: 20 % y luego 10 % equivalen a 0,8 × 0,9 = 0,72, es decir 28 % de descuento.'),
  ], [
    T('¿Cuánto es el {p} % de {n}?', { p: '5,10,12,15,20,25,30,40,75', n: '40,60,80,120,150,200,240,360' }, 'n*p/100', { wrong: ['n*p/10', 'n-n*p/100', 'p'], explain: '{n} × {p} ÷ 100 = {=n*p/100}' }),
    T('Un artículo cuesta ${n} y tiene {p} % de descuento. ¿Cuánto se paga?', { p: '10,15,20,25,30,40', n: '40,50,80,120,150,250' }, 'n*(100-p)/100', { wrong: ['n-p', 'n*p/100', 'n*(100+p)/100'], explain: '{n} × (1 − {p}/100) = {=n*(100-p)/100}' }),
    T('¿Qué porcentaje de {b} es {=b*p/100}?', { b: '20,25,40,50,80,200', p: '10,20,25,40,60,75' }, 'p', { unit: '%', wrong: ['100-p', 'p/2', 'p+10'], explain: '({=b*p/100} ÷ {b}) × 100 = {p} %' }),
  ], ['porcentaje', 'tanto por ciento', 'descuento']),

  L('sucesiones', 'Sucesiones numéricas', 'Matemática', [
    P('Una sucesión es una lista de números que sigue una regla. Encontrar el siguiente término es descubrir esa regla.'),
    H('Cómo encontrar la regla'),
    P('Mira primero las diferencias entre términos consecutivos (aritmética: se suma siempre lo mismo). Si no son iguales, prueba con cocientes (geométrica: se multiplica siempre por lo mismo). Si tampoco, revisa las diferencias de las diferencias o dos sucesiones intercaladas.'),
    EX('3, 7, 11, 15, … → diferencia +4 → siguiente 19'),
    EX('2, 6, 18, 54, … → razón ×3 → siguiente 162'),
    EX('1, 2, 4, 7, 11, … → diferencias +1, +2, +3, +4 → siguiente 16'),
    FORM('Aritmética: aₙ = a₁ + (n − 1)·d     Geométrica: aₙ = a₁·rⁿ⁻¹'),
  ], [
    T('¿Qué número sigue? {a}, {=a+d}, {=a+2*d}, {=a+3*d}, {=a+4*d}, …', { a: '-5..20', d: '-7,-4,-3,3,4,5,6,8,9' }, 'a+5*d', { wrong: ['a+5*d+1', 'a+6*d', 'a+4*d+2*d'], explain: 'Se suma {d} cada vez: {=a+4*d} {+d} = {=a+5*d}' }),
    T('¿Qué número sigue? {a}, {=a*r}, {=a*r^2}, {=a*r^3}, …', { a: '1,2,3,5', r: '2,3' }, 'a*r^4', { wrong: ['a*r^3+a*r', 'a*r^4+r', 'a*r^3*2+1'], explain: 'Se multiplica por {r}: {=a*r^3} × {r} = {=a*r^4}' }),
    T('En una progresión aritmética a₁ = {a} y d = {d}. ¿Cuál es el término {n}?', { a: '-10..20', d: '-5..9', n: '8..25' }, 'a+(n-1)*d', { wrong: ['a+n*d', 'a*n+d', 'a+(n-2)*d'], where: 'd != 0', explain: 'aₙ = {a} + ({n} − 1)·({d}) = {=a+(n-1)*d}' }),
  ], ['sucesion', 'sucesiones', 'series numericas', 'serie numerica', 'progresion', 'progresiones']),

  L('regla-de-tres', 'Regla de tres y proporcionalidad', 'Matemática', [
    P('Dos magnitudes son directamente proporcionales si al duplicar una se duplica la otra (más cuadernos → más dinero). Son inversamente proporcionales si al duplicar una la otra se reduce a la mitad (más obreros → menos días).'),
    H('Regla de tres directa'),
    EX('4 cuadernos cuestan $10. ¿Cuánto cuestan 6? → x = 6 × 10 ÷ 4 = $15'),
    H('Regla de tres inversa'),
    EX('6 obreros tardan 10 días. ¿Cuánto tardan 4? → x = 6 × 10 ÷ 4 = 15 días'),
    TIP('Antes de calcular pregúntate: si una magnitud aumenta, ¿la otra aumenta o disminuye? Eso decide si es directa o inversa.'),
  ], [
    T('{a} libros cuestan ${=a*u}. ¿Cuánto cuestan {c} libros?', { a: '2..6', u: '2,3,4,5,7', c: '6,8,9,10,12,15' }, 'c*u', { wrong: ['a*a*u/c', 'c*u+u', 'a*u+c'], where: 'a != c', explain: 'Directa: x = {c} × {=a*u} ÷ {a} = {=c*u}' }),
    T('{w} obreros construyen un muro en {d} días. ¿En cuántos días lo harían {v} obreros?', { w: '2,3,4,6', d: '6,8,12,18,24', v: '2,3,4,6,8,12' }, 'w*d/v', { unit: 'días', wrong: ['v*d/w', 'd+v-w', 'd'], where: 'w != v && (w*d) % v == 0', explain: 'Inversa: x = {w} × {d} ÷ {v} = {=w*d/v} días' }),
  ], ['regla de tres', 'regla de 3', 'proporcionalidad', 'razones y proporciones', 'magnitudes proporcionales']),
];
