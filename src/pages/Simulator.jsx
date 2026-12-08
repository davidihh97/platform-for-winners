// Simulador cronometrado con los temas de la universidad que ya tienen ejercicios
// (solo las materias de la facultad elegida, si el estudiante eligió una).
import React, { useState } from 'react';
import { linkProps } from '../lib/router.js';
import { facultyKey } from './University.jsx';
import Quiz from './Quiz.jsx';
import Attempts from './Attempts.jsx';

const SIZES = [20, 40, 60];

export default function Simulator({ uni }) {
  const [started, setStarted] = useState(false);
  const [n, setN] = useState(20);
  const saved = localStorage.getItem(facultyKey(uni));
  const faculty = saved === null ? undefined : Number(saved);
  return (
    <div className="page">
      <div className="wrap lesson">
        <nav className="crumbs"><a {...linkProps('/')}>Universidades</a><span>/</span><a {...linkProps('/u/' + uni)}>Curso</a><span>/</span><span>Simulador</span></nav>
        <h2>Simulador</h2>
        {!started ? (
          <>
            <p className="lead">Preguntas con tiempo de los temas de esta universidad{faculty !== undefined ? ' (de las materias de tu facultad)' : ''}. Cada intento trae preguntas nuevas.</p>
            <div className="fac-pick">
              {SIZES.map((s) => <button key={s} className={'chip' + (n === s ? ' on' : '')} onClick={() => setN(s)}>{s} preguntas</button>)}
            </div>
            <button className="btn" style={{ marginTop: 28 }} onClick={() => setStarted(true)}>Empezar</button>
            <h3 style={{ marginTop: 48 }}>Mis simulacros anteriores</h3>
            <Attempts university={uni} topic="simulador" />
          </>
        ) : (
          <Quiz university={uni} topic="simulador" mode="simulador" count={n} faculty={faculty} />
        )}
      </div>
    </div>
  );
}
