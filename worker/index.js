// Servidor de platform.forwinnersec.com: API de estudiantes, pagos y correo del banco.
// Usa la misma base D1 que forwinnersec.com (tablas pf_*).
import catalog from './data/catalog.json';
import { json, fail, HttpError, need, sha256, randomToken, hashPassword, checkPassword, readCookie, cookie, limited, ipOf, readBody, validCedula } from './lib.js';
import { currentOrder, publicOrder, markPaid, handleEmail } from './payments.js';
import { lessonFor, lessonById } from './lessons.js';
import { admin } from './admin.js';

const COOKIE = 'fw_pf';
const SESSION_DAYS = 30;
const UNIS = catalog.universities;
const uniById = Object.fromEntries(UNIS.map((u) => [u.id, u]));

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

  // Correo de notificación del banco → activación automática.
  async email(message, env) {
    const r = await handleEmail(message, env);
    console.log('correo del banco:', JSON.stringify(r));
  },

  // Cada hora: vence órdenes y limpia sesiones y preguntas viejas.
  async scheduled(_event, env) {
    const now = Date.now();
    await env.DB.batch([
      env.DB.prepare("UPDATE pf_orders SET status = 'expired' WHERE status = 'pending' AND expires_at < ?").bind(now),
      env.DB.prepare('DELETE FROM pf_sessions WHERE expires_at < ?').bind(now),
      env.DB.prepare('DELETE FROM pf_admin_sessions WHERE expires_at < ?').bind(now),
      env.DB.prepare('DELETE FROM pf_pending_answers WHERE expires_at < ?').bind(now),
      env.DB.prepare("UPDATE pf_students SET status = 'pending' WHERE status = 'active' AND access_until < ?").bind(now),
    ]);
  },
};

// ---------------- sesión del estudiante ----------------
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

