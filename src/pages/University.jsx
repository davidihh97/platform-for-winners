// Curso de una universidad: datos del examen y temario por materia, unidad y tema.
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { linkProps } from '../lib/router.js';

// Facultad elegida (se recuerda por universidad): filtra las materias y el simulador.
export const facultyKey = (id) => 'fw-fac:' + id;

export default function University({ id }) {
  const [u, setU] = useState(null);
  const [err, setErr] = useState('');
  const [fac, setFac] = useState(() => {
    const v = localStorage.getItem(facultyKey(id));
    return v === null ? -1 : Number(v);
  });
  const pickFac = (i) => {
    setFac(i);
    if (i < 0) localStorage.removeItem(facultyKey(id));
    else localStorage.setItem(facultyKey(id), String(i));
  };
  useEffect(() => {
    api('/universities/' + id).then(setU).catch((e) => setErr(e.message));
  }, [id]);
  if (err) return <div className="page"><div className="wrap"><div className="alert bad">{err}</div></div></div>;
  if (!u) return <div className="spin" />;

  const subs = u.subjects || [];
  const ready = subs.some((s) => s.units.some((x) => x.topics.some((t) => t.ready)));
  const F = u.faculties?.[fac];
  const wanted = F?.subjects?.length ? new Set(F.subjects.map((x) => x.toLowerCase())) : null;
  const subjects = wanted ? subs.filter((s) => wanted.has(s.name.toLowerCase())) : subs;
  return (
    <div className="page">
      <div className="wrap">
        <nav className="crumbs"><a {...linkProps('/')}>Universidades</a><span>/</span><span>{u.sigla}</span></nav>
        <div className="uni-head">
          <div>
            <span className="label">{u.sigla}{u.city ? ' · ' + u.city : ''}</span>
            <h1>{u.name}</h1>
            {u.note && <p className="lead">{u.note}</p>}
            <div className="row" style={{ marginTop: 28 }}>
              {ready && <a className="btn" {...linkProps(`/u/${u.id}/simulador`)}>{F ? 'Simulador de ' + F.name.split(' · ')[0] : 'Hacer simulador'}</a>}
              {u.officialSyllabus && <a className="btn o" href={u.officialSyllabus} target="_blank" rel="noopener">Temario oficial</a>}
            </div>
          </div>
          <dl className="kv">
            {u.exam && (<><dt>Examen</dt><dd>{u.exam}</dd></>)}
            {u.format && (<><dt>Formato</dt><dd>{u.format}</dd></>)}
            {u.mode && (<><dt>Modalidad</dt><dd>{u.mode}</dd></>)}
            {u.inscription && (<><dt>Inscripción</dt><dd>{u.inscription}</dd></>)}
            {u.evaluation && (<><dt>Evaluación</dt><dd>{u.evaluation}</dd></>)}
            {u.calculator && (<><dt>Calculadora</dt><dd>{u.calculator}</dd></>)}
          </dl>
        </div>

        {u.faculties?.length > 0 && (
          <div className="subject">
            <h2>Qué evalúa según tu carrera</h2>
            <p className="mute" style={{ marginTop: 8 }}>Elige tu facultad para ver solo las materias de tu examen. El simulador también se arma con ellas.</p>
            <div className="fac-pick">
              <button className={'chip' + (fac < 0 ? ' on' : '')} onClick={() => pickFac(-1)}>Todas las materias</button>
              {u.faculties.map((f, i) => (
                <button key={i} className={'chip' + (fac === i ? ' on' : '')} onClick={() => pickFac(i)}>{f.name}</button>
              ))}
            </div>
            {F && (
              <div className="card" style={{ marginTop: 18 }}>
                <h3>{F.name}</h3>
                {F.careers && <p>{F.careers}</p>}
                {F.exam && <p className="small mute">{F.exam}</p>}
                <div className="meta">{(F.subjects || []).map((s) => <span className="pill" key={s}>{s}</span>)}</div>
              </div>
            )}
          </div>
        )}

        {u.areas?.length > 0 && (
          <div className="subject">
            <h2>Qué evalúa</h2>
            <div className="grid areas" style={{ marginTop: 18 }}>
              {u.areas.map((a, i) => (
                <div className="card" key={i}><h3>{a.name}</h3>{a.text && <p>{a.text}</p>}</div>
              ))}
            </div>
          </div>
        )}

        {!subs.length && <p className="empty">Estamos preparando el temario de esta universidad. Aparecerá aquí apenas esté listo.</p>}
        {subjects.map((s, si) => (
          <section className="subject" key={s.id + si}>
            <h2>{s.name}</h2>
            {s.units.map((un, ui) => (
              <div className="unit" key={ui}>
                {un.name !== s.name && <h4>{un.name}</h4>}
                {un.topics.map((t) => {
                  const best = t.progress?.best;
                  const pct = t.progress ? t.progress.correct / Math.max(1, t.progress.total) : null;
                  const done = best != null && best >= (u.passScore ?? 70);
                  const dot = done ? ' on' : pct === null ? '' : ' mid';
                  return t.ready ? (
                    <a key={t.id} className="topic ready" {...linkProps(`/u/${u.id}/${t.id}`)}>
                      <i className={'dot' + dot} />
                      <span className="n">{t.name}</span>
                      <span className="arrow small">{done ? `✓ ${best} %` : best != null ? `Evaluación ${best} %` : pct === null ? 'Estudiar' : 'En práctica'}</span>
                    </a>
                  ) : (
                    <div key={t.id} className="topic">
                      <i className="dot" />
                      <span className="n">{t.name}</span>
                      <span className={t.info ? 'soon info' : 'soon'}>{t.info || 'Próximamente'}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
