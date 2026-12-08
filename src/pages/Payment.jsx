// Pago por transferencia con verificación manual: el estudiante transfiere, envía el comprobante
// (por WhatsApp o subiendo la foto aquí) y el equipo activa el acceso desde admin.forwinnersec.com.
// Esta pantalla consulta el estado cada pocos segundos y entra al curso apenas se activa.
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';

const usd = (n) => '$' + Number(n).toFixed(2).replace('.', ',');
const fill = (t, v) => String(t || '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

// Resalta en negrita el monto y el código dentro de los pasos.
function Rich({ text, bold }) {
  const parts = [];
  let rest = text;
  while (rest) {
    let at = -1;
    let hit = '';
    for (const b of bold) {
      const i = b ? rest.indexOf(b) : -1;
      if (i >= 0 && (at < 0 || i < at)) {
        at = i;
        hit = b;
      }
    }
    if (at < 0) {
      parts.push(rest);
      break;
    }
    parts.push(rest.slice(0, at), <b key={parts.length}>{hit}</b>);
    rest = rest.slice(at + hit.length);
  }
  return parts;
}

function Copy({ label, value, shown }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="copy">
      <div>
        <span>{label}</span>
        <br />
        <b>{shown || value}</b>
      </div>
      <button type="button" onClick={() => navigator.clipboard?.writeText(String(value)).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); })}>
        {ok ? 'Copiado' : 'Copiar'}
      </button>
    </div>
  );
}

// Reduce la foto del comprobante a JPEG de ~1200 px para que pese poco.
function compress(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 1200 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => reject(new Error('No se pudo leer la imagen'));
    img.src = URL.createObjectURL(file);
  });
}

export default function Payment({ student, order, refresh }) {
  const [cfg, setCfg] = useState(null);
  const [ref, setRef] = useState('');
  const [img, setImg] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [accept, setAccept] = useState(false);

  useEffect(() => {
    api('/config').then(setCfg).catch(() => setCfg({ texts: {} }));
  }, []);

  // Consulta el estado cada 15 s (cada 60 s si la pestaña está en segundo plano).
  useEffect(() => {
    let t;
    const tick = async () => {
      const r = await refresh();
      if (r?.student?.active) {
        navigate('/', { replace: true });
        return;
      }
      t = setTimeout(tick, document.hidden ? 60000 : 15000);
    };
    t = setTimeout(tick, 15000);
    return () => clearTimeout(t);
  }, [refresh]);

  if (!order || !cfg) return <div className="spin" />;
  const T = cfg.texts || {};
  const amount = usd(order.amount);
  const vars = { banco: order.bank.name, monto: amount, codigo: order.code, nombre: student.name, cedula: student.cedula };
  const waText = fill(T.payWhatsapp || 'Hola, soy {nombre} (cédula {cedula}). Te envío el comprobante de mi pago de {monto}. Código: {codigo}', vars) + ' Acepto los términos y condiciones y que la compra es definitiva y no reembolsable.';
  const waLink = `https://wa.me/${cfg.wa}?text=${encodeURIComponent(waText)}`;

  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await api('/order/receipt', { method: 'POST', body: { reference: ref, image: img, accept } });
      setMsg({ ok: true, t: 'Recibimos tu comprobante. Apenas verifiquemos el pago activamos tu acceso; esta pantalla se actualiza sola.' });
      setRef('');
      setImg('');
      refresh();
    } catch (x) {
      setMsg({ ok: false, t: x.message });
    }
    setBusy(false);
  };

  return (
    <div className="page">
      <div className="wrap">
        <span className="label">Hola, {student.name.split(' ')[0]} · último paso</span>
        <h1>{T.payTitle || 'Activa tu acceso'}</h1>
        <p className="lead">{T.payLead}</p>
        {order.rejected && <div className="alert bad" style={{ maxWidth: 720 }}><b>No pudimos verificar tu pago anterior.</b> {order.rejected}</div>}

        <div className="pay">
          <div className="card">
            <span className="label">Transfiere</span>
            <div className="amount">{amount}</div>
            <p className="small" style={{ marginTop: 8 }}>Pago único: incluye todas las universidades.</p>
            <div style={{ marginTop: 20 }}>
              <Copy label="Monto" value={order.amount.toFixed(2)} shown={amount} />
              <Copy label="Banco" value={order.bank.name} />
              <Copy label={`Cuenta de ${String(order.bank.type || '').toLowerCase()}`} value={order.bank.account} />
              <Copy label="Titular" value={order.bank.holder} />
              <Copy label="RUC / cédula" value={order.bank.holderId} />
              <Copy label="Concepto o descripción" value={order.code} shown={<span className="code">{order.code}</span>} />
            </div>
          </div>

          <div className="card">
            <span className="label">Cómo pagar</span>
            <ol className="steps">
              {(T.paySteps || []).map((st, i) => <li key={i}><Rich text={fill(st, vars)} bold={[amount, order.code]} /></li>)}
            </ol>
            <div style={{ marginTop: 4 }}>
              <span className="live">{order.status === 'review' ? T.payReview : T.payWaiting}</span>
            </div>

            <div className="refund">
              {T.refundNotice && <p>{T.refundNotice}</p>}
              <label className="check">
                <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} />
                <span>{T.payAccept || 'Entiendo que la compra es definitiva y no reembolsable, y acepto los términos y condiciones.'} <a href="/terminos" target="_blank" rel="noopener">Leer los términos</a></span>
              </label>
            </div>

            <a className={'btn wa block' + (accept ? '' : ' off')} style={{ marginTop: 18 }} href={accept ? waLink : undefined} aria-disabled={!accept} target="_blank" rel="noopener"
              onClick={(e) => { if (!accept) { e.preventDefault(); setMsg({ ok: false, t: 'Marca la casilla de aceptación antes de enviar tu comprobante.' }); } }}>
              Enviar comprobante por WhatsApp
            </a>

            <form onSubmit={send} style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--line)' }}>
              <h3>{order.receiptSent ? '¿Quieres enviar otro comprobante?' : 'O súbelo aquí'}</h3>
              <p className="small mute" style={{ marginTop: 6 }}>Escribe el número de comprobante y/o sube una foto o captura de la transferencia.</p>
              <label className="field">
                <span>Número de comprobante</span>
                <input value={ref} onChange={(e) => setRef(e.target.value)} inputMode="numeric" placeholder="Ej. 123456789" />
              </label>
              <label className="field">
                <span>Foto del comprobante</span>
                <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImg(await compress(f).catch(() => '')); }} />
              </label>
              {msg && <div className={'alert ' + (msg.ok ? 'ok' : 'bad')}>{msg.t}</div>}
              <button className="btn o" style={{ marginTop: 18 }} disabled={busy || !accept || (!ref && !img)}>{busy ? 'Enviando…' : 'Enviar comprobante'}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
