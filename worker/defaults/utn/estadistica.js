// UTN · Estadística (todas las facultades)
import { H, P, EX, TIP, LI, FORM, F, T, L } from '../dsl.js';

export default [
  L('est-variables', 'Variables estadísticas cualitativas y cuantitativas', 'Estadística', [
    P('Una variable es una característica que se observa o mide en cada elemento de un estudio.'),
    LI('Cualitativa (categórica): expresa una cualidad, no un número.', '· Nominal: sin orden (color de ojos, género, carrera, provincia).', '· Ordinal: con orden (nivel de satisfacción, nivel de educación, talla S-M-L, nota «buena/regular»).', 'Cuantitativa (numérica): se mide o cuenta.', '· Discreta: valores enteros que se cuentan (número de hermanos, de hijos, de materias).', '· Continua: cualquier valor en un intervalo, se mide (peso, estatura, temperatura, tiempo).'),
    EX('«Número de celulares en casa» → cuantitativa discreta. «Estatura» → cuantitativa continua. «Estado civil» → cualitativa nominal.'),
    TIP('Un número no siempre es una variable cuantitativa: el número de cédula o de teléfono es un código (cualitativa nominal).'),
  ], [
    F('La estatura de los estudiantes es una variable:', ['Cuantitativa continua', 'Cuantitativa discreta', 'Cualitativa nominal', 'Cualitativa ordinal'], 'Se mide y puede tomar cualquier valor en un intervalo.'),
    F('El número de hermanos de una persona es una variable:', ['Cuantitativa discreta', 'Cuantitativa continua', 'Cualitativa ordinal', 'Cualitativa nominal'], 'Se cuenta: solo toma valores enteros.'),
    F('El color de ojos es una variable:', ['Cualitativa nominal', 'Cualitativa ordinal', 'Cuantitativa discreta', 'Cuantitativa continua'], 'Es una cualidad sin orden.'),
    F('El nivel de satisfacción (bajo, medio, alto) es una variable:', ['Cualitativa ordinal', 'Cualitativa nominal', 'Cuantitativa continua', 'Cuantitativa discreta'], 'Es una cualidad con un orden natural.'),
    F('El tiempo que tarda un estudiante en resolver un examen es una variable:', ['Cuantitativa continua', 'Cuantitativa discreta', 'Cualitativa nominal', 'Cualitativa ordinal'], 'El tiempo se mide.'),
    F('El número de cédula de una persona es una variable:', ['Cualitativa nominal', 'Cuantitativa discreta', 'Cuantitativa continua', 'Cualitativa ordinal'], 'Es un código de identificación: no tiene sentido sumarlo ni promediarlo.'),
  ], ['variables estadisticas', 'tipos de variables']),

  L('est-poblacion-muestra', 'Población y muestra', 'Estadística', [
    LI('Población: todos los elementos que interesan en un estudio (ej. todos los aspirantes a la UTN).', 'Muestra: parte de la población que realmente se estudia; debe ser representativa.', 'Parámetro: medida de la población (media poblacional µ). Estadístico: medida de la muestra (media muestral x̄).', 'Censo: estudio de toda la población.'),
    H('Tipos de muestreo'),
    LI('Probabilístico (todos tienen la misma probabilidad de ser elegidos):', '· Aleatorio simple: sorteo.', '· Sistemático: cada k elementos (k = N/n).', '· Estratificado: se divide en grupos (estratos) y se elige de cada uno proporcionalmente.', '· Por conglomerados: se eligen grupos completos al azar.', 'No probabilístico: por conveniencia, por cuotas, bola de nieve.'),
    EX('Población de 1200 estudiantes, muestra de 60 → muestreo sistemático con k = 1200/60 = 20: se elige uno de cada 20.'),
    TIP('Si la pregunta dice «se dividió en grupos por facultad y se eligió de cada uno», es estratificado.'),
  ], [
    T('En una población de {N} personas se quiere una muestra sistemática de {n}. ¿Cada cuántos elementos se debe elegir uno?', { n: '20,25,40,50,60,80,100', N: '=n*pick(5,8,10,12,15,20)' }, 'N/n', { wrong: ['n', 'N/10', 'n/N*100'], explain: 'k = N/n = {N}/{n} = {=N/n}' }),
    T('Un colegio tiene {a} estudiantes en la mañana y {b} en la tarde. Para una muestra estratificada de {m}, ¿cuántos se eligen de la mañana?', { a: '200,300,400,600', b: '100,200,400', m: '=pick(20,30,40,60,100)' }, 'm*a/(a+b)', { decimals: 0, wrong: ['m/2', 'm*b/(a+b)', 'm*a/b'], where: '(m*a) % (a+b) == 0 && a != b', explain: '{m} × {a}/{=a+b} = {=m*a/(a+b)}' }),
    F('Se encuesta a 300 de los 5000 estudiantes de una universidad. Los 300 estudiantes son:', ['La muestra', 'La población', 'El parámetro', 'El censo'], 'La población son los 5000.'),
    F('La edad promedio de TODOS los habitantes de un país es un:', ['Parámetro', 'Estadístico', 'Dato muestral', 'Estrato'], 'Se refiere a la población completa.'),
    F('Se divide a los estudiantes por facultad y se elige al azar una cantidad proporcional de cada una. Es un muestreo:', ['Estratificado', 'Aleatorio simple', 'Por conveniencia', 'Sistemático'], 'Los estratos son las facultades.'),
    F('Entrevistar solo a los amigos porque están cerca es un muestreo:', ['Por conveniencia (no probabilístico)', 'Aleatorio simple', 'Estratificado', 'Sistemático'], 'No todos tienen la misma probabilidad de ser elegidos.'),
  ], ['poblacion y muestra', 'muestreo']),

  L('est-tablas-frecuencias', 'Tablas de distribución de frecuencias', 'Estadística', [
    LI('Frecuencia absoluta (fᵢ): cuántas veces aparece un valor. La suma de todas es n.', 'Frecuencia relativa (hᵢ = fᵢ/n): proporción; la suma es 1 (o 100 %).', 'Frecuencia absoluta acumulada (Fᵢ): suma de las fᵢ hasta ese valor. La última es n.', 'Frecuencia relativa acumulada (Hᵢ).'),
    EX('Notas: 7, 8, 8, 9, 9, 9, 10 → f(9) = 3; h(9) = 3/7 ≈ 0,43; F(9) = 1 + 2 + 3 = 6'),
    H('Datos agrupados en intervalos'),
    FORM('Rango R = máx − mín    N.º de intervalos (Sturges) k ≈ 1 + 3,322·log n    Amplitud A = R/k    Marca de clase = (límite inferior + superior)/2'),
    H('Gráficos'),
    LI('Barras: variables cualitativas o discretas.', 'Histograma: continuas agrupadas (barras juntas).', 'Polígono de frecuencias: une las marcas de clase.', 'Circular (pastel): proporciones; ángulo = hᵢ × 360°.', 'Ojiva: frecuencias acumuladas.'),
    TIP('En un gráfico circular, cada 10 % equivale a 36°.'),
  ], [
    T('En un grupo de {n} estudiantes, {f} tienen calificación de 9. ¿Cuál es la frecuencia relativa en porcentaje?', { n: '20,25,40,50', f: '=pick(2,4,5,10)*n/pick(10,20)' }, 'f*100/n', { unit: '%', wrong: ['f', 'n-f', 'f/n'], where: 'f >= 1 && f < n && f == round(f)', explain: 'h = {f}/{n} = {=f/n} → {=f*100/n} %' }),
    T('Las frecuencias absolutas de cuatro clases son {a}, {b}, {c} y {d}. ¿Cuál es la frecuencia acumulada de la tercera clase?', { a: '1..10', b: '1..10', c: '1..10', d: '1..10' }, 'a+b+c', { wrong: ['c', 'a+b+c+d', 'a+b'], explain: 'F₃ = {a} + {b} + {c} = {=a+b+c}' }),
    T('En un gráfico circular, una categoría representa el {p} % del total. ¿Cuántos grados le corresponden?', { p: '5,10,15,20,25,30,40,50,75' }, 'p*3.6', { unit: '°', wrong: ['p', 'p*3', 'p*36'], explain: '{p} % × 360° = {=p*3.6}°' }),
    T('¿Cuál es la marca de clase del intervalo [{a}, {b})?', { a: '10,20,30,40,50,60', w: '4,6,10', b: '=a+w' }, '(a+b)/2', { wrong: ['b-a', 'a+b', 'b'], explain: '({a} + {b})/2 = {=(a+b)/2}' }),
    T('Los datos van de {mn} a {mx} y se agrupan en {k} intervalos. ¿Cuál es la amplitud de cada intervalo?', { k: '4,5,6,8', A: '2..9', mn: '10..40', mx: '=mn+k*A' }, 'A', { wrong: ['mx-mn', '(mx-mn)/2', 'A+1'], explain: 'R = {mx} − {mn} = {=mx-mn}; A = {=mx-mn}/{k} = {A}' }),
    F('La suma de todas las frecuencias relativas de una tabla es igual a:', ['1', 'n', '100', '0'], 'Expresado en porcentaje: 100 %.'),
    F('Para representar datos continuos agrupados en intervalos se usa un:', ['Histograma', 'Gráfico de barras separadas', 'Pictograma', 'Diagrama de Venn'], 'Sus barras van juntas porque los intervalos son continuos.'),
  ], ['tablas de frecuencias', 'distribucion de frecuencias', 'frecuencias', 'graficos estadisticos']),

  L('est-tendencia-dispersion', 'Medidas de tendencia central y dispersión', 'Estadística', [
    H('Tendencia central'),
    LI('Media (promedio): x̄ = Σx/n.', 'Mediana: el valor del centro con los datos ordenados (si n es par, promedio de los dos centrales).', 'Moda: el valor que más se repite (puede haber varias o ninguna).'),
    EX('3, 5, 5, 7, 10 → media = 30/5 = 6; mediana = 5; moda = 5'),
    P('Media ponderada: Σ(x·w)/Σw (cuando cada dato tiene un peso, como las notas con distintos porcentajes).'),
    H('Dispersión'),
    LI('Rango = máximo − mínimo.', 'Varianza: s² = Σ(x − x̄)²/n (población) o /(n − 1) (muestra).', 'Desviación estándar: s = √varianza (en las mismas unidades que los datos).', 'Coeficiente de variación: CV = s/x̄ × 100 %.'),
    EX('2, 4, 6 → x̄ = 4; desviaciones² = 4, 0, 4 → varianza poblacional = 8/3 ≈ 2,67; s ≈ 1,63'),
    TIP('Si a todos los datos se les suma una constante, la media aumenta en esa constante pero la desviación estándar no cambia.'),
  ], [
    T('Calcula la media de: {a}, {b}, {c}, {d}, {e}', { a: '1..20', b: '1..20', c: '1..20', d: '1..20', e: '=pick(5,10,15)*5-a-b-c-d' }, '(a+b+c+d+e)/5', { wrong: ['(a+b+c+d+e)/4', '(a+e)/2', 'c'], where: 'e >= 0 && e <= 30', explain: '({a} + {b} + {c} + {d} + {e})/5 = {=a+b+c+d+e}/5 = {=(a+b+c+d+e)/5}' }),
    T('Calcula la mediana de: {a}, {b}, {c}, {d}, {e}', { a: '1..5', b: '=a+rand(0,3)', c: '=b+rand(1,4)', d: '=c+rand(0,4)', e: '=d+rand(1,5)' }, 'c', { wrong: ['(a+b+c+d+e)/5', 'b', 'd'], explain: 'Los datos ya están ordenados; el central es el tercero: {c}' }),
    T('Un estudiante sacó {a} y {b} en dos pruebas y necesita un promedio de {m} con tres pruebas. ¿Cuánto debe sacar en la tercera?', { a: '6..10', b: '6..10', m: '7,8' }, '3*m-a-b', { wrong: ['m', '(a+b)/2', '2*m-a-b'], where: '3*m-a-b >= 4 && 3*m-a-b <= 10', explain: 'Suma necesaria: 3 × {m} = {=3*m}; le falta {=3*m} − {a} − {b} = {=3*m-a-b}' }),
    T('¿Cuál es el rango de los datos {a}, {b}, {c}, {d}?', { a: '1..30', b: '1..30', c: '1..30', d: '1..30' }, 'max(a,b,c,d)-min(a,b,c,d)', { wrong: ['max(a,b,c,d)', '(a+b+c+d)/4', 'max(a,b,c,d)+min(a,b,c,d)'], explain: 'Máximo − mínimo = {=max(a,b,c,d)} − {=min(a,b,c,d)} = {=max(a,b,c,d)-min(a,b,c,d)}' }),
    T('La varianza de un conjunto de datos es {v}. ¿Cuál es la desviación estándar?', { v: '4,9,16,25,36,49,64,81,100' }, 'sqrt(v)', { wrong: ['v/2', 'v^2', 'v'], explain: 's = √{v} = {=sqrt(v)}' }),
    T('Nota final: tareas {t} (peso 30 %), prueba {p} (30 %) y examen {e} (40 %). ¿Cuál es el promedio ponderado?', { t: '6..10', p: '5..10', e: '5..10' }, '0.3*t+0.3*p+0.4*e', { decimals: 1, wrong: ['(t+p+e)/3', '0.4*t+0.3*p+0.3*e', 't+p+e'], explain: '0,3·{t} + 0,3·{p} + 0,4·{e} = {=0.3*t+0.3*p+0.4*e|1}' }),
    F('En el conjunto 4, 7, 7, 8, 9, 7, 2, la moda es:', ['7', '8', '6,3', '4'], 'El 7 aparece tres veces.'),
  ], ['tendencia central', 'dispersion', 'media aritmetica', 'media, mediana', 'mediana', 'desviacion estandar']),

  L('est-probabilidad', 'Introducción a la probabilidad', 'Estadística', [
    LI('Experimento aleatorio: no se sabe el resultado antes (lanzar un dado).', 'Espacio muestral (S): todos los resultados posibles. Dado: {1, 2, 3, 4, 5, 6}.', 'Evento: subconjunto del espacio muestral.'),
    FORM('Regla de Laplace: P(A) = casos favorables / casos posibles    0 ≤ P(A) ≤ 1    P(no A) = 1 − P(A)'),
    LI('Eventos mutuamente excluyentes: P(A o B) = P(A) + P(B).', 'En general: P(A ∪ B) = P(A) + P(B) − P(A ∩ B).', 'Eventos independientes: P(A y B) = P(A)·P(B).'),
    EX('Probabilidad de sacar un número par con un dado: 3/6 = 1/2'),
    EX('Lanzar dos monedas: S = {CC, CS, SC, SS}; P(dos caras) = 1/4'),
    H('Conteo'),
    FORM('Permutaciones: n!    Variaciones: n!/(n − r)!    Combinaciones: C(n, r) = n!/(r!(n − r)!)'),
    P('En las combinaciones el orden no importa (elegir un comité); en las variaciones sí (podio de 1.º, 2.º y 3.º).'),
    TIP('Con dos dados hay 36 resultados posibles; la suma más probable es 7 (6 de 36).'),
  ], [
    T('Una urna tiene {r} bolas rojas y {a} azules. ¿Cuál es la probabilidad de sacar una roja? (en %)', { r: '1..10', a: '1..10' }, 'r*100/(r+a)', { unit: '%', decimals: 1, wrong: ['a*100/(r+a)', 'r*100/a', '50'], where: 'r != a', explain: 'P = {r}/{=r+a} = {=r*100/(r+a)|1} %' }),
    T('La probabilidad de que llueva mañana es {p} %. ¿Cuál es la probabilidad de que NO llueva?', { p: '10,15,20,25,30,35,40,45,60,65,70,85' }, '100-p', { unit: '%', wrong: ['p', 'p/2', '100+p'], explain: 'P(no A) = 100 % − {p} % = {=100-p} %' }),
    T('Se lanzan {n} monedas. ¿Cuál es la probabilidad (en %) de que todas salgan cara?', { n: '1..5' }, '100/2^n', { unit: '%', decimals: 2, wrong: ['100/(2*n)', '50', '100/n'], explain: '(1/2)^{n} = 1/{=2^n} = {=100/2^n} %' }),
    T('¿De cuántas maneras se puede elegir un comité de {r} personas entre {n}?', { n: '5..10', r: '2..3' }, 'comb(n,r)', { wrong: ['fact(n)/fact(n-r)', 'n*r', 'fact(r)'], explain: 'C({n}, {r}) = {n}!/({r}!·{=n-r}!) = {=comb(n,r)}' }),
    T('¿De cuántas formas pueden quedar el 1.º, 2.º y 3.er lugar entre {n} competidores?', { n: '4..10' }, 'n*(n-1)*(n-2)', { wrong: ['comb(n,3)', 'n*3', 'fact(n)'], explain: 'El orden importa: {n} × {=n-1} × {=n-2} = {=n*(n-1)*(n-2)}' }),
    F('Al lanzar un dado, ¿cuál es la probabilidad de obtener un número mayor que 4?', ['1/3', '1/2', '2/3', '1/6'], 'Favorables: 5 y 6 → 2/6 = 1/3'),
    F('Al lanzar dos dados, ¿cuál es la probabilidad de que la suma sea 7?', ['1/6', '1/12', '7/36', '1/36'], 'Casos: (1,6) (2,5) (3,4) (4,3) (5,2) (6,1) → 6/36 = 1/6'),
  ], ['probabilidad', 'tecnicas de conteo']),
];
