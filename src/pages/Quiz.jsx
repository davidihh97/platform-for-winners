// Bloque de preguntas: pide preguntas nuevas al servidor, el estudiante responde y el servidor corrige.
// Se puede repetir sin límite: cada intento trae datos distintos.
import React, { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';

export default function Quiz({ university, topic, mode = 'ejercicio', count, faculty, onDone, next }) {
  const [summary, setSummary] = useState(null);
  const [qs, setQs] = useState(null);
  const [minutes, setMinutes] = useState(null);
  const [sel, setSel] = useState({});
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [left, setLeft] = useState(null);
  const sent = useRef(false);

  const load = async () => {
    setQs(null);
    setSel({});
    setRes(null);
    setSummary(null);
    setErr('');
    sent.current = false;
    try {
      const r = await api('/practice', { method: 'POST', body: { university, topic, mode, count, faculty } });
      setQs(r.questions);
      if (r.minutes) {
        setMinutes(r.minutes);
        setLeft(r.minutes * 60);
      }
    } catch (e) {
      setErr(e.message);
    }
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [university, topic, mode, faculty]);

  const check = async () => {
    if (sent.current || !qs) return;
    sent.current = true;
    try {
      const r = await api('/check', { method: 'POST', body: { university, topic, mode, answers: qs.map((q) => ({ id: q.id, choice: sel[q.id] ?? null })) } });
      setRes(Object.fromEntries(r.results.map((x) => [x.id, x])));
      setSummary(r.summary);
      onDone?.(r.summary);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      sent.current = false;
      setErr(e.message);
    }
  };

  // Cronómetro del simulador: al llegar a 0 se corrige solo.
  useEffect(() => {
    if (left === null || res) return;
    if (left <= 0) {
      check();
      return;
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, res]);

  if (err) return <div className="alert bad">{err}</div>;
  if (!qs) return <div className="spin" />;
  const answered = Object.keys(sel).length;
  const correct = res ? Object.values(res).filter((x) => x.correct).length : 0;

  return (
    <div>
      {res ? (
        <div className={'score' + (summary ? (summary.passed ? ' pass' : ' fail') : '')} style={{ flexWrap: 'wrap' }}>
          <b>{summary ? summary.score + ' %' : `${correct}/${qs.length}`}</b>
          <span className="mute">
            {summary && `${summary.correct} de ${summary.total} correctas. `}
            {mode === 'evaluacion'
              ? summary?.passed ? `¡Aprobaste! (mínimo ${summary.passScore} %). Tema dominado.` : `Necesitas ${summary?.passScore ?? 70} % para dominar el tema. Revisa abajo en qué te equivocaste y vuelve a intentarlo: las preguntas cambian.`
              : correct === qs.length ? '¡Perfecto!' : correct / qs.length >= 0.7 ? 'Muy bien. Revisa las que fallaste.' : 'Repasa la teoría y vuelve a intentarlo.'}
          </span>
          <span className="spacer" />
          <button className="btn o" onClick={load}>{mode === 'evaluacion' ? 'Nueva evaluación' : 'Intentar con preguntas nuevas'}</button>
          {next && summary?.passed && <a className="btn" {...next}>Siguiente tema</a>}
        </div>
      ) : (
        minutes && (
          <div className="row" style={{ margin: '18px 0' }}>
            <span className="mute small">{qs.length} preguntas · {minutes} minutos</span>
            <span className="spacer" />
            <span className="timer">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span>
          </div>
        )
      )}
      {qs.map((q, i) => {
        const r = res?.[q.id];
        return (
          <div className="q" key={q.id}>
            <span className="qn">Pregunta {i + 1}</span>
            <p className="qt">{q.q}</p>
            <div className="opts">
              {q.options.map((o) => {
                let cls = 'opt';
                if (r) {
                  if (o === r.answer) cls += ' right';
                  else if (sel[q.id] === o) cls += ' wrong';
                } else if (sel[q.id] === o) cls += ' sel';
                return (
                  <button key={o} className={cls} disabled={!!res} onClick={() => setSel({ ...sel, [q.id]: o })}>{o}</button>
                );
              })}
            </div>
            {r && !r.expired && <p className="explain">{r.correct ? '✓ Correcto. ' : `✗ La respuesta correcta es ${r.answer}. `}{r.explain}</p>}
          </div>
        );
      })}
      {!res && (
        <div className="row" style={{ marginTop: 24 }}>
          <button className="btn" onClick={check} disabled={!answered}>Calificar</button>
          <span className="small mute">{answered} de {qs.length} respondidas</span>
        </div>
      )}
    </div>
  );
}
