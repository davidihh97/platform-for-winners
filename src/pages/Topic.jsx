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
            {L.title !== d.topic.name && <p className="lead">Lección: {L.title}</p>}
            {d.evaluation.best != null && d.evaluation.best >= d.evaluation.passScore && <span className="badge-ok" style={{ marginTop: 12 }}>✓ Tema dominado · mejor nota {d.evaluation.best} %</span>}
            <div className="lesson-tabs" role="tablist">
              {[['teoria', 'Teoría'], ['practica', 'Práctica'], ['evaluacion', 'Evaluación'], ['intentos', 'Mis intentos']].map(([k, t]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setEvalOn(false); }}>{t}</button>
              ))}
            </div>
            {tab === 'teoria' && (
              <div className="theory">
                {L.theory.map((b, i) => <Block key={i} b={b} />)}
                <div className="row" style={{ marginTop: 32 }}>
                  <button className="btn" onClick={() => setTab('practica')}>Practicar este tema</button>
                  <button className="btn o" onClick={() => setTab('evaluacion')}>Ir a la evaluación</button>
                </div>
              </div>
            )}
            {tab === 'practica' && (
              <>
                <p className="small mute" style={{ marginTop: 18 }}>Práctica libre: ves la respuesta y la explicación al calificar. No cuenta para dominar el tema.</p>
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

// Bloques de teoría que se editan en el panel: h (subtítulo), p (párrafo), ex (ejemplo), tip, list (un ítem por línea) y formula.
function Block({ b }) {
  const text = b.text ?? b[b.t] ?? '';
  switch (b.t) {
    case 'h': return <h3>{text}</h3>;
    case 'ex': return <div className="ex">{text}</div>;
    case 'tip': return <div className="tip"><b>Tip · </b>{text}</div>;
    case 'formula': return <div className="formula">{text}</div>;
    case 'list': return <ul>{String(text).split('\n').filter((x) => x.trim()).map((x, i) => <li key={i}>{x}</li>)}</ul>;
    default: return <p>{text}</p>;
  }
}
