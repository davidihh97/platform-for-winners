// Servidor de platform.forwinnersec.com: API de estudiantes, pagos y cursos.
// Usa la misma base D1 que forwinnersec.com y admin.forwinnersec.com (tablas pf_*).
// El contenido (textos, banco, universidades, lecciones) se edita en el panel admin.
import { json, fail, HttpError, need, sha256, randomToken, hashPassword, checkPassword, readCookie, cookie, limited, ipOf, readBody, validCedula } from './lib.js';
import { currentOrder, publicOrder } from './payments.js';
import { getContent, allTopics } from './content.js';
import { makeQuestion, grade, publicQuestion } from './engine.js';

const COOKIE = 'fw_pf';
const SESSION_DAYS = 30;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await api(request, env, url);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.status, e.message);
      console.error(e);
      if (/no such table/i.test(String(e?.message))) return fail(500, 'Falta aplicar la migración de la base de datos (npm run db:migrate).');
      return fail(500, 'Error interno');
    }
  },

  // Cada hora: limpia sesiones y preguntas viejas, y vence accesos terminados.
  async scheduled(_event, env) {
    const now = Date.now();
    await env.DB.batch([
      env.DB.prepare('DELETE FROM pf_sessions WHERE expires_at < ?').bind(now),
      env.DB.prepare('DELETE FROM pf_pending_answers WHERE expires_at < ?').bind(now),
      env.DB.prepare("UPDATE pf_students SET status = 'pending' WHERE status = 'active' AND access_until < ?").bind(now),
    ]);
  },
};

// ---------------- sesión del estudiante ----------------
// Términos vigentes con el precio y los días de acceso reemplazados.
const legalOf = (g) => {
  const L = g.legal || {};
  const f = (t) => String(t || '').replace(/\{precio\}/g, '$' + Number(g.price).toFixed(2).replace('.', ',')).replace(/\{dias\}/g, String(g.accessDays));
  return { version: String(L.version || ''), title: L.title || 'Términos y condiciones', intro: f(L.intro), sections: (L.sections || []).map((x) => ({ h: f(x.h), p: f(x.p) })) };
};
const termsPending = (s, g) => !!g.legal?.version && s.terms_version !== String(g.legal.version);

const publicStudent = (s) => ({
  id: s.id,
  name: s.name,
  email: s.email,
  cedula: s.cedula,
  phone: s.phone,
  status: s.status,
  active: s.status === 'active' && (s.access_until || 0) > Date.now(),
  accessUntil: s.access_until,
});

async function currentStudent(env, request) {
  const token = readCookie(request, COOKIE);
  if (!token) return null;
  return env.DB.prepare(
    'SELECT st.* FROM pf_sessions se JOIN pf_students st ON st.id = se.student_id WHERE se.token_hash = ? AND se.expires_at > ?'
  ).bind(await sha256(token), Date.now()).first();
}

// Abre sesión y cierra cualquier otra del mismo estudiante (una cuenta = un equipo a la vez).
async function openSession(env, request, studentId) {
  const token = randomToken();
  const maxAge = SESSION_DAYS * 86400;
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM pf_sessions WHERE student_id = ? OR expires_at < ?').bind(studentId, now),
    env.DB.prepare('INSERT INTO pf_sessions (token_hash, student_id, created_at, expires_at, ip, agent) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(await sha256(token), studentId, now, now + maxAge * 1000, ipOf(request), (request.headers.get('User-Agent') || '').slice(0, 200)),
  ]);
  return cookie(COOKIE, token, maxAge);
}

async function meResponse(env, st, C, headers) {
  const me = { ...publicStudent(st), termsPending: termsPending(st, C.general) };
  const order = me.active ? null : await publicOrder(env, await currentOrder(env, st.id, C.general), C.general);
  return json({ student: me, order }, 200, headers);
}

