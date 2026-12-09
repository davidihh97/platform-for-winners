// Listado de todas las universidades disponibles.
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { linkProps } from '../lib/router.js';

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const FILTERS = [
  ['todas', 'Todas'],
  ['razonamiento', 'Razonamiento'],
  ['conocimientos', 'Conocimientos'],
  ['medicina', 'Con Medicina'],
  ['progreso', 'Mis cursos'],
];

export default function Universities() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [f, setF] = useState('todas');
  const [T, setT] = useState({});
  useEffect(() => {
    api('/universities').then(setList).catch((e) => setErr(e.message));
    api('/config').then((c) => setT(c.texts || {})).catch(() => {});
  }, []);

  const shown = useMemo(() => {
    if (!list) return [];
    const nq = norm(q.trim());
    return list.filter((u) => {
      if (nq && !norm(`${u.sigla} ${u.name} ${u.city}`).includes(nq)) return false;
      if (f === 'razonamiento') return /razonamiento|aptitud|capacidad/i.test(u.exam);
      if (f === 'conocimientos') return /conocimiento|competencia/i.test(u.exam);
      if (f === 'medicina') return u.medicine;
      if (f === 'progreso') return !!u.progress;
      return true;
    });
  }, [list, q, f]);

  return (
    <div className="page">
      <div className="wrap">
        <span className="label">Tu curso</span>
        <h1>{T.unisTitle || 'Elige tu universidad'}</h1>
        <p className="lead">{T.unisLead}</p>
        <div className="tools">
          <input className="input" type="search" placeholder="Buscar por nombre, sigla o ciudad" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar universidad" />
          {FILTERS.map(([k, t]) => (
            <button key={k} className={'chip' + (f === k ? ' on' : '')} onClick={() => setF(k)}>{t}</button>
          ))}
        </div>
        {err && <div className="alert bad">{err}</div>}
        {!list && !err && <div className="spin" />}
        {list && !shown.length && <p className="empty">No hay universidades con ese filtro.</p>}
        <div className="grid">
          {shown.map((u) => {
            const pct = u.progress ? Math.round((u.progress.correct / Math.max(1, u.progress.total)) * 100) : null;
            return (
              <a key={u.id} className="card" {...linkProps('/u/' + u.id)}>
                <span className="sig">{u.sigla}{u.city ? ' · ' + u.city : ''}</span>
                <h3>{u.name}</h3>
                <p>{u.exam ? `Examen de ${u.exam.toLowerCase()}` : 'Examen de admisión'}{u.mode ? ` · ${u.mode.toLowerCase()}` : ''}</p>
                <div className="meta">
                  <span className="pill">{u.topics ? `${u.topics} temas` : 'Temario en preparación'}</span>
                  {u.lessons > 0 && <span className="pill gold">{u.lessons} con ejercicios</span>}
                  {u.medicine && <span className="pill">Medicina</span>}
                </div>
                {pct !== null && (
                  <div style={{ marginTop: 10 }}>
                    <div className="bar"><i style={{ width: pct + '%' }} /></div>
                    <span className="small mute">{pct} % de aciertos · {u.progress.total} preguntas</span>
                  </div>
                )}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