// ---------------- API ----------------
async function api(request, env, url) {
  const p = url.pathname;
  const m = request.method;
  need(env.DB, 500, 'Falta la base de datos (binding DB en wrangler.jsonc)');
  // Las escrituras solo se aceptan como JSON (protección contra formularios de otros sitios).
  if (m === 'POST') need((request.headers.get('Content-Type') || '').includes('application/json'), 415, 'Formato no válido');

  if (p.startsWith('/api/admin/')) return admin(request, env, url, { markPaid });
  if (p === '/api/register' && m === 'POST') return register(request, env);
  if (p === '/api/login' && m === 'POST') return login(request, env);
  if (p === '/api/logout' && m === 'POST') {
    const t = readCookie(request, COOKIE);
    if (t) await env.DB.prepare('DELETE FROM pf_sessions WHERE token_hash = ?').bind(await sha256(t)).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(COOKIE, '', 0) });
  }
  if (p === '/api/config' && m === 'GET') return json({ wa: env.WA_NUMBER, site: env.SITE_URL, price: Number(env.COURSE_PRICE || 60), accessDays: Number(env.ACCESS_DAYS || 365) });

  const st = await currentStudent(env, request);
  if (p === '/api/me') {
    if (!st) return json({ student: null });
    const me = publicStudent(st);
    return json({ student: me, order: me.active ? null : publicOrder(await currentOrder(env, st.id), env) });
  }
  need(st, 401, 'Tu sesión terminó. Si ingresaste en otro equipo, la sesión anterior se cierra.');
  const me = publicStudent(st);

  if (p === '/api/order/receipt' && m === 'POST') return receipt(request, env, st);
  if (p === '/api/password' && m === 'POST') {
    const b = await readBody(request);
    need(String(b.password || '').length >= 8, 400, 'Usa al menos 8 caracteres');
    need(await checkPassword(String(b.current || ''), st.pass_hash), 400, 'La contraseña actual no es correcta');
    await env.DB.prepare('UPDATE pf_students SET pass_hash = ? WHERE id = ?').bind(await hashPassword(b.password), st.id).run();
    return json({ ok: true });
  }

  // Desde aquí, solo con el pago acreditado.
  need(me.active, 402, 'Tu acceso se activa cuando se acredite el pago.');
  let r;
  if (p === '/api/universities' && m === 'GET') {
    const { results } = await env.DB.prepare('SELECT university, SUM(correct) AS c, SUM(total) AS t FROM pf_attempts WHERE student_id = ? GROUP BY university').bind(st.id).all();
    const prog = Object.fromEntries(results.map((x) => [x.university, x]));
    return json(UNIS.map((u) => ({
      id: u.id, sigla: u.sigla, name: u.name, city: u.city, exam: u.exam, mode: u.mode, medicine: u.medicine,
      topics: u.topics, subjects: u.subjects.map((s) => s.name), lessons: countLessons(u),
      progress: prog[u.id] ? { correct: prog[u.id].c, total: prog[u.id].t } : null,
    })));
  }
  if ((r = p.match(/^\/api\/universities\/([a-z0-9-]+)$/)) && m === 'GET') {
    const u = uniById[r[1]];
    need(u, 404, 'Universidad no encontrada');
    const { results } = await env.DB.prepare('SELECT topic, SUM(correct) AS c, SUM(total) AS t, MAX(created_at) AS last FROM pf_attempts WHERE student_id = ? AND university = ? GROUP BY topic').bind(st.id, u.id).all();
    const prog = Object.fromEntries(results.map((x) => [x.topic, { correct: x.c, total: x.t, last: x.last }]));
    return json({
      ...u,
      subjects: u.subjects.map((s) => ({
        ...s,
        units: s.units.map((un) => ({ ...un, topics: un.topics.map((t) => ({ ...t, lesson: lessonFor(t.name)?.id || null, progress: prog[t.id] || null })) })),
      })),
    });
  }
  if ((r = p.match(/^\/api\/topic\/([a-z0-9-]+)\/([a-z0-9-]+)$/)) && m === 'GET') {
    const { u, t, lesson } = topicOf(r[1], r[2]);
    return json({ university: { id: u.id, sigla: u.sigla, name: u.name }, topic: t, lesson: lesson && { id: lesson.id, title: lesson.title, theory: lesson.theory } });
  }
  if (p === '/api/practice' && m === 'POST') {
    const b = await readBody(request);
    need(!(await limited(env, `pf-q:${st.id}`, 400, 3600)), 429, 'Has generado muchas preguntas seguidas. Descansa unos minutos.');
    if (b.mode === 'simulador') {
      const u = uniById[b.university];
      need(u, 404, 'Universidad no encontrada');
      const ids = [...new Set(allTopics(u).map((t) => lessonFor(t.name)?.id).filter(Boolean))];
      need(ids.length, 404, 'El simulador de esta universidad estará disponible pronto.');
      const n = Math.min(Number(b.count) || 20, 40);
      const qs = Array.from({ length: n }, (_, i) => lessonById(ids[i % ids.length]).gen());
      return json({ questions: await storeQuestions(env, st.id, qs), minutes: Math.ceil(n * 1.2) });
    }
    const { lesson } = topicOf(b.university, b.topic);
    need(lesson, 404, 'Los ejercicios de este tema estarán disponibles pronto.');
    const n = Math.min(Number(b.count) || 5, 10);
    return json({ questions: await storeQuestions(env, st.id, Array.from({ length: n }, () => lesson.gen())) });
  }
  if (p === '/api/check' && m === 'POST') {
    const b = await readBody(request);
    const answers = Array.isArray(b.answers) ? b.answers.slice(0, 50) : [];
    need(answers.length, 400, 'Sin respuestas');
    const ids = answers.map((a) => String(a.id));
    const { results } = await env.DB.prepare(`SELECT * FROM pf_pending_answers WHERE student_id = ? AND id IN (${ids.map(() => '?').join(',')})`).bind(st.id, ...ids).all();
    const byId = Object.fromEntries(results.map((x) => [x.id, x]));
    const out = answers.map((a) => {
      const row = byId[String(a.id)];
      if (!row) return { id: a.id, expired: true };
      return { id: a.id, correct: String(a.choice) === row.answer, answer: row.answer, explain: row.explain };
    });
    const graded = out.filter((x) => !x.expired);
    if (graded.length) {
      const uni = uniById[b.university] ? b.university : 'general';
      await env.DB.batch([
        env.DB.prepare(`DELETE FROM pf_pending_answers WHERE student_id = ? AND id IN (${ids.map(() => '?').join(',')})`).bind(st.id, ...ids),
        env.DB.prepare('INSERT INTO pf_attempts (student_id, university, topic, kind, correct, total, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(st.id, uni, String(b.topic || 'simulador').slice(0, 60), b.mode === 'simulador' ? 'simulador' : 'ejercicio', graded.filter((x) => x.correct).length, graded.length, Date.now()),
      ]);
    }
    return json({ results: out });
  }
  return fail(404, 'No encontrado');
}

