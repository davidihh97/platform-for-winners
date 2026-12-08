// Pago por transferencia. La cuenta se activa sola cuando llega el correo del banco;
// esta pantalla consulta el estado cada pocos segundos y entra al curso apenas se acredita.
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';

const usd = (n) => '$' + Number(n).toFixed(2).replace('.', ',');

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
  const [ref, setRef] = useState('');
  const [img, setImg] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  // Consulta el estado cada 8 s (cada 30 s si la pestaña está en segundo plano).
  useEffect(() => {
    let t;
    const tick = async () => {
      const r = await refresh();
      if (r?.student?.active) {
        navigate('/', { replace: true });
        return;
      }
      t = setTimeout(tick, document.hidden ? 30000 : 8000);
    };
    t = setTimeout(tick, 8000);
    return () => clearTimeout(t);
  }, [refresh]);

  if (!order) return <div className="spin" />;
  const amount = usd(order.amount);
  const hoursLeft = Math.max(0, Math.round((order.expiresAt - Date.now()) / 3600000));

  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const r = await api('/order/receipt', { method: 'POST', body: { reference: ref, image: img } });
      if (r.paid) {
        await refresh();
        navigate('/', { replace: true });
        return;
      }
      setMsg({ ok: true, t: 'Recibimos tu comprobante. Si el banco ya nos notificó, se activa en segundos; si no, lo revisamos a mano (normalmente en menos de 2 horas, de 9:00 a 20:00).' });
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
        <h1>Activa tu acceso</h1>
        <p className="lead">Haz una transferencia desde cualquier banco del Ecuador. Apenas el banco nos confirma el pago, tu cuenta se activa sola y entras a todas las universidades.</p>

        <div className="pay">
          <div className="card">
            <span className="label">Transfiere exactamente</span>
            <div className="amount">{amount}</div>
            <p className="small" style={{ marginTop: 8 }}>Los centavos identifican tu pago. Si transfieres otro valor, la activación no será automática.</p>
            <div style={{ marginTop: 20 }}>
              <Copy label="Monto" value={order.amount.toFixed(2)} shown={amount} />
              <Copy label="Banco" value={order.bank.name} />
              <Copy label={`Cuenta de ${order.bank.type.toLowerCase()}`} value={order.bank.account} />
              <Copy label="Titular" value={order.bank.holder} />
              <Copy label="RUC / cédula" value={order.bank.holderId} />
              <Copy label="Concepto o descripción" value={order.code} shown={<span className="code">{order.code}</span>} />
            </div>
          </div>

          <div className="card">
            <span className="label">Cómo pagar</span>
            <ol className="steps">
              <li>Abre la app de tu banco y elige <b>Transferir</b> a otra cuenta (interbancaria si no es {order.bank.name}).</li>
              <li>Escribe el monto exacto <b>{amount}</b>.</li>
              <li>En <b>concepto</b> o <b>descripción</b> escribe <b>{order.code}</b>.</li>
              <li>Listo: quédate en esta pantalla. Las transferencias del mismo banco llegan en segundos; las interbancarias pueden tardar unas horas.</li>
            </ol>
            <div style={{ marginTop: 4 }}>
              {order.status === 'review' ? (
                <span className="live">Comprobante recibido · revisando tu pago</span>
              ) : (
                <span className="live">Esperando la confirmación del banco · este monto está reservado por {hoursLeft} h</span>
              )}
            </div>

            <form onSubmit={send} style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--line)' }}>
              <h3>¿Ya transferiste y no se activa?</h3>
              <p className="small mute" style={{ marginTop: 6 }}>Envíanos el número de comprobante y una foto o captura de la transferencia.</p>
              <label className="field">
                <span>Número de comprobante</span>
                <input value={ref} onChange={(e) => setRef(e.target.value)} inputMode="numeric" placeholder="Ej. 123456789" />
              </label>
              <label className="field">
                <span>Foto del comprobante</span>
                <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImg(await compress(f).catch(() => '')); }} />
              </label>
              {msg && <div className={'alert ' + (msg.ok ? 'ok' : 'bad')}>{msg.t}</div>}
              <button className="btn o" style={{ marginTop: 18 }} disabled={busy || (!ref && !img)}>{busy ? 'Enviando…' : 'Enviar comprobante'}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
