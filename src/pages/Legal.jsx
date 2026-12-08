// Términos y condiciones. Página pública (/terminos) y, con onAccept, pantalla para aceptar una versión nueva.
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export function useLegal() {
  const [L, setL] = useState(null);
  useEffect(() => {
    api('/legal').then(setL).catch(() => setL({ sections: [] }));
  }, []);
  return L;
}

export default function Legal({ onAccept, notice, back }) {
  const L = useLegal();
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!L) return <div className="spin" />;
  const accept = async () => {
    setBusy(true);
    setErr('');
    try {
      await onAccept(L.version);
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  };
  return (
    <div className="page">
      <div className="wrap legal">
        {back}
        <span className="label">Versión {L.version}</span>
        <h1>{L.title}</h1>
        {notice && <div className="alert" style={{ marginTop: 18 }}>{notice}</div>}
        <p className="lead">{L.intro}</p>
        {L.sections.map((s, i) => (
          <section key={i}>
            <h2>{s.h}</h2>
            <p>{s.p}</p>
          </section>
        ))}
        {onAccept && (
          <div className="card legal-accept">
            <label className="check">
              <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />
              <span>Leí y acepto los términos y condiciones (versión {L.version}), incluido que la compra es definitiva y no reembolsable.</span>
            </label>
            {err && <div className="alert bad">{err}</div>}
            <button className="btn" style={{ marginTop: 16 }} disabled={!ok || busy} onClick={accept}>{busy ? 'Guardando…' : 'Aceptar y continuar'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
