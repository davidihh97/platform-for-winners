// Razonamiento abstracto y atención y concentración.
// Las pruebas reales usan dibujos; aquí se practican las mismas reglas con símbolos y flechas.
// (Desde el panel se pueden agregar más ejercicios con los símbolos que se necesiten.)
import { H, P, EX, TIP, LI, F, T, L } from '../dsl.js';

export default [
  L('ra-patrones', 'Razonamiento abstracto: secuencias, rotaciones y matrices', 'Razonamiento abstracto', [
    P('En el razonamiento abstracto no hay números ni palabras: hay figuras que cambian siguiendo una regla. Las reglas más comunes son pocas y se repiten en casi todas las pruebas.'),
    H('Reglas más frecuentes'),
    LI('Rotación: la figura gira 45°, 90° o 180° en cada paso (en sentido horario ↻ o antihorario ↺).', 'Traslación: un elemento se mueve una posición en cada paso (por ejemplo, por las esquinas de un cuadrado).', 'Aumento o disminución: se agrega o quita un elemento, un lado o una línea.', 'Alternancia: dos estados se alternan (relleno/vacío, grande/pequeño).', 'Superposición: la tercera figura es la suma (o la diferencia) de las dos primeras.'),
    EX('↑ → ↓ ← ↑ … gira 90° en sentido horario: sigue →'),
    EX('■ □ ■ □ … alterna relleno y vacío: sigue ■'),
    H('Matrices 3×3'),
    P('En una matriz, la regla puede ir por filas o por columnas. Revisa primero las filas: si cada fila tiene los mismos tres elementos en distinto orden, la casilla vacía lleva el que falta.'),
    H('Dominós'),
    P('Cada ficha tiene dos números (0 a 6). Busca una regla para la parte de arriba y otra para la de abajo; al pasar de 6 se vuelve a 0.'),
    H('Figuras en 2D y 3D'),
    P('En proyecciones y desarrollos (cubos desplegados) recuerda: en un cubo, las caras opuestas nunca se tocan en el desplegado; quedan separadas por una cara.'),
    TIP('Fíjate en un solo elemento a la vez (la flecha, el punto, el color). Cuando encuentres su regla, comprueba con el resto.'),
  ], [
    F('¿Qué sigue? ↑ → ↓ ← ↑ → …', ['↓', '←', '↑', '→'], 'La flecha gira 90° en sentido horario en cada paso.'),
    F('¿Qué sigue? ↑ ↗ → ↘ ↓ …', ['↙', '←', '↖', '↑'], 'Gira 45° en sentido horario: después de ↓ viene ↙.'),
    F('¿Qué sigue? ■ □ □ ■ □ □ ■ …', ['□', '■', '▲', '●'], 'Se repite el bloque ■ □ □; después de ■ viene □.'),
    F('¿Qué sigue? ● ●● ●●● ●●●● …', ['●●●●●', '●●●', '●●●●', '●●'], 'Se agrega un punto en cada paso.'),
    F('¿Qué sigue? ▲ ▶ ▼ ◀ ▲ …', ['▶', '▼', '◀', '▲'], 'El triángulo gira 90° en sentido horario.'),
    F('¿Qué sigue? ○● ●○ ○● ●○ …', ['○●', '●○', '●●', '○○'], 'Las dos figuras se alternan de posición en cada paso.'),
    F('Matriz por filas: [▲ ■ ●] [■ ● ▲] [● ▲ ?]. ¿Qué va en «?»', ['■', '▲', '●', '◆'], 'Cada fila tiene ▲, ■ y ●; en la tercera falta ■.'),
    F('Dominós (arriba/abajo): 1/6, 2/5, 3/4, 4/3, … ¿Qué ficha sigue?', ['5/2', '5/3', '4/2', '6/1'], 'Arriba aumenta de 1 en 1; abajo disminuye de 1 en 1.'),
    F('Dominós: 0/1, 2/3, 4/5, 6/0, … ¿Qué ficha sigue?', ['1/2', '0/1', '2/3', '1/1'], 'Los números avanzan de uno en uno (0, 1, 2, … 6, 0, 1, 2): después de 6/0 viene 1/2.'),
    F('¿Qué figura no pertenece al grupo? ■ ▲ ◆ ● ▶', ['●', '■', '▲', '◆'], 'Todas tienen lados rectos (polígonos) excepto el círculo.'),
    F('En un cubo desplegado en cruz (una columna de 4 caras con un brazo a cada lado), la 1.ª y la 3.ª cara de la columna quedan, al armarlo:', ['Opuestas', 'Contiguas', 'Iguales', 'En la misma arista'], 'Entre ellas hay una sola cara en línea recta (la 2.ª): dos caras separadas así quedan opuestas. En cambio, la 1.ª y la 4.ª se tocan al cerrar la columna.'),
    F('Si giras 180° la letra «b», se ve como:', ['q', 'd', 'p', 'b'], 'Un giro de 180° invierte arriba-abajo e izquierda-derecha: b → q.'),
    F('¿Cuál es la imagen en espejo (reflejo horizontal) de «◀■»?', ['■▶', '▶■', '■◀', '◀■'], 'En el espejo se invierte el orden y la orientación: ■▶.'),
  ], ['razonamiento abstracto', 'abstracto', 'patrones abstractos', 'secuencias graficas', 'secuencias y patrones graficos', 'rotacion de figuras', 'transformacion de figuras', 'figura rotativa', 'dominos', 'matrices graficas', 'analogias graficas', 'semejanzas graficas', 'diferencias graficas', 'semejanzas y diferencias graficas', 'proyeccion de objetos', 'perspectiva', 'figuras excluidas', 'conjuntos graficos', 'deformacion de objetos', 'cambio posicional', 'complicacion y simplificacion', 'graficos 2d y 3d', 'identificacion de patrones', 'identificar patrones', 'relaciones espaciales', 'logico abstracto']),

  L('at-atencion', 'Atención y concentración', 'Atención y concentración', [
    P('Estas preguntas miden la rapidez y la exactitud para percibir detalles: comparar códigos, contar símbolos, encontrar el elemento distinto o recordar lo que viste.'),
    H('Tipos de preguntas'),
    LI('Discriminación visual: ¿cuál de las opciones es idéntica al modelo?', 'Búsqueda de similares o diferentes: encontrar el código que cambia en una letra o cifra.', 'Conteo: cuántas veces aparece un símbolo en una fila.', 'Memoria visual: recordar una secuencia vista unos segundos.', 'Rapidez perceptiva: operaciones o comparaciones simples contra el tiempo.'),
    H('Técnica'),
    LI('Compara por bloques de 2 o 3 caracteres, de izquierda a derecha.', 'Al contar, marca mentalmente (o con el dedo) cada símbolo ya contado.', 'Fíjate en los pares que se confunden: 6/9, 1/7, O/0, b/d, p/q, m/n.'),
    TIP('Aquí el tiempo es clave: no te detengas más de 20 segundos en una pregunta. Practica a diario unos minutos; esta habilidad mejora mucho con entrenamiento.'),
  ], [
    T('¿Cuál código es idéntico a {a}{b}{c}-{d}{e}{f}?', { a: '1..9', b: '0..9', c: '0..9', d: '1..9', e: '0..9', f: '0..9' }, '{a}{b}{c}-{d}{e}{f}', { answerType: 'texto', wrong: ['{b}{a}{c}-{d}{e}{f}', '{a}{b}{c}-{d}{f}{e}', '{a}{c}{b}-{d}{e}{f}'], where: 'a != b && b != c && e != f && b != 0', explain: 'Compara de 3 en 3: {a}{b}{c} y {d}{e}{f}. Las demás opciones intercambian dos cifras.' }),
    T('¿Cuántas veces aparece el {k}?   {a} {k} {b} {c} {k} {d} {e} {k} {f}', { k: '3,6,8,9', a: '1..9', b: '1..9', c: '1..9', d: '1..9', e: '1..9', f: '1..9' }, '3+(a==k)+(b==k)+(c==k)+(d==k)+(e==k)+(f==k)', { wrong: ['3+(a==k)+(b==k)+(c==k)+(d==k)+(e==k)+(f==k)+1', '3+(a==k)+(b==k)+(c==k)+(d==k)+(e==k)+(f==k)-1', '3+(a==k)+(b==k)+(c==k)+(d==k)+(e==k)+(f==k)+2'], explain: 'Contando con cuidado, el {k} aparece {=3+(a==k)+(b==k)+(c==k)+(d==k)+(e==k)+(f==k)} veces.' }),
    T('Rapidez: {a} + {b} − {c} = ?', { a: '10..60', b: '5..40', c: '3..30' }, 'a+b-c', { wrong: ['a+b+c', 'a-b+c', 'a+b-c+10'], explain: '{a} + {b} = {=a+b}; − {c} = {=a+b-c}' }),
    T('¿Cuántos números de la lista son mayores que {k}?   {a}, {b}, {c}, {d}, {e}', { k: '40..60', a: '20..80', b: '20..80', c: '20..80', d: '20..80', e: '20..80' }, '(a>k)+(b>k)+(c>k)+(d>k)+(e>k)', { wrong: ['(a>k)+(b>k)+(c>k)+(d>k)+(e>k)+1', '5-((a>k)+(b>k)+(c>k)+(d>k)+(e>k))', '(a>k)+(b>k)+(c>k)+(d>k)+(e>k)-1'], where: 'a != k && b != k && c != k && d != k && e != k', explain: 'Revisando uno por uno, {=(a>k)+(b>k)+(c>k)+(d>k)+(e>k)} son mayores que {k}.' }),
    F('¿En qué pareja los dos códigos son DIFERENTES?', ['K7BX98 — K7BX93', 'M4TQ21 — M4TQ21', 'P9LZ60 — P9LZ60', 'H2WR57 — H2WR57'], 'En la primera pareja el último dígito cambia: 98 y 93.'),
    F('¿Cuál es idéntico a «RTM-0619»?', ['RTM-0619', 'RTN-0619', 'RTM-0916', 'RMT-0619'], 'Las otras cambian M por N, invierten 19/16 o intercambian T y M.'),
    F('¿Cuántas letras «b» hay en: b d b p d b q b d p b?', ['5', '4', '6', '3'], 'b (1) d b (2) p d b (3) q b (4) d p b (5).'),
    F('¿Qué pareja NO es igual?', ['Valladolid — Valladolld', 'Riobamba — Riobamba', 'Latacunga — Latacunga', 'Esmeraldas — Esmeraldas'], 'En «Valladolld» la i se cambió por l.'),
    F('Observa: 4 ♦ 7 ♣ 2 ♥. Sin mirar de nuevo, ¿qué símbolo acompañaba al 7?', ['♣', '♦', '♥', '♠'], 'La secuencia era 4♦, 7♣, 2♥. Entrena leyendo una vez y tapando la línea.'),
    F('¿Cuál dirección está escrita igual que «Av. 10 de Agosto N24-87»?', ['Av. 10 de Agosto N24-87', 'Av. 10 de Agosto N24-78', 'Av. 10 de Agosto N42-87', 'Av. 1 de Agosto N24-87'], 'Las demás cambian o intercambian cifras.'),
  ], ['atencion y concentracion', 'atencion', 'concentracion mental', 'percepcion visual', 'discriminacion visual', 'busqueda de similares', 'memoria visual', 'rapidez y exactitud']),
];
