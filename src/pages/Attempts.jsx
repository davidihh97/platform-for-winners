// Intentos anteriores de un tema (o del simulador): solo la nota en la lista;
// al abrir uno se ve cada pregunta, qué respondió, la respuesta correcta y cómo resolverla.
import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { Steps } from './Quiz.jsx';

const KIND = { evaluacion: 'Evaluación', ejercicio: 'Práctica', simulador: 'Simulador' };
const when = (ms) => new Date(ms).toLocaleString('es-EC', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Attempts({ university, topic, passScore = 70 }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [onlyWrong, setOnlyWrong] = useState(true);
  useEffect(() => {
    api(`/attempts?university=${university}&topic=${topic}`).then(setList).catch(() => setList([]));
  }, [university, topic]);
  const show = async (a) => {
    if (open?.id === a.id) return setOpen(null);
    setOpen({ id: a.id, loading: true });
    setOpen(await api('/attempts/' + a.id));
  };

  if (!list) return <div className="spin" />;
  if (!list.length) return <p className="empty">Aún no tienes intentos. Cuando practiques o rindas la evaluación, aquí verás tus notas y podrás revisar tus errores.</p>;
  return (
    <div className="attempts">
      {list.map((a) => {
        const pct = Math.round((a.correct / Math.max(1, a.total)) * 100);
        const ok = pct >= passScore;
        return (
          <div key={a.id} className="att">
            <button className="att-row" onClick={() => show(a)} aria-expanded={open?.id === a.id}>
              <span className="att-kind">{KIND[a.kind] || a.kind}</span>
              <span className="small mute">{when(a.created_at)}</span>
              <span className="spacer" />
              <span className={'att-score' + (ok ? ' ok' : '')}>{pct} %</span>
              <span className="small mute">{a.correct}/{a.total}</span>
            </button>
            {open?.id === a.id && (
              open.loading ? <div className="spin" /> : (
                <div className="att-detail">
                  <label className="check" style={{ margin: '4px 0 12px' }}>
                    <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} />
                    <span>Ver solo las que fallé ({open.items.filter((x) => !x.correct).length})</span>
                  </label>
                  {open.items.filter((x) => !onlyWrong || !x.correct).map((x, i) => (
                    <div className="q" key={i}>
                      {x.topicName && a.kind === 'simulador' && <span className="qn">{x.topicName}</span>}
                      <p className="qt">{x.q}</p>
                      <p className="small">
                        {x.correct ? <span className="ok-t">✓ Respondiste bien: {x.answer}</span> : (
                          <>
                            <span className="bad-t">✗ Tu respuesta: {x.choice ?? 'sin responder'}</span><br />
                            <span className="ok-t">Respuesta correcta: {x.answer}</span>
                          </>
                        )}
                      </p>
                      {(x.explain || x.steps?.length) && <div className="explain">{x.explain}<Steps steps={x.steps} /></div>}
                    </div>
                  ))}
                  {onlyWrong && open.items.every((x) => x.correct) && <p className="mute">¡No tuviste errores en este intento!</p>}
                </div>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}
