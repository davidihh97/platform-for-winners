// Pagos por transferencia con verificación manual.
//
// 1. Al registrarse, el estudiante recibe una ORDEN con el precio del curso y un código
//    (ej. FW7K3QX) para escribir en el concepto de la transferencia.
// 2. Envía el comprobante por WhatsApp o lo sube en la pantalla de pago (la orden pasa a «revisar»).
// 3. El equipo verifica el pago en admin.forwinnersec.com → Plataforma → Pagos y activa el acceso.
//    (La activación la hace el panel admin directamente en la base D1.)

const CODE_CHARS = 'ACDEFGHJKMNPQRTUVWXY34679'; // sin 0/O, 1/I/L, 2/Z, 5/S, 8/B para no confundir

function newCode() {
  const r = crypto.getRandomValues(new Uint8Array(5));
  return 'FW' + Array.from(r, (x) => CODE_CHARS[x % CODE_CHARS.length]).join('');
}

// Devuelve la orden abierta del estudiante (pendiente o en revisión) o crea una.
export async function currentOrder(env, studentId, general) {
  const open = await env.DB.prepare("SELECT * FROM pf_orders WHERE student_id = ? AND status IN ('pending','review') ORDER BY id DESC LIMIT 1").bind(studentId).first();
  if (open) return open;
  const now = Date.now();
  const amount = Math.round(Number(general.price || 50) * 100);
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    try {
      return await env.DB.prepare(
        "INSERT INTO pf_orders (student_id, code, amount_cents, status, created_at, expires_at) VALUES (?, ?, ?, 'pending', ?, ?) RETURNING *"
      ).bind(studentId, code, amount, now, now + 365 * 86400_000).first();
    } catch (e) {
      if (!/UNIQUE/i.test(String(e?.message))) throw e;
    }
  }
  throw new Error('No se pudo crear la orden');
}

export async function publicOrder(env, o, general) {
  if (!o) return null;
  // Si la orden anterior fue rechazada, se muestra el motivo.
  const prev = await env.DB.prepare("SELECT note FROM pf_orders WHERE student_id = ? AND status = 'rejected' AND id < ? ORDER BY id DESC LIMIT 1").bind(o.student_id, o.id).first();
  return {
    code: o.code,
    amount: o.amount_cents / 100,
    status: o.status,
    receiptSent: !!o.receipt_at,
    rejected: !o.receipt_at && prev ? prev.note || 'No pudimos verificar el pago anterior.' : null,
    bank: general.bank,
  };
}
