// Revisión de pagos para el equipo de For Winners (platform.forwinnersec.com/revision).
// Se ingresa con el mismo usuario y contraseña del panel admin (tabla admin_users).
// Solo hace falta para los pagos que no se activaron solos (correo del banco no reconocido).
import { json, need, sha256, randomToken, checkPassword, readCookie, cookie, limited, ipOf, readBody } from './lib.js';

const COOKIE = 'fw_pf_admin';

async function currentAdmin(env, request) {
  const t = readCookie(request, COOKIE);
  if (!t) return null;
  return env.DB.prepare('SELECT * FROM pf_admin_sessions WHERE token_hash = ? AND expires_at > ?').bind(await sha256(t), Date.now()).first();
}

export async function admin(request, env, url, { markPaid }) {
  const p = url.pathname.replace('/api/admin', '');
  const m = request.method;

  if (p === '/login' && m === 'POST') {
    need(!(await limited(env, `pf-admin:${ipOf(request)}`, 10, 900)), 429, 'Demasiados intentos. Espera 15 minutos.');
    const b = await readBody(request);
    const u = await env.DB.prepare('SELECT * FROM admin_users WHERE username = ? AND active = 1').bind(String(b.username || '').trim().toLowerCase()).first();
    need(u && (await checkPassword(String(b.password || ''), u.pass_hash)), 401, 'Usuario o contraseña incorrectos');
    // Solo el dueño o quien tenga permiso de pagos en el panel.
    const perms = u.role === 'owner' ? ['pagos'] : JSON.parse(u.perms || '[]');
    need(perms.includes('pagos'), 403, 'Tu usuario no tiene permiso de Pagos en el panel');
    const token = randomToken();
    await env.DB.prepare('INSERT INTO pf_admin_sessions (token_hash, admin_id, username, expires_at) VALUES (?, ?, ?, ?)')
      .bind(await sha256(token), u.id, u.username, Date.now() + 12 * 3600_000).run();
    return json({ ok: true, username: u.username }, 200, { 'Set-Cookie': cookie(COOKIE, token, 12 * 3600) });
  }
  if (p === '/logout' && m === 'POST') {
    const t = readCookie(request, COOKIE);
    if (t) await env.DB.prepare('DELETE FROM pf_admin_sessions WHERE token_hash = ?').bind(await sha256(t)).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(COOKIE, '', 0) });
  }

  const a = await currentAdmin(env, request);
  if (p === '/me') return json({ admin: a ? { username: a.username } : null });
  need(a, 401, 'Inicia sesión');

  if (p === '/overview' && m === 'GET') {
    const [orders, emails, stats] = await Promise.all([
      env.DB.prepare(
        `SELECT o.id, o.code, o.amount_cents, o.status, o.created_at, o.expires_at, o.paid_at, o.paid_by, o.receipt_ref, o.receipt_at, o.note,
                o.receipt_img IS NOT NULL AS has_img, s.name, s.email, s.cedula, s.phone
         FROM pf_orders o JOIN pf_students s ON s.id = o.student_id
         WHERE o.status IN ('review','pending') OR o.paid_at > ?
         ORDER BY CASE o.status WHEN 'review' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END, o.id DESC LIMIT 200`
      ).bind(Date.now() - 14 * 86400_000).all(),
      env.DB.prepare("SELECT id, received_at, sender, subject, trusted, incoming, amount_cents, reference, code, order_id, result, excerpt FROM pf_bank_emails ORDER BY id DESC LIMIT 100").all(),
      env.DB.prepare("SELECT (SELECT COUNT(*) FROM pf_students WHERE status = 'active') AS active, (SELECT COUNT(*) FROM pf_students) AS students, (SELECT COUNT(*) FROM pf_orders WHERE status = 'paid' AND paid_by = 'banco') AS auto, (SELECT COUNT(*) FROM pf_orders WHERE status = 'paid' AND paid_by <> 'banco') AS manual").first(),
    ]);
    return json({ orders: orders.results, emails: emails.results, stats });
  }
  let r;
  if ((r = p.match(/^\/orders\/(\d+)\/receipt$/)) && m === 'GET') {
    const o = await env.DB.prepare('SELECT receipt_img FROM pf_orders WHERE id = ?').bind(r[1]).first();
    return json({ image: o?.receipt_img || null });
  }
  if ((r = p.match(/^\/orders\/(\d+)\/(approve|reject)$/)) && m === 'POST') {
    const o = await env.DB.prepare('SELECT * FROM pf_orders WHERE id = ?').bind(r[1]).first();
    need(o && o.status !== 'paid', 400, 'La orden ya está pagada o no existe');
    const b = await readBody(request);
    if (r[2] === 'approve') {
      const emailId = b.emailId ? Number(b.emailId) : null;
      if (emailId) await env.DB.prepare("UPDATE pf_bank_emails SET result = 'matched', order_id = ? WHERE id = ?").bind(o.id, emailId).run();
      await markPaid(env, o, `admin:${a.username}`, emailId);
    } else {
      await env.DB.prepare("UPDATE pf_orders SET status = 'rejected', note = ? WHERE id = ?").bind(String(b.note || 'Comprobante no válido').slice(0, 300), o.id).run();
    }
    return json({ ok: true });
  }
  return json({ error: 'No encontrado' }, 404);
}