const allTopics = (u) => u.subjects.flatMap((s) => s.units.flatMap((x) => x.topics));
const countLessons = (u) => allTopics(u).filter((t) => lessonFor(t.name)).length;
function topicOf(uniId, topicId) {
  const u = uniById[uniId];
  need(u, 404, 'Universidad no encontrada');
  const t = allTopics(u).find((x) => x.id === topicId);
  need(t, 404, 'Tema no encontrado');
  return { u, t, lesson: lessonFor(t.name) };
}

// Guarda las respuestas en el servidor; el navegador solo recibe enunciado y opciones.
async function storeQuestions(env, studentId, qs) {
  const exp = Date.now() + 6 * 3600_000;
  const rows = qs.map((q) => ({ id: randomToken().slice(0, 16), ...q }));
  await env.DB.batch(rows.map((q) => env.DB.prepare('INSERT INTO pf_pending_answers (id, student_id, answer, explain, expires_at) VALUES (?, ?, ?, ?, ?)').bind(q.id, studentId, q.answer, q.explain || '', exp)));
  return rows.map(({ id, q, options }) => ({ id, q, options }));
}

// ---------------- registro e ingreso ----------------
async function register(request, env) {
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
  need(b.terms === true, 400, 'Debes aceptar los términos de uso');
  const exists = await env.DB.prepare('SELECT id FROM pf_students WHERE email = ?').bind(email).first();
  need(!exists, 409, 'Ya existe una cuenta con ese correo. Ingresa con tu contraseña.');
  const row = await env.DB.prepare(
    "INSERT INTO pf_students (name, email, cedula, phone, pass_hash, status, created_at) VALUES (?, ?, ?, ?, ?, 'pending', ?) RETURNING *"
  ).bind(name, email, cedula, phone, await hashPassword(password), Date.now()).first();
  const order = await currentOrder(env, row.id);
  return json({ student: publicStudent(row), order: publicOrder(order, env) }, 200, { 'Set-Cookie': await openSession(env, request, row.id) });
}

async function login(request, env) {
  need(!(await limited(env, `pf-login:${ipOf(request)}`, 10, 900)), 429, 'Demasiados intentos. Espera 15 minutos.');
  const b = await readBody(request);
  const email = String(b.email || '').trim().toLowerCase();
  const st = await env.DB.prepare('SELECT * FROM pf_students WHERE email = ?').bind(email).first();
  const ok = st && (await checkPassword(String(b.password || ''), st.pass_hash));
  need(ok, 401, 'Correo o contraseña incorrectos');
  need(st.status !== 'suspended', 403, 'Tu cuenta está suspendida. Escríbenos por WhatsApp.');
  const me = publicStudent(st);
  return json({ student: me, order: me.active ? null : publicOrder(await currentOrder(env, st.id), env) }, 200, { 'Set-Cookie': await openSession(env, request, st.id) });
}

// "Ya transferí": número de comprobante + foto. Queda para revisión si el correo del banco no llegó.
async function receipt(request, env, st) {
  const b = await readBody(request);
  const ref = String(b.reference || '').replace(/\D/g, '').slice(0, 20);
  const img = String(b.image || '');
  need(ref.length >= 4 || img, 400, 'Escribe el número de comprobante o sube la foto');
  need(!img || (/^data:image\/(jpeg|png|webp);base64,/.test(img) && img.length < 1_500_000), 400, 'La foto debe ser JPG o PNG de menos de 1 MB');
  const o = await currentOrder(env, st.id);
  need(o && o.status !== 'paid', 400, 'No hay un pago pendiente');
  await env.DB.prepare("UPDATE pf_orders SET status = 'review', receipt_ref = ?, receipt_img = ?, receipt_at = ? WHERE id = ?")
    .bind(ref || null, img || null, Date.now(), o.id).run();
  // Si el correo del banco con ese comprobante ya llegó pero no se pudo emparejar, se empareja ahora.
  if (ref) {
    const mail = await env.DB.prepare("SELECT * FROM pf_bank_emails WHERE reference = ? AND result = 'unmatched' AND trusted = 1 AND incoming = 1 ORDER BY id DESC LIMIT 1").bind(ref).first();
    if (mail && mail.amount_cents >= o.amount_cents - 100 && mail.amount_cents >= Math.round(Number(env.COURSE_PRICE || 60) * 100)) {
      await env.DB.prepare("UPDATE pf_bank_emails SET result = 'matched', order_id = ? WHERE id = ?").bind(o.id, mail.id).run();
      await markPaid(env, o, 'banco', mail.id);
      return json({ ok: true, paid: true });
    }
  }
  return json({ ok: true, paid: false });
}

