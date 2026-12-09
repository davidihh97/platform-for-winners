// Mi cuenta: datos, vigencia del acceso y cambio de contraseña.
import React, { useState } from 'react';
import { api } from '../lib/api.js';

export default function Account({ student, logout }) {
  const [f, setF] = useState({ current: '', password: '' });
  const [msg, setMsg] = useState(null);
  const save = async (e) => {
    e.preventDefault();
    try {
      await api('/password', { method: 'POST', body: f });
      setMsg({ ok: true, t: 'Contraseña actualizada.' });
      setF({ current: '', password: '' });
    } catch (x) {
      setMsg({ ok: false, t: x.message });
    }
  };
  const until = student.accessUntil ? new Date(student.accessUntil).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' }) : null;
  return (
    <div className="page">
      <div className="wrap" style={{ maxWidth: 640 }}>
        <span className="label">Mi cuenta</span>
        <h1>{student.name}</h1>
        <dl className="kv" style={{ marginTop: 28 }}>
          <dt>Correo</dt><dd>{student.email}</dd>
          <dt>Cédula</dt><dd>{student.cedula}</dd>
          <dt>Celular</dt><dd>{student.phone}</dd>
          <dt>Acceso</dt><dd>{student.active ? `Activo hasta el ${until}` : 'Pendiente de pago'}</dd>
        </dl>
        <form onSubmit={save} style={{ marginTop: 40 }}>
          <h3>Cambiar contraseña</h3>
          <label className="field"><span>Contraseña actual</span><input type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} required /></label>
          <label className="field"><span>Nueva contraseña</span><input type="password" autoComplete="new-password" minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></label>
          {msg && <div className={'alert ' + (msg.ok ? 'ok' : 'bad')}>{msg.t}</div>}
          <div className="row" style={{ marginTop: 20 }}>
            <button className="btn">Guardar</button>
            <button type="button" className="btn o" onClick={logout}>Cerrar sesión</button>
          </div>
        </form>
      </div>
    </div>
  );
}
