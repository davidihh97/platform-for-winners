// Simulador cronometrado con los temas de la universidad que ya tienen ejercicios.
import React, { useState } from 'react';
import { linkProps } from '../lib/router.js';
import Quiz from './Quiz.jsx';

export default function Simulator({ uni }) {
  const [started, setStarted] = useState(false);
  return (
    <div className="page">
      <div className="wrap lesson">
        <nav className="crumbs"><a {...linkProps('/')}>Universidades</a><span>/</span><a {...linkProps('/u/' + uni)}>Curso</a><span>/</span><span>Simulador</span></nav>
        <h2>Simulador</h2>
        {!started ? (
          <>
            <p className="lead">20 preguntas con tiempo, de los temas de esta universidad que ya tienen ejercicios. Cada intento trae preguntas nuevas.</p>
            <button className="btn" style={{ marginTop: 28 }} onClick={() => setStarted(true)}>Empezar</button>
          </>
        ) : (
          <Quiz university={uni} topic="simulador" mode="simulador" count={20} />
        )}
      </div>
    </div>
  );
}
