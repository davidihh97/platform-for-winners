// Bloque de preguntas: pide preguntas nuevas al servidor, el estudiante responde y el servidor corrige.
// Tipos: opción múltiple, escribir el número, completar la palabra, ordenar y emparejar.
// En la práctica cada pregunta se comprueba al instante (con pista y solución paso a paso);
// la evaluación y el simulador se califican al final, como un examen.
import React, { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';

// ¿La respuesta está completa para enviarla?
const filled = (q, v) => {
  if (q.kind === 'ordenar') return Array.isArray(v);
  if (q.kind === 'emparejar') return Array.isArray(v) && q.left.every((_, i) => v[i]);
  return v != null && String(v).trim() !== '';
};

export function Steps({ steps }) {
  const [n, setN] = useState(0);
  if (!steps?.length) return null;
  return (
    <div className="steps-box">
      {n === 0 ? (
        <button className="linkbtn" onClick={() => setN(1)}>Ver la solución paso a paso</button>
      ) : (
        <>
          <ol>{steps.slice(0, n).map((s, i) => <li key={i}>{s}</li>)}</ol>
          {n < steps.length ? <button className="btn o sm" onClick={() => setN(n + 1)}>Siguiente paso ({n}/{steps.length})</button> : <span className="small mute">Solución completa.</span>}
        </>
      )}
    </div>
  );
}

function Ordenar({ q, value, onChange, done }) {
  const list = value || q.items;
  const move = (i, d) => {
    const a = [...list];
    [a[i], a[i + d]] = [a[i + d], a[i]];
    onChange(a);
  };
  return (
    <ol className="order">
      {list.map((it, i) => (
        <li key={it}>
          <span className="n">{i + 1}</span>
          <span className="t">{it}</span>
          {!done && (
            <span className="mv">
              <button aria-label="Subir" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button aria-label="Bajar" disabled={i === list.length - 1} onClick={() => move(i, 1)}>↓</button>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

function Emparejar({ q, value, onChange, done }) {
  const v = value || [];
  return (
    <div className="match">
      {q.left.map((l, i) => (
        <label key={l} className="match-row">
          <span className="l">{l}</span>
          <span className="arr">→</span>
          <select value={v[i] || ''} disabled={done} onChange={(e) => { const a = [...v]; a[i] = e.target.value; onChange(a); }}>
            <option value="">Elige…</option>
            {q.right.map((r) => <option key={r} value={r} disabled={v.includes(r) && v[i] !== r}>{r}</option>)}
          </select>
        </label>
      ))}
    </div>
  );
}

// Una pregunta con su forma de responder según el tipo.
export function Question({ q, i, value, onChange, result, practice, onCheck }) {
  const [hint, setHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const done = !!result;
  const check = async () => {
    setBusy(true);
    await onCheck(q.id);
    setBusy(false);
  };
  const text = q.kind === 'completar' ? q.q.split('___') : null;
  return (
    <div className={'q' + (result ? (result.correct ? ' q-ok' : ' q-bad') : '')}>
      <span className="qn">Pregunta {i + 1}{q.kind === 'ordenar' ? ' · Ordena' : q.kind === 'emparejar' ? ' · Empareja' : q.kind === 'escribir' ? ' · Escribe tu respuesta' : q.kind === 'completar' ? ' · Completa' : ''}</span>
      {text ? (
        <p className="qt">
          {text[0]}
          <input className="blank" value={value || ''} disabled={done} onChange={(e) => onChange(e.target.value)} aria-label="Respuesta" autoComplete="off" />
          {text.slice(1).join('___')}
        </p>
      ) : (
        <p className="qt">{q.q}</p>
      )}

      {q.kind === 'opcion' && (
        <div className="opts">
          {q.options.map((o) => {
            let cls = 'opt';
            if (result) {
              if (o === result.answer) cls += ' right';
              else if (value === o) cls += ' wrong';
            } else if (value === o) cls += ' sel';
            return <button key={o} className={cls} disabled={done} onClick={() => onChange(o)}>{o}</button>;
          })}
        </div>
      )}
      {q.kind === 'escribir' && (
        <div className="write">
          <input value={value || ''} disabled={done} inputMode="decimal" placeholder="Tu respuesta" onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && practice && filled(q, value) && !done) check(); }} />
          {q.unit && <span className="mute">{q.unit}</span>}
          <span className="small mute">Usa coma o punto para decimales.</span>
        </div>
      )}
      {q.kind === 'ordenar' && <Ordenar q={q} value={value} onChange={onChange} done={done} />}
      {q.kind === 'emparejar' && <Emparejar q={q} value={value} onChange={onChange} done={done} />}

      {!done && (q.hint || practice) && (
        <div className="row q-tools">
          {practice && <button className="btn sm" disabled={busy || !filled(q, value ?? (q.kind === 'ordenar' ? q.items : null))} onClick={check}>{busy ? 'Comprobando…' : 'Comprobar'}</button>}
          {q.hint && (hint ? <span className="hint">💡 {q.hint}</span> : <button className="linkbtn" onClick={() => setHint(true)}>Ver pista</button>)}
        </div>
      )}
      {result && !result.expired && (
        <div className="explain">
          <b>{result.correct ? '✓ Correcto.' : '✗ Incorrecto.'}</b> {!result.correct && <>La respuesta correcta es <b>{result.answer}</b>. </>}{result.explain}
          <Steps steps={result.steps} />
        </div>
      )}
    </div>
  );
}

export default function Quiz({ university, topic, mode = 'ejercicio', count, faculty, onDone, next }) {
  const practice = mode === 'ejercicio';
  const [summary, setSummary] = useState(null);
  const [qs, setQs] = useState(null);
  const [minutes, setMinutes] = useState(null);
  const [sel, setSel] = useState({});
  const [res, setRes] = useState(null);
  const [one, setOne] = useState({});
  const [err, setErr] = useState('');
  const [left, setLeft] = useState(null);
  const sent = useRef(false);

  const load = async () => {
    setQs(null);
    setSel({});
    setRes(null);
    setOne({});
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

  const valueOf = (q) => sel[q.id] ?? (q.kind === 'ordenar' ? q.items : undefined);

  const checkOne = async (id) => {
    const q = qs.find((x) => x.id === id);
    try {
      const r = await api('/check-one', { method: 'POST', body: { id, choice: valueOf(q) } });
      setOne((o) => ({ ...o, [id]: r }));
    } catch (e) {
      setErr(e.message);
    }
  };

  const check = async () => {
    if (sent.current || !qs) return;
    sent.current = true;
    try {
      const r = await api('/check', { method: 'POST', body: { university, topic, mode, answers: qs.filter((q) => !practice || one[q.id]).map((q) => ({ id: q.id, choice: filled(q, valueOf(q)) ? valueOf(q) : null })) } });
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

  if (err && !qs) return <div className="alert bad">{err}</div>;
  if (!qs) return <div className="spin" />;
  const answered = qs.filter((q) => (practice ? one[q.id] : filled(q, valueOf(q)))).length;
  const correct = res ? Object.values(res).filter((x) => x.correct).length : Object.values(one).filter((x) => x.correct).length;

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
      ) : minutes ? (
        <div className="row" style={{ margin: '18px 0' }}>
          <span className="mute small">{qs.length} preguntas · {minutes} minutos</span>
          <span className="spacer" />
          <span className="timer">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span>
        </div>
      ) : practice ? (
        <div className="progress-row">
          <div className="bar"><i style={{ width: `${(answered / qs.length) * 100}%` }} /></div>
          <span className="small mute">{answered}/{qs.length} · {correct} correctas</span>
        </div>
      ) : null}
      {err && <div className="alert bad">{err}</div>}
      {qs.map((q, i) => (
        <Question key={q.id} q={q} i={i} value={sel[q.id]} onChange={(v) => setSel((s) => ({ ...s, [q.id]: v }))}
          result={res?.[q.id] || one[q.id]} practice={practice && !res} onCheck={checkOne} />
      ))}
      {!res && (
        <div className="row" style={{ marginTop: 24 }}>
          {practice ? (
            <button className="btn" onClick={check} disabled={!answered}>{answered < qs.length ? 'Terminar práctica' : 'Guardar resultado'}</button>
          ) : (
            <button className="btn" onClick={check} disabled={!answered}>Calificar</button>
          )}
          <span className="small mute">{answered} de {qs.length} {practice ? 'comprobadas' : 'respondidas'}</span>
        </div>
      )}
    </div>
  );
}
