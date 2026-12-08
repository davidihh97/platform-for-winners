// Pagos por transferencia bancaria con activación automática.
//
// Cómo funciona:
// 1. Al registrarse, el estudiante recibe una ORDEN con un monto único (precio + centavos al azar,
//    ej. $60,37) y un código (ej. FW7K3QX) para escribir en el concepto de la transferencia.
// 2. El banco de For Winners envía un correo por cada transferencia recibida. Ese correo llega a
//    pagos@forwinnersec.com, que Cloudflare Email Routing entrega a este Worker (handler `email`).
// 3. El Worker comprueba que el correo sea auténtico (remitente del banco + firma DKIM válida),
//    lee el monto, el código y el número de comprobante, y busca la orden:
//      a) por el código del concepto, o
//      b) por el monto exacto (solo si una única orden pendiente tiene ese monto).
// 4. Si coincide, la cuenta del estudiante se activa al instante. Si no, el correo queda guardado
//    para revisión manual (pantalla /revision) junto con el comprobante que subió el estudiante.
import PostalMime from 'postal-mime';

const CODE_CHARS = 'ACDEFGHJKMNPQRTUVWXY34679'; // sin 0/O, 1/I/L, 2/Z, 5/S, 8/B para no confundir
const HOUR = 3600_000;

export const priceCents = (env) => Math.round(Number(env.COURSE_PRICE || 60) * 100);
const orderHours = (env) => Number(env.ORDER_HOURS || 72);
const accessDays = (env) => Number(env.ACCESS_DAYS || 365);

function newCode() {
  const r = crypto.getRandomValues(new Uint8Array(5));
  return 'FW' + Array.from(r, (x) => CODE_CHARS[x % CODE_CHARS.length]).join('');
}

// Crea (o devuelve) la orden vigente del estudiante.
export async function currentOrder(env, studentId, { create = true } = {}) {
  const now = Date.now();
  const open = await env.DB.prepare(
    "SELECT * FROM pf_orders WHERE student_id = ? AND (status = 'review' OR (status = 'pending' AND expires_at > ?)) ORDER BY id DESC LIMIT 1"
  ).bind(studentId, now).first();
  if (open || !create) return open;

  // Monto único entre las órdenes abiertas de la ventana en que todavía puede llegar un pago.
  const base = priceCents(env);
  const since = now - orderHours(env) * 2 * HOUR;
  const { results } = await env.DB.prepare(
    "SELECT amount_cents FROM pf_orders WHERE status IN ('pending','review') AND created_at > ?"
  ).bind(since).all();
  const used = new Set(results.map((r) => r.amount_cents));
  const free = [];
  for (let extra = 1; extra <= 299 && free.length < 40; extra++) if (!used.has(base + extra)) free.push(base + extra);
  if (!free.length) throw new Error('No hay montos libres');
  // Se prefiere el menor número de centavos extra, con algo de azar.
  const amount = free[crypto.getRandomValues(new Uint8Array(1))[0] % Math.min(free.length, 20)];

  for (let i = 0; i < 5; i++) {
    const code = newCode();
    try {
      await env.DB.prepare(
        "INSERT INTO pf_orders (student_id, code, amount_cents, status, created_at, expires_at) VALUES (?, ?, ?, 'pending', ?, ?)"
      ).bind(studentId, code, amount, now, now + orderHours(env) * HOUR).run();
      return env.DB.prepare('SELECT * FROM pf_orders WHERE code = ?').bind(code).first();
    } catch (e) {
      if (!/UNIQUE/i.test(String(e?.message))) throw e;
    }
  }
  throw new Error('No se pudo crear la orden');
}

export const publicOrder = (o, env) =>
  o && {
    code: o.code,
    amount: o.amount_cents / 100,
    status: o.status,
    expiresAt: o.expires_at,
    receiptSent: !!o.receipt_at,
    bank: {
      name: env.BANK_NAME,
      type: env.BANK_ACCOUNT_TYPE,
      account: env.BANK_ACCOUNT,
      holder: env.BANK_HOLDER,
      holderId: env.BANK_HOLDER_ID,
    },
  };

