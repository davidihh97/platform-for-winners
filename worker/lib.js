// Utilidades compartidas: respuestas JSON, errores, contraseñas, cookies y límites de intentos.
export const enc = new TextEncoder();

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...headers },
  });
export const fail = (status, error) => json({ error }, status);

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const need = (cond, status, msg) => {
  if (!cond) throw new HttpError(status, msg);
};

export const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
export const sha256 = async (s) => b64u(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const randomToken = () => b64u(crypto.getRandomValues(new Uint8Array(32)));

// Mismo formato que el panel admin (admin_users.pass_hash): pbkdf2$iteraciones$sal$hash
export async function hashPassword(password, salt = crypto.getRandomValues(new Uint8Array(16)), iterations = 100000) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
  return `pbkdf2$${iterations}$${b64u(salt)}$${b64u(bits)}`;
}
export async function checkPassword(password, stored) {
  const [kind, it, salt, hash] = String(stored || '').split('$');
  if (kind !== 'pbkdf2' || !salt || !hash) return false;
  const again = await hashPassword(password, fromB64u(salt), Number(it));
  const a = enc.encode(again.split('$')[3]);
  const b = enc.encode(hash);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function readCookie(request, name) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}
export const cookie = (name, value, maxAge) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

// Devuelve true si la clave ya pasó el límite en la ventana (segundos).
export async function limited(env, key, max, windowSec) {
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    'INSERT INTO rate_limits (k, n, reset_at) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN reset_at <= ?3 THEN 1 ELSE n + 1 END, reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END RETURNING n'
  ).bind(key, now + windowSec, now).first();
  return !!row && row.n > max;
}
export const ipOf = (request) => request.headers.get('CF-Connecting-IP') || 'local';

export async function readBody(request, max = 3_000_000) {
  const t = await request.text();
  need(t.length < max, 413, 'Demasiado grande');
  try {
    return t ? JSON.parse(t) : {};
  } catch {
    throw new HttpError(400, 'Datos inválidos');
  }
}

// Cédula ecuatoriana (módulo 10). También acepta pasaporte (6 a 15 letras/números) si se marca.
export function validCedula(c) {
  if (!/^\d{10}$/.test(c)) return false;
  const prov = Number(c.slice(0, 2));
  if (!((prov >= 1 && prov <= 24) || prov === 30) || Number(c[2]) > 5) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    let d = Number(c[i]) * (i % 2 === 0 ? 2 : 1);
    if (d > 9) d -= 9;
    sum += d;
  }
  return (10 - (sum % 10)) % 10 === Number(c[9]);
}

export const money = (cents) => `$${(cents / 100).toFixed(2)}`;
