// Un tema: explicación teórica y ejercicios que se pueden repetir.
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { linkProps } from '../lib/router.js';
import Quiz from './Quiz.jsx';
import Attempts from './Attempts.jsx';

export default function Topic({ uni, topic }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('teoria');
  const [evalOn, setEvalOn] = useState(false);
  const load = () => api(`/topic/${uni}/${topic}`).then(setD).catch((e) => setErr(e.message));
  useEffect(() => {
    setTab('teoria');
    setEvalOn(false);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uni, topic]);
  if (err) return <div className="page"><div className="wrap"><div className="alert bad">{err}</div></div></div>;
  if (!d) return <div className="spin" />;
  const L = d.lesson;
  return (
    <div className="page">
      <div className="wrap lesson">
        <nav className="crumbs">
          <a {...linkProps('/')}>Universidades</a><span>/</span>
          <a {...linkProps('/u/' + uni)}>{d.university.sigla}</a><span>/</span><span>{d.topic.name}</span>
        </nav>
        <h2>{d.topic.name}</h2>
        {!L ? (
          <p className="empty">El contenido de este tema estará disponible pronto.</p>
        ) : (
          <>
            {L.parts ? (
              <div className="parts-note">
                <p>Este tema reúne {L.parts.length} clases. La teoría las recorre en orden y la práctica y la evaluación mezclan preguntas de todas:</p>
                <ol>{L.parts.map((x) => <li key={x.id}>{x.title}</li>)}</ol>
              </div>
            ) : (
              L.title !== d.topic.name && <p className="lead">Lección: {L.title}</p>
            )}
            {d.evaluation.best != null && d.evaluation.best >= d.evaluation.passScore && <span className="badge-ok" style={{ marginTop: 12 }}>✓ Tema dominado · mejor nota {d.evaluation.best} %</span>}
            <div className="lesson-tabs" role="tablist">
              {[['teoria', 'Teoría'], ['practica', 'Práctica'], ['evaluacion', 'Evaluación'], ['intentos', 'Mis intentos']].map(([k, t]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setEvalOn(false); }}>{t}</button>
              ))}
            </div>
            {tab === 'teoria' && (
              <Theory lesson={L} onPractice={() => setTab('practica')} onEval={() => setTab('evaluacion')} />
            )}
            {tab === 'practica' && (
              <>
                <p className="small mute" style={{ marginTop: 18 }}>Práctica libre: comprueba cada pregunta al instante, usa las pistas y mira la solución paso a paso. No cuenta para dominar el tema.</p>
                <Quiz university={uni} topic={topic} count={5} />
              </>
            )}
            {tab === 'evaluacion' && (!evalOn ? (
              <div className="eval-box">
                <span className="label">Evaluación del tema</span>
                <p style={{ marginTop: 8 }}>{d.evaluation.questions} preguntas distintas en cada intento. Con <b>{d.evaluation.passScore} %</b> o más el tema queda como <b>dominado</b>. Puedes repetirla cuantas veces quieras; en «Mis intentos» ves tus notas anteriores y en qué te equivocaste.</p>
                {d.evaluation.evals > 0 && <p className="small mute" style={{ marginTop: 8 }}>Mejor nota: <b>{d.evaluation.best} %</b> · {d.evaluation.evals} intento(s)</p>}
                <button className="btn" style={{ marginTop: 18 }} onClick={() => setEvalOn(true)}>Empezar evaluación</button>
              </div>
            ) : (
              <Quiz university={uni} topic={topic} mode="evaluacion" onDone={load} next={d.next ? linkProps(`/u/${uni}/${d.next.id}`) : null} />
            ))}
            {tab === 'intentos' && <Attempts university={uni} topic={topic} passScore={d.evaluation.passScore} />}
            {d.next && tab !== 'evaluacion' && (
              <p className="small mute" style={{ marginTop: 32 }}>Siguiente tema: <a className="linkbtn" {...linkProps(`/u/${uni}/${d.next.id}`)}>{d.next.name}</a></p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// La teoría se divide en partes (cada subtítulo empieza una). Se lee una parte a la vez, con índice
// y preguntas de comprobación; las partes leídas se recuerdan en este navegador.
function sections(theory) {
  const out = [];
  for (const b of theory) {
    if (b.t === 'h' || !out.length) out.push({ title: b.t === 'h' ? b.text : 'Introducción', blocks: [] });
    if (b.t !== 'h') out[out.length - 1].blocks.push(b);
  }
  return out;
}

function Theory({ lesson, onPractice, onEval }) {
  const parts = sections(lesson.theory || []);
  const key = 'fw-read:' + lesson.id;
  const [seen, setSeen] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch {
      return [];
    }
  });
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!seen.includes(at)) {
      const s = [...seen, at];
      setSeen(s);
      localStorage.setItem(key, JSON.stringify(s));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  const go = (i) => {
    setAt(i);
    document.querySelector('.lesson-tabs')?.scrollIntoView({ behavior: 'smooth' });
  };
  const P = parts[at];
  if (!P) return null;
  const last = at === parts.length - 1;
  return (
    <div className="theory">
      <div className="toc" role="navigation" aria-label="Partes de la clase">
        {parts.map((p, i) => (
          <button key={i} className={(i === at ? 'on ' : '') + (seen.includes(i) ? 'seen' : '')} onClick={() => go(i)}>
            <span className="n">{seen.includes(i) && i !== at ? '✓' : i + 1}</span>{p.title}
          </button>
        ))}
      </div>
      <div className="part">
        <span className="label">Parte {at + 1} de {parts.length}</span>
        <h3>{P.title}</h3>
        {P.blocks.map((b, i) => <Block key={at + '-' + i} b={b} />)}
      </div>
      <div className="row part-nav">
        {at > 0 && <button className="btn o" onClick={() => go(at - 1)}>← Anterior</button>}
        <span className="spacer" />
        {!last ? (
          <button className="btn" onClick={() => go(at + 1)}>Siguiente: {parts[at + 1].title} →</button>
        ) : (
          <>
            <button className="btn" onClick={onPractice}>Practicar este tema</button>
            <button className="btn o" onClick={onEval}>Ir a la evaluación</button>
          </>
        )}
      </div>
    </div>
  );
}

// Pregunta de comprobación dentro de la teoría: respuesta inmediata, no cuenta para la nota.
function Check({ b }) {
  const [opts] = useState(() => [...(b.options || [])].sort(() => Math.random() - 0.5));
  const [pick, setPick] = useState(null);
  const ok = pick != null && pick === b.options[0];
  return (
    <div className="check-box">
      <span className="label">Comprueba</span>
      <p className="qt">{b.text}</p>
      <div className="opts">
        {opts.map((o) => {
          let cls = 'opt';
          if (pick != null) {
            if (o === b.options[0] && ok) cls += ' right';
            else if (o === pick) cls += ' wrong';
          }
          return <button key={o} className={cls} disabled={ok} onClick={() => setPick(o)}>{o}</button>;
        })}
      </div>
      {pick != null && <p className="explain">{ok ? '✓ ¡Bien! ' : '✗ No es esa. Vuelve a leer y prueba otra opción. '}{ok && b.explain}</p>}
    </div>
  );
}

// Bloques de teoría que se editan en el panel: h (subtítulo: empieza una parte), p (párrafo), ex (ejemplo),
// tip, list (un ítem por línea), formula y check (pregunta de comprobación: la primera opción es la correcta).
function Block({ b }) {
  const text = b.text ?? b[b.t] ?? '';
  switch (b.t) {
    case 'h': return <h3>{text}</h3>;
    case 'ex': return <div className="ex">{text}</div>;
    case 'tip': return <div className="tip"><b>Tip · </b>{text}</div>;
    case 'formula': return <div className="formula">{text}</div>;
    case 'list': return <ul>{String(text).split('\n').filter((x) => x.trim()).map((x, i) => <li key={i}>{x}</li>)}</ul>;
    case 'check': return <Check b={b} />;
    default: return <p>{text}</p>;
  }
}
