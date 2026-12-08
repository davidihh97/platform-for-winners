// Un tema: explicación teórica y ejercicios que se pueden repetir.
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { linkProps } from '../lib/router.js';
import Quiz from './Quiz.jsx';

export default function Topic({ uni, topic }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('teoria');
  useEffect(() => {
    setTab('teoria');
    api(`/topic/${uni}/${topic}`).then(setD).catch((e) => setErr(e.message));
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
            <div className="lesson-tabs" role="tablist">
              <button role="tab" aria-selected={tab === 'teoria'} className={tab === 'teoria' ? 'on' : ''} onClick={() => setTab('teoria')}>Teoría</button>
              <button role="tab" aria-selected={tab === 'ejercicios'} className={tab === 'ejercicios' ? 'on' : ''} onClick={() => setTab('ejercicios')}>Ejercicios</button>
            </div>
            {tab === 'teoria' ? (
              <div className="theory">
                {L.theory.map((b, i) =>
                  b.h ? <h3 key={i}>{b.h}</h3> : b.ex ? <div key={i} className="ex">{b.ex}</div> : b.tip ? <div key={i} className="tip"><b>Tip · </b>{b.tip}</div> : <p key={i}>{b.p}</p>
                )}
                <button className="btn" style={{ marginTop: 32 }} onClick={() => setTab('ejercicios')}>Practicar este tema</button>
              </div>
            ) : (
              <Quiz university={uni} topic={topic} count={5} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
