// Ingreso y registro: pantalla dividida (marca a la izquierda, formulario a la derecha).
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';

const SIGLAS = ['UCE', 'EPN', 'ESPE', 'ESPOL', 'UTN', 'Yachay', 'UPEC', 'UCuenca', 'UG', 'UTA', 'ESPOCH', 'UNACH', 'ULEAM', 'UNL', '+20'];

export default function Auth({ mode, onAuth, notice }) {
  const [cfg, setCfg] = useState({ price: 60, accessDays: 365, wa: '593999769785' });
  useEffect(() => {
    api('/config').then(setCfg).catch(() => {});
  }, []);
  const go = (m) => navigate(m === 'register' ? '/registro' : '/ingresar', { replace: true });

  return (
    <div className="auth">
      <aside className="auth-side">
        <a className="logo" href="https://forwinnersec.com" aria-label="For Winners">
          <img src="/img/fw-logo-neg.svg" alt="For Winners" className="logo-light" width="184" height="30" />
          <img src="/img/fw-logo.svg" alt="For Winners" className="logo-dark" width="184" height="30" />
        </a>
        <div>
          <span className="label" style={{ color: 'var(--band-mute)' }}>Plataforma de admisión</span>
          <h1>
            Todas las universidades.<br />
            <em>Un solo pago.</em>
          </h1>
          <p className="lead">Estudia el temario oficial de cada universidad tema por tema: teoría, ejercicios y simuladores que puedes repetir las veces que quieras.</p>
        </div>
        <div>
          <div className="ticker hide-sm" style={{ marginBottom: 28 }}>
            {SIGLAS.map((s) => <span key={s}>{s}</span>)}
          </div>
          <div className="facts">
            <div><b>34</b><span>universidades e institutos</span></div>
            <div><b>1.200+</b><span>temas del temario oficial</span></div>
            <div><b>${cfg.price}</b><span>pago único · {Math.round(cfg.accessDays / 30)} meses</span></div>
          </div>
        </div>
      </aside>

      <section className="auth-main">
        <div className="auth-box">
          <div className="tabs2" role="tablist">
            <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'on' : ''} onClick={() => go('login')}>Ingresar</button>
            <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'on' : ''} onClick={() => go('register')}>Crear cuenta</button>
          </div>
          {notice && mode === 'login' && <div className="alert" style={{ marginTop: 0, marginBottom: 18 }}>{notice}</div>}
          {mode === 'login' ? <Login onAuth={onAuth} wa={cfg.wa} /> : <Register onAuth={onAuth} price={cfg.price} />}
        </div>
      </section>
    </div>
  );
}

function Password({ value, onChange, autoComplete, label = 'Contraseña', hint }) {
  const [show, setShow] = useState(false);
  return (
    <label className="field">
      <span>{label}</span>
      <div className="pass">
        <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required minLength={autoComplete === 'new-password' ? 8 : undefined} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{show ? 'Ocultar' : 'Mostrar'}</button>
      </div>
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Login({ onAuth, wa }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      onAuth(await api('/login', { method: 'POST', body: { email, password } }));
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  };
  const help = `https://wa.me/${wa}?text=${encodeURIComponent('Hola, olvidé mi contraseña de la plataforma For Winners. Mi correo es: ')}`;
  return (
    <form onSubmit={submit} noValidate={false}>
      <h2>Bienvenido de vuelta</h2>
      <p className="mute" style={{ marginTop: 10 }}>Ingresa con el correo y la contraseña de tu cuenta.</p>
      <label className="field">
        <span>Correo</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" required autoFocus />
      </label>
      <Password value={password} onChange={setPassword} autoComplete="current-password" />
      {err && <div className="alert bad" role="alert">{err}</div>}
      <button className="btn block" style={{ marginTop: 24 }} disabled={busy}>{busy ? 'Ingresando…' : 'Ingresar'}</button>
      <div className="auth-foot">
        ¿Olvidaste tu contraseña? <a className="linkbtn" href={help} target="_blank" rel="noopener">Escríbenos por WhatsApp</a>
        <br />
        Por seguridad, tu cuenta solo puede estar abierta en un equipo a la vez.
      </div>
    </form>
  );
}

function Register({ onAuth, price }) {
  const [f, setF] = useState({ name: '', email: '', cedula: '', phone: '', password: '', terms: false });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      onAuth(await api('/register', { method: 'POST', body: f }));
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit}>
      <h2>Crea tu cuenta</h2>
      <p className="mute" style={{ marginTop: 10 }}>Después pagas ${price} por transferencia y tu acceso se activa solo, apenas llega el pago.</p>
      <label className="field">
        <span>Nombre y apellido</span>
        <input value={f.name} onChange={set('name')} autoComplete="name" required autoFocus />
      </label>
      <label className="field">
        <span>Correo</span>
        <input type="email" value={f.email} onChange={set('email')} autoComplete="email" inputMode="email" required />
      </label>
      <div className="two">
        <label className="field">
          <span>Cédula</span>
          <input value={f.cedula} onChange={set('cedula')} inputMode="numeric" maxLength={10} pattern="\d{10}" required />
        </label>
        <label className="field">
          <span>Celular</span>
          <input value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="09…" maxLength={10} pattern="09\d{8}" required />
        </label>
      </div>
      <Password value={f.password} onChange={(v) => setF({ ...f, password: v })} autoComplete="new-password" hint="Al menos 8 caracteres." />
      <label className="check">
        <input type="checkbox" checked={f.terms} onChange={set('terms')} required />
        <span>Acepto que la cuenta es personal (una sesión a la vez) y que el contenido lleva mi nombre y cédula como marca de agua. Compartirlo o grabarlo suspende el acceso.</span>
      </label>
      {err && <div className="alert bad" role="alert">{err}</div>}
      <button className="btn block" style={{ marginTop: 24 }} disabled={busy}>{busy ? 'Creando cuenta…' : 'Crear cuenta y pagar'}</button>
    </form>
  );
}