// Marca la orden como pagada y activa al estudiante.
export async function markPaid(env, order, paidBy, bankEmailId = null) {
  const now = Date.now();
  const until = now + accessDays(env) * 86400_000;
  await env.DB.batch([
    env.DB.prepare("UPDATE pf_orders SET status = 'paid', paid_at = ?, paid_by = ?, bank_email_id = ? WHERE id = ?").bind(now, paidBy, bankEmailId, order.id),
    env.DB.prepare(
      "UPDATE pf_students SET status = 'active', activated_at = COALESCE(activated_at, ?), access_until = MAX(COALESCE(access_until, 0), ?) WHERE id = ?"
    ).bind(now, until, order.student_id),
    // Cualquier otra orden abierta del mismo estudiante ya no hace falta.
    env.DB.prepare("UPDATE pf_orders SET status = 'expired' WHERE student_id = ? AND id <> ? AND status IN ('pending','review')").bind(order.student_id, order.id),
  ]);
}

// ---------------- lectura del correo del banco ----------------

// "$1.060,37" · "USD 60.37" · "60,37" → centavos
export function parseAmount(s) {
  let t = String(s).trim().replace(/\s/g, '');
  if (!/\d/.test(t)) return null;
  const idx = Math.max(t.lastIndexOf(','), t.lastIndexOf('.'));
  // Un separador seguido de exactamente 2 dígitos al final es el decimal; si no, son miles.
  if (idx >= 0 && t.length - idx - 1 === 2) {
    const int = t.slice(0, idx).replace(/[.,]/g, '');
    return Number(int) * 100 + Number(t.slice(idx + 1));
  }
  return Number(t.replace(/[.,]/g, '')) * 100;
}

const INCOMING = /(has recibido|recibiste|te (han )?(transferido|enviado|acreditado)|transferencia recibida|recepci[oó]n de (una )?transferencia|acreditaci[oó]n|se ha acreditado|fue acreditad|ingreso de fondos|dep[oó]sito recibido|recibi[oó] una transferencia|cr[eé]dito a tu cuenta|abono)/i;
const STRONG_IN = /(has recibido|recibiste|te (han )?(transferido|enviado)|te transfiri[oó]|transferencia recibida|recibi[oó] una transferencia)/i;
const OUTGOING = /(realizaste|has realizado|enviaste|has enviado|transferencia (enviada|realizada)|d[eé]bito a tu cuenta|se ha debitado|pago de (servicio|tarjeta)|retiro|compra con)/i;

export function htmlToText(html) {
  return String(html || '')
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, '\n')
    .replace(/<\/t[dh]>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

// Extrae lo que interesa de un correo de notificación (texto plano).
export function readNotification(subject, text) {
  const all = `${subject || ''}\n${text || ''}`;
  // Recibida = frase clara de recepción, o palabras de acreditación sin palabras de envío.
  const incoming = !OUTGOING.test(subject || '') && (STRONG_IN.test(all) || (INCOMING.test(all) && !OUTGOING.test(all)));

  // Monto: primero el que va junto a "monto/valor/importe", sin contar el saldo.
  let amount = null;
  const anchored = /(?:monto|valor|importe|cantidad|total)(?:\s+(?:transferid[oa]|recibid[oa]|acreditad[oa]|de la transferencia))?\s*[:\-]?\s*(?:USD|US\$|\$)?\s*(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})|\d+(?:[.,]\d{2})?)/i.exec(all);
  if (anchored) amount = parseAmount(anchored[1]);
  if (amount == null) {
    const re = /(saldo[^$\n]{0,30})?(?:USD|US\$|\$)\s*(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})|\d+(?:[.,]\d{2})?)/gi;
    let m;
    while ((m = re.exec(all))) {
      if (m[1]) continue; // es el saldo disponible
      amount = parseAmount(m[2]);
      break;
    }
  }

  const codeM = /\bF\s?W[-\s]?([ACDEFGHJKMNPQRTUVWXY34679]{5})\b/i.exec(all);
  const refM = /(?:comprobante|documento|referencia|transacci[oó]n|secuencial|n[uú]mero de (?:operaci[oó]n|transferencia))\s*(?:n[°º.o]*\s*)?[:#]?\s*(\d{5,20})/i.exec(all);
  return {
    incoming,
    amount_cents: amount,
    code: codeM ? 'FW' + codeM[1].toUpperCase() : null,
    reference: refM ? refM[1] : null,
  };
}