// ---------------- API ----------------
async function api(request, env, url) {
  const p = url.pathname;
  const m = request.method;
  need(env.DB, 500, 'Falta la base de datos (binding DB en wrangler.jsonc)');
  // Las escrituras solo se aceptan como JSON (protección contra formularios de otros sitios).
  if (m === 'POST') need((request.headers.get('Content-Type') || '').includes('application/json'), 415, 'Formato no válido');
  const C = await getContent(env);

  if (p === '/api/config' && m === 'GET') {
    // Textos públicos (pantalla de ingreso). Los datos bancarios van solo con la orden del estudiante.
    const g = C.general;
    return json({ wa: g.wa, price: g.price, accessDays: g.accessDays, texts: g.texts, universities: C.unis.length, topics: C.unis.reduce((a, u) => a + allTopics(u).length, 0) });
  }
  if (p === '/api/legal' && m === 'GET') return json(legalOf(C.general));
  if (p === '/api/register' && m === 'POST') return register(request, env, C);
  if (p === '/api/login' && m === 'POST') return login(request, env, C);
  if (p === '/api/logout' && m === 'POST') {
    const t = readCookie(request, COOKIE);
    if (t) await env.DB.prepare('DELETE FROM pf_sessions WHERE token_hash = ?').bind(await sha256(t)).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(COOKIE, '', 0) });
  }

  const st = await currentStudent(env, request);
  if (p === '/api/me') return st ? meResponse(env, st, C) : json({ student: null });
  need(st, 401, 'Tu sesión terminó. Si ingresaste en otro equipo, la sesión anterior se cierra.');
  const me = publicStudent(st);

  // Aceptar la versión vigente de los términos (al registrarse o cuando se actualizan).
  if (p === '/api/terms/accept' && m === 'POST') {
    const b = await readBody(request);
    need(b.accept === true && String(b.version) === String(C.general.legal?.version || ''), 400, 'Debes aceptar la versión vigente de los términos');
    await env.DB.prepare('UPDATE pf_students SET terms_version = ?, terms_at = ? WHERE id = ?').bind(String(b.version), Date.now(), st.id).run();
    return meResponse(env, { ...st, terms_version: String(b.version) }, C);
  }
  need(!termsPending(st, C.general), 428, 'Acepta los términos y condiciones actualizados para continuar.');

  if (p === '/api/order/receipt' && m === 'POST') return receipt(request, env, st, C);
  if (p === '/api/password' && m === 'POST') {
    const b = await readBody(request);
    need(String(b.password || '').length >= 8, 400, 'Usa al menos 8 caracteres');
    need(await checkPassword(String(b.current || ''), st.pass_hash), 400, 'La contraseña actual no es correcta');
    await env.DB.prepare('UPDATE pf_students SET pass_hash = ? WHERE id = ?').bind(await hashPassword(b.password), st.id).run();
    return json({ ok: true });
  }

  // Desde aquí, solo con el acceso activo.
  need(me.active, 402, 'Tu acceso se activa cuando verifiquemos tu pago.');
  let r;
  if (p === '/api/universities' && m === 'GET') {
    const { results } = await env.DB.prepare('SELECT university, SUM(correct) AS c, SUM(total) AS t FROM pf_attempts WHERE student_id = ? GROUP BY university').bind(st.id).all();
    const prog = Object.fromEntries(results.map((x) => [x.university, x]));
    // Primero las universidades con más lecciones listas.
    return json(C.unis.map((u) => {
      const topics = allTopics(u);
      return {
        id: u.id, sigla: u.sigla, name: u.name, city: u.city, exam: u.exam, mode: u.mode, medicine: !!u.medicine,
        topics: topics.length, lessons: topics.filter((t) => C.lessonsFor(t).length).length,
        progress: prog[u.id] ? { correct: prog[u.id].c, total: prog[u.id].t } : null,
      };
    }).sort((a, b) => b.lessons - a.lessons));
  }
  if ((r = p.match(/^\/api\/universities\/([a-z0-9-]+)$/)) && m === 'GET') {
    const u = C.unisById[r[1]];
    need(u, 404, 'Universidad no encontrada');
    const prog = await topicProgress(env, st.id, u.id);
    return json({
      ...u,
      passScore: C.general.passScore ?? 70,
      subjects: (u.subjects || []).map((s) => ({
        ...s,
        units: (s.units || []).map((un) => ({ ...un, topics: (un.topics || []).map((t) => ({ id: t.id, name: t.name, ready: C.lessonsFor(t).length > 0, info: t.info || null, progress: prog[t.id] || null })) })),
      })),
    });
  }
  if ((r = p.match(/^\/api\/topic\/([a-z0-9-]+)\/([a-z0-9-]+)$/)) && m === 'GET') {
    const { u, t, lesson } = topicOf(C, r[1], r[2]);
    // Siguiente tema con contenido (en el orden del temario) para sugerirlo al terminar.
    const list = allTopics(u).filter((x) => C.lessonsFor(x).length);
    const next = list[list.findIndex((x) => x.id === t.id) + 1] || null;
    const prog = (await topicProgress(env, st.id, u.id))[t.id] || null;
    return json({
      evaluation: { questions: Math.max(3, Math.min(Number(C.general.evalQuestions) || 10, 30)), passScore: C.general.passScore ?? 70, ...(prog || {}) },
      next: next && { id: next.id, name: next.name },
      university: { id: u.id, sigla: u.sigla, name: u.name },
      topic: { id: t.id, name: t.name, subject: t.subject },
      lesson: lesson && { id: lesson.id, title: lesson.title, parts: lesson.parts || null, theory: lesson.theory || [], exercises: (lesson.exercises || []).length },
    });
  }
  if (p === '/api/practice' && m === 'POST') {
    const b = await readBody(request);
    need(!(await limited(env, `pf-q:${st.id}`, 400, 3600)), 429, 'Has generado muchas preguntas seguidas. Descansa unos minutos.');
    const seen = await seenCounts(env, st.id);
    if (b.mode === 'simulador') {
      const u = C.unisById[b.university];
      need(u, 404, 'Universidad no encontrada');
      const fac = (u.faculties || [])[Number(b.faculty)];
      const wanted = fac ? new Set((fac.subjects || []).map((x) => x.toLowerCase())) : null;
      // Un tema representativo por lección (para registrar en qué tema falló).
      const byLesson = new Map();
      for (const t of allTopics(u)) {
        if (wanted && !wanted.has(String(t.subject).toLowerCase())) continue;
        for (const l of C.lessonsFor(t)) if ((l.exercises || []).length && !byLesson.has(l.id)) byLesson.set(l.id, { lesson: l, topic: t.id });
      }
      need(byLesson.size, 404, 'El simulador de esta universidad estará disponible pronto.');
      const n = Math.min(Number(b.count) || 20, 60);
      const order = shuffle([...byLesson.values()]);
      const qs = Array.from({ length: n }, (_, i) => order[i % order.length]).map(({ lesson, topic }) => ({ ...pickQuestions(lesson, 1, seen, { input: false })[0], topic }));
      return json({ questions: await storeQuestions(env, st.id, qs.filter((q) => q.q)), minutes: Math.ceil(n * 1.3) });
    }
    const { t, lesson } = topicOf(C, b.university, b.topic);
    need(lesson && (lesson.exercises || []).length, 404, 'Los ejercicios de este tema estarán disponibles pronto.');
    const evalN = Math.max(3, Math.min(Number(C.general.evalQuestions) || 10, 30));
    const n = b.mode === 'evaluacion' ? evalN : Math.min(Number(b.count) || 5, 10);
    const qs = pickQuestions(lesson, n, seen).map((q) => ({ ...q, topic: t.id }));
    return json({ questions: await storeQuestions(env, st.id, qs), passScore: C.general.passScore ?? 70 });
  }
  // Práctica: comprueba una pregunta al instante. La primera respuesta queda fija (no se puede cambiar tras ver la solución).
  if (p === '/api/check-one' && m === 'POST') {
    const b = await readBody(request);
    const row = await env.DB.prepare('SELECT * FROM pf_pending_answers WHERE id = ? AND student_id = ?').bind(String(b.id), st.id).first();
    need(row, 410, 'Esta pregunta expiró. Pide preguntas nuevas.');
    const choice = row.checked ? JSON.parse(row.choice) : cleanChoice(b.choice);
    need(choice != null && choice !== '', 400, 'Responde antes de comprobar');
    const g = gradeRow(row, choice);
    if (!row.checked) await env.DB.prepare('UPDATE pf_pending_answers SET choice = ?, checked = 1 WHERE id = ?').bind(JSON.stringify(choice), row.id).run();
    return json({ id: row.id, correct: g.correct, answer: row.answer, explain: row.explain, steps: g.steps });
  }
  if (p === '/api/check' && m === 'POST') {
    const b = await readBody(request);
    const answers = Array.isArray(b.answers) ? b.answers.slice(0, 60) : [];
    need(answers.length, 400, 'Sin respuestas');
    const ids = answers.map((a) => String(a.id));
    const marks = ids.map(() => '?').join(',');
    const { results } = await env.DB.prepare(`SELECT * FROM pf_pending_answers WHERE student_id = ? AND id IN (${marks})`).bind(st.id, ...ids).all();
    const byId = Object.fromEntries(results.map((x) => [x.id, x]));
    const out = answers.map((a) => {
      const row = byId[String(a.id)];
      if (!row) return { id: a.id, expired: true };
      // En la práctica, la respuesta ya comprobada pregunta por pregunta es la que cuenta.
      const g = row.checked ? { ...gradeRow(row, JSON.parse(row.choice)) } : gradeRow(row, cleanChoice(a.choice));
      return { id: a.id, correct: g.correct, answer: row.answer, explain: row.explain, steps: g.steps, row, choice: g.shown, kind: g.kind };
    });
    const graded = out.filter((x) => !x.expired);
    const mode = ['simulador', 'evaluacion'].includes(b.mode) ? b.mode : 'ejercicio';
    const passScore = Number(C.general.passScore ?? 70);
    let summary = null;
    if (graded.length) {
      const uni = C.unisById[b.university] ? b.university : 'general';
      const ok = graded.filter((x) => x.correct).length;
      await env.DB.prepare(`DELETE FROM pf_pending_answers WHERE student_id = ? AND id IN (${marks})`).bind(st.id, ...ids).run();
      const att = await env.DB.prepare('INSERT INTO pf_attempts (student_id, university, topic, kind, correct, total, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id')
        .bind(st.id, uni, String(b.topic || 'simulador').slice(0, 60), mode, ok, graded.length, Date.now()).first();
      await env.DB.batch(graded.map((x) => env.DB.prepare('INSERT INTO pf_attempt_items (attempt_id, student_id, ex_key, topic, q, options, choice, answer, correct, explain, kind, steps) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(att.id, st.id, x.row.ex_key, x.row.topic, x.row.q || '', x.row.options, x.choice, x.row.answer, x.correct ? 1 : 0, x.row.explain || '', x.kind, x.steps ? JSON.stringify(x.steps) : null)));
      const score = Math.round((ok / graded.length) * 100);
      summary = { attempt: att.id, correct: ok, total: graded.length, score, passScore, passed: score >= passScore };
    }
    return json({ results: out.map(({ row, ...x }) => x), summary });
  }
  // Intentos anteriores (solo la nota) y el detalle de uno para revisar los errores.
  if (p === '/api/attempts' && m === 'GET') {
    const uni = url.searchParams.get('university') || '';
    const topic = url.searchParams.get('topic') || '';
    const { results } = await env.DB.prepare(
      'SELECT id, topic, kind, correct, total, created_at FROM pf_attempts WHERE student_id = ? AND university = ? AND (? = \'\' OR topic = ?) ORDER BY id DESC LIMIT 50'
    ).bind(st.id, uni, topic, topic).all();
    return json(results);
  }
  if ((r = p.match(/^\/api\/attempts\/(\d+)$/)) && m === 'GET') {
    const att = await env.DB.prepare('SELECT * FROM pf_attempts WHERE id = ? AND student_id = ?').bind(Number(r[1]), st.id).first();
    need(att, 404, 'Intento no encontrado');
    const { results } = await env.DB.prepare('SELECT topic, q, options, choice, answer, correct, explain, kind, steps FROM pf_attempt_items WHERE attempt_id = ? ORDER BY id').bind(att.id).all();
    const u = C.unisById[att.university];
    const names = Object.fromEntries((u ? allTopics(u) : []).map((t) => [t.id, t.name]));
    return json({ ...att, items: results.map((x) => ({ ...x, options: safeJson(x.options), steps: safeJson(x.steps), topicName: names[x.topic] || null })) });
  }
  return fail(404, 'No encontrado');
}

function topicOf(C, uniId, topicId) {
  const u = C.unisById[uniId];
  need(u, 404, 'Universidad no encontrada');
  const t = allTopics(u).find((x) => x.id === topicId);
  need(t, 404, 'Tema no encontrado');
  return { u, t, lesson: C.lessonFor(t) };
}

const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Progreso por tema: aciertos totales y mejor nota de evaluación.
async function topicProgress(env, studentId, uni) {
  const { results } = await env.DB.prepare(
    `SELECT topic, SUM(correct) AS c, SUM(total) AS t,
       MAX(CASE WHEN kind = 'evaluacion' THEN correct * 100 / total END) AS best,
       SUM(kind = 'evaluacion') AS evals
     FROM pf_attempts WHERE student_id = ? AND university = ? GROUP BY topic`
  ).bind(studentId, uni).all();
  return Object.fromEntries(results.map((x) => [x.topic, { correct: x.c, total: x.t, best: x.best, evals: x.evals }]));
}

const safeJson = (t) => {
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
};

// Cuántas veces vio el estudiante cada ejercicio (para no repetirle los mismos).
async function seenCounts(env, studentId) {
  const { results } = await env.DB.prepare('SELECT ex_key, COUNT(*) AS n FROM pf_attempt_items WHERE student_id = ? AND ex_key IS NOT NULL GROUP BY ex_key').bind(studentId).all();
  return Object.fromEntries(results.map((x) => [x.ex_key, x.n]));
}

// Elige n preguntas de la lección: primero los ejercicios que el estudiante vio menos veces
// (las plantillas cambian sus datos en cada intento). Un ejercicio con error se salta.
// opts.input = false: solo opción múltiple (simulador tipo examen).
function pickQuestions(lesson, n, seen = {}, opts = {}) {
  const list = (lesson.exercises || []).map((ex, i) => ({ ex, key: lesson.keys ? lesson.keys[i] : `${lesson.id}#${i}`, r: Math.random() }));
  const out = [];
  for (let round = 0; out.length < n && round < 6; round++) {
    const order = list.map((x) => ({ ...x, s: (seen[x.key] || 0) + round * 1000 })).sort((a, b) => a.s - b.s || a.r - b.r);
    for (const x of order) {
      if (out.length >= n) break;
      // En un mismo intento, una pregunta fija no se repite; una plantilla sí (con otros datos).
      if (round > 0 && x.ex.type !== 'plantilla') continue;
      try {
        const q = makeQuestion(x.ex, opts);
        if (opts.input === false && q.kind !== 'opcion') continue;
        if (out.some((y) => y.q === q.q)) continue;
        out.push({ ...q, exKey: x.key });
        seen[x.key] = (seen[x.key] || 0) + 1;
      } catch (e) {
        console.error('ejercicio con error', x.key, e.message);
      }
    }
  }
  return out;
}

// Guarda las respuestas en el servidor; el navegador solo recibe enunciado y opciones.
async function storeQuestions(env, studentId, qs) {
  const exp = Date.now() + 6 * 3600_000;
  const rows = qs.map((q) => ({ id: randomToken().slice(0, 16), ...q }));
  const meta = (q) => JSON.stringify({ kind: q.kind || 'opcion', num: q.num, tol: q.tol, accept: q.accept, left: q.left, steps: q.steps });
  if (rows.length) await env.DB.batch(rows.map((q) => env.DB.prepare('INSERT INTO pf_pending_answers (id, student_id, answer, explain, expires_at, q, options, ex_key, topic, meta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(q.id, studentId, q.answer, q.explain || '', exp, q.q, JSON.stringify(q.options || q.items || q.right || []), q.exKey || null, q.topic || null, meta(q))));
  return rows.map((q) => ({ id: q.id, ...publicQuestion(q) }));
}

// Respuesta enviada por el navegador: texto o lista corta de textos.
function cleanChoice(c) {
  if (c == null) return null;
  if (Array.isArray(c)) return c.slice(0, 12).map((x) => (x == null ? null : String(x).slice(0, 200)));
  return String(c).slice(0, 200);
}

// Corrige una fila guardada con la respuesta del estudiante.
function gradeRow(row, choice) {
  let m = {};
  try {
    m = JSON.parse(row.meta || '{}') || {};
  } catch {}
  const { correct, shown } = grade({ ...m, answer: row.answer }, choice);
  return { correct, shown, kind: m.kind || 'opcion', steps: m.steps || null };
}

// ---------------- registro e ingreso ----------------
async function register(request, env, C) {
  need(!(await limited(env, `pf-reg:${ipOf(request)}`, 8, 3600)), 429, 'Demasiados registros desde esta conexión. Intenta en una hora.');
  const b = await readBody(request);
  const name = String(b.name || '').trim().replace(/\s+/g, ' ');
  const email = String(b.email || '').trim().toLowerCase();
  const cedula = String(b.cedula || '').trim();
  const phone = String(b.phone || '').replace(/\D/g, '');
  const password = String(b.password || '');
  need(name.length >= 5 && name.includes(' '), 400, 'Escribe tu nombre y apellido');
  need(/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email), 400, 'Correo no válido');
  need(validCedula(cedula), 400, 'Cédula no válida');
  need(/^09\d{8}$/.test(phone), 400, 'Celular no válido (10 dígitos, empieza con 09)');
  need(password.length >= 8, 400, 'La contraseña debe tener al menos 8 caracteres');
  need(b.terms === true, 400, 'Debes aceptar los términos y condiciones');
  const exists = await env.DB.prepare('SELECT id FROM pf_students WHERE email = ?').bind(email).first();
  need(!exists, 409, 'Ya existe una cuenta con ese correo. Ingresa con tu contraseña.');
  const row = await env.DB.prepare(
    "INSERT INTO pf_students (name, email, cedula, phone, pass_hash, status, created_at, terms_version, terms_at) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?) RETURNING *"
  ).bind(name, email, cedula, phone, await hashPassword(password), Date.now(), String(C.general.legal?.version || ''), Date.now()).first();
  return meResponse(env, row, C, { 'Set-Cookie': await openSession(env, request, row.id) });
}

async function login(request, env, C) {
  need(!(await limited(env, `pf-login:${ipOf(request)}`, 10, 900)), 429, 'Demasiados intentos. Espera 15 minutos.');
  const b = await readBody(request);
  const email = String(b.email || '').trim().toLowerCase();
  const st = await env.DB.prepare('SELECT * FROM pf_students WHERE email = ?').bind(email).first();
  const ok = st && (await checkPassword(String(b.password || ''), st.pass_hash));
  need(ok, 401, 'Correo o contraseña incorrectos');
  need(st.status !== 'suspended', 403, 'Tu cuenta está suspendida. Escríbenos por WhatsApp.');
  return meResponse(env, st, C, { 'Set-Cookie': await openSession(env, request, st.id) });
}

// «Ya transferí»: número de comprobante y/o foto. La orden pasa a revisión y aparece en el panel admin.
async function receipt(request, env, st, C) {
  const b = await readBody(request);
  const ref = String(b.reference || '').replace(/[^\w-]/g, '').slice(0, 30);
  const img = String(b.image || '');
  need(ref.length >= 4 || img, 400, 'Escribe el número de comprobante o sube la foto');
  need(b.accept === true, 400, 'Debes aceptar que la compra es definitiva y no reembolsable');
  need(!img || (/^data:image\/(jpeg|png|webp);base64,/.test(img) && img.length < 1_500_000), 400, 'La foto debe ser JPG o PNG de menos de 1 MB');
  need(!(await limited(env, `pf-rc:${st.id}`, 10, 3600)), 429, 'Ya enviaste varios comprobantes. Espera a que lo revisemos.');
  const o = await currentOrder(env, st.id, C.general);
  await env.DB.prepare("UPDATE pf_orders SET status = 'review', receipt_ref = ?, receipt_img = COALESCE(?, receipt_img), receipt_at = ?, terms_version = ?, terms_at = ? WHERE id = ?")
    .bind(ref || null, img || null, Date.now(), String(C.general.legal?.version || ''), Date.now(), o.id).run();
  return json({ ok: true });
}
