// /revision: pagos y correos del banco, para el equipo de For Winners.
// Se ingresa con el usuario del panel admin (permiso «Pagos»). Solo hace falta para los
// pagos que no se activaron solos.
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const usd = (c) => (c == null ? '—' : '$' + (c / 100).toFixed(2));
const when = (ms) => (ms ? new Date(ms).toLocaleString('es-EC', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');
const LABEL = { pending: 'Esperando pago', review: 'Revisar', paid: 'Pagado', rejected: 'Rechazado', expired: 'Vencido' };

export default function Review() {
  const [me, setMe] = useState(undefined);
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [img, setImg] = useState(null);
  const load = () => api('/admin/overview').then(setData).catch((e) => setErr(e.message));
  useEffect(() => {
    api('/admin/me').then((r) => {
      setMe(r.admin);
      if (r.admin) load();
    });
  }, []);

  if (me === undefined) return <div className="spin" />;
  if (!me) return <AdminLogin onOk={(u) => { setMe({ username: u }); load(); }} />;

  const act = async (o, action) => {
    let body = {};
    if (action === 'approve') {
      const candidates = data.emails.filter((e) => e.result === 'unmatched' && e.trusted && e.incoming);
      const hint = candidates.length ? `\n\nCorreos del banco sin emparejar: ${candidates.map((e) => `#${e.id} ${usd(e.amount_cents)}${e.reference ? ' comp. ' + e.reference : ''}`).join(' · ')}` : '';
      const v = window.prompt(`¿Activar a ${o.name} (${usd(o.amount_cents)})?\nSi corresponde a un correo del banco, escribe su número (#); si no, deja vacío.${hint}`, '');
      if (v === null) return;
      body = { emailId: v.replace(/\D/g, '') || null };
    } else {
      const note = window.prompt('Motivo del rechazo (lo verá el equipo):', 'Comprobante no válido');
      if (note === null) return;
      body = { note };
    }
    try {
      await api(`/admin/orders/${o.id}/${action}`, { method: 'POST', body });
      load();
    } catch (e) {
      alert(e.message);
    }
  };
  const showImg = async (o) => setImg((await api(`/admin/orders/${o.id}/receipt`)).image);

  return (
    <div className="page">
      <div className="wrap">
        <div className="row">
          <div>
            <span className="label">Plataforma · revisión de pagos</span>
            <h2>Pagos</h2>
          </div>
          <span className="spacer" />
          <span className="small mute">{me.username}</span>
          <button className="btn o sm" onClick={load}>Actualizar</button>
          <button className="btn o sm" onClick={async () => { await api('/admin/logout', { method: 'POST', body: {} }); setMe(null); }}>Salir</button>
        </div>
        {err && <div className="alert bad">{err}</div>}
        {!data ? <div className="spin" /> : (
          <>
            <p className="mute" style={{ marginTop: 16 }}>
              {data.stats.active} estudiantes activos de {data.stats.students} registrados · {data.stats.auto} pagos activados solos · {data.stats.manual} a mano
            </p>
            <div style={{ overflowX: 'auto', marginTop: 24 }}>
              <table className="t">
                <thead><tr><th>Estado</th><th>Estudiante</th><th>Monto</th><th>Código</th><th>Creada</th><th>Comprobante</th><th></th></tr></thead>
                <tbody>
                  {data.orders.map((o) => (
                    <tr key={o.id}>
                      <td><span className={'st ' + o.status}>{LABEL[o.status] || o.status}</span>{o.paid_by && <div className="small mute">{o.paid_by}</div>}</td>
                      <td><b>{o.name}</b><div className="small mute">{o.cedula} · {o.phone}<br />{o.email}</div></td>
                      <td>{usd(o.amount_cents)}</td>
                      <td><code>{o.code}</code></td>
                      <td>{when(o.created_at)}</td>
                      <td>{o.receipt_ref || '—'}{o.has_img ? <> · <button className="linkbtn" onClick={() => showImg(o)}>ver foto</button></> : null}{o.note && <div className="small mute">{o.note}</div>}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {o.status !== 'paid' && (<>
                          <button className="btn sm" onClick={() => act(o, 'approve')}>Activar</button>{' '}
                          {o.status === 'review' && <button className="btn o sm" onClick={() => act(o, 'reject')}>Rechazar</button>}
                        </>)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 style={{ marginTop: 56 }}>Correos del banco</h3>
            <p className="small mute" style={{ marginTop: 6 }}>Cada notificación que llega a la dirección de pagos. «Emparejado» = activó una cuenta sola.</p>
            <div style={{ overflowX: 'auto', marginTop: 16 }}>
              <table className="t">
                <thead><tr><th>#</th><th>Recibido</th><th>Resultado</th><th>Monto</th><th>Código</th><th>Comprobante</th><th>Remitente / asunto</th></tr></thead>
                <tbody>
                  {data.emails.map((e) => (
                    <tr key={e.id}>
                      <td>{e.id}</td>
                      <td>{when(e.received_at)}</td>
                      <td><span className={'st ' + (e.result === 'matched' ? 'paid' : e.result === 'unmatched' ? 'unmatched' : '')}>{e.result === 'matched' ? 'Emparejado' : e.result === 'unmatched' ? 'Sin emparejar' : e.result}</span></td>
                      <td>{usd(e.amount_cents)}</td>
                      <td>{e.code || '—'}</td>
                      <td>{e.reference || '—'}</td>
                      <td><div className="small">{e.sender}</div><details><summary className="small mute">{e.subject}</summary><pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{e.excerpt}</pre></details></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        {img && (
          <dialog open onClick={() => setImg(null)} style={{ position: 'fixed', top: '5vh', zIndex: 100 }}>
            <img src={img} alt="Comprobante" style={{ maxHeight: '80vh' }} />
          </dialog>
        )}
      </div>
    </div>
  );
}

function AdminLogin({ onOk }) {
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try {
      const r = await api('/admin/login', { method: 'POST', body: f });
      onOk(r.username);
    } catch (x) {
      setErr(x.message);
    }
  };
  return (
    <div className="page">
      <form className="wrap" style={{ maxWidth: 420 }} onSubmit={submit}>
        <span className="label">Equipo For Winners</span>
        <h2>Revisión de pagos</h2>
        <p className="mute" style={{ marginTop: 10 }}>Usa tu usuario del panel admin.forwinnersec.com.</p>
        <label className="field"><span>Usuario</span><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoComplete="username" required /></label>
        <label className="field"><span>Contraseña</span><input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" required /></label>
        {err && <div className="alert bad">{err}</div>}
        <button className="btn block" style={{ marginTop: 22 }}>Ingresar</button>
      </form>
    </div>
  );
}