// ¿El correo viene de verdad del banco? Remitente permitido y, si se exige, firma DKIM válida
// de ese mismo dominio (Cloudflare Email Routing agrega el encabezado Authentication-Results).
export function trustedSender(env, fromAddr, headers) {
  const domains = String(env.BANK_SENDER_DOMAINS || '').split(',').map((d) => d.trim().toLowerCase()).filter(Boolean);
  const dom = String(fromAddr || '').toLowerCase().split('@')[1] || '';
  const okDomain = (d) => domains.some((x) => d === x || d.endsWith('.' + x));
  if (!okDomain(dom)) return { ok: false, why: `remitente no permitido (${dom || 'sin remitente'})` };
  if (String(env.REQUIRE_DKIM) === 'false') return { ok: true };
  const auth = [headers.get('authentication-results'), headers.get('arc-authentication-results')].filter(Boolean).join(';');
  const passes = [...auth.matchAll(/dkim=pass[^;]*?header\.(?:d|i)=@?([a-z0-9.-]+)/gi)].map((m) => m[1].toLowerCase());
  if (passes.some(okDomain)) return { ok: true };
  return { ok: false, why: 'sin firma DKIM válida del banco' };
}

// Handler de correo entrante (Cloudflare Email Routing → Worker).
export async function handleEmail(message, env) {
  const raw = await new Response(message.raw).arrayBuffer();
  const mail = await PostalMime.parse(raw);
  const from = mail.from?.address || message.from;
  const subject = mail.subject || '';
  const text = mail.text || htmlToText(mail.html);
  const messageId = mail.messageId || message.headers.get('message-id') || null;
  const trust = trustedSender(env, from, message.headers);
  const info = readNotification(subject, text);
  const excerpt = `${subject}\n${text}`.slice(0, 1500);

  // Reenvío opcional al correo del dueño (debe estar verificado en Email Routing).
  if (env.FORWARD_TO) {
    try {
      await message.forward(env.FORWARD_TO);
    } catch (e) {
      console.error('forward', e);
    }
  }

  const save = async (result, orderId = null) => {
    try {
      const r = await env.DB.prepare(
        'INSERT INTO pf_bank_emails (received_at, message_id, sender, subject, trusted, incoming, amount_cents, reference, code, order_id, result, excerpt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id'
      ).bind(Date.now(), messageId, from, subject.slice(0, 300), trust.ok ? 1 : 0, info.incoming ? 1 : 0, info.amount_cents, info.reference, info.code, orderId, result, excerpt).first();
      return r?.id ?? null;
    } catch (e) {
      if (/UNIQUE/i.test(String(e?.message))) return null; // el mismo correo llegó dos veces
      throw e;
    }
  };

  if (!trust.ok || !info.incoming || !info.amount_cents) {
    await save('ignored: ' + (!trust.ok ? trust.why : !info.incoming ? 'no es una transferencia recibida' : 'sin monto'));
    return { result: 'ignored' };
  }
  // Un mismo comprobante del banco solo puede activar una orden.
  if (info.reference) {
    const dup = await env.DB.prepare("SELECT id FROM pf_bank_emails WHERE reference = ? AND result = 'matched'").bind(info.reference).first();
    if (dup) {
      await save('duplicate');
      return { result: 'duplicate' };
    }
  }

  const order = await findOrder(env, info);
  if (!order) {
    await save('unmatched');
    return { result: 'unmatched' };
  }
  if (info.amount_cents < order.amount_cents - 1) {
    // Pagó menos de lo pedido: no se activa solo.
    const id = await save('unmatched', order.id);
    await env.DB.prepare("UPDATE pf_orders SET status = 'review', note = ? WHERE id = ? AND status <> 'paid'")
      .bind(`El banco reporta ${info.amount_cents / 100} y la orden pide ${order.amount_cents / 100} (correo #${id})`, order.id).run();
    return { result: 'short', order: order.code };
  }
  const id = await save('matched', order.id);
  if (id === null) return { result: 'duplicate' };
  await markPaid(env, order, 'banco', id);
  return { result: 'matched', order: order.code };
}

async function findOrder(env, info) {
  if (info.code) {
    const o = await env.DB.prepare("SELECT * FROM pf_orders WHERE code = ? AND status IN ('pending','review','expired')").bind(info.code).first();
    if (o) return o;
  }
  const since = Date.now() - orderHours(env) * 2 * HOUR;
  const { results } = await env.DB.prepare(
    "SELECT * FROM pf_orders WHERE amount_cents = ? AND status IN ('pending','review') AND created_at > ? LIMIT 2"
  ).bind(info.amount_cents, since).all();
  return results.length === 1 ? results[0] : null;
}
