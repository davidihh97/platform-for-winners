import React, { useCallback, useEffect, useState } from 'react';
import { api } from './lib/api.js';
import { usePath, navigate, linkProps } from './lib/router.js';
import Shield from './lib/Shield.jsx';
import Auth from './pages/Auth.jsx';
import Payment from './pages/Payment.jsx';
import Universities from './pages/Universities.jsx';
import University from './pages/University.jsx';
import Topic from './pages/Topic.jsx';
import Simulator from './pages/Simulator.jsx';
import Account from './pages/Account.jsx';
import Legal from './pages/Legal.jsx';

export default function App() {
  const path = usePath();
  const [state, setState] = useState({ loading: true, student: null, order: null });

  const refresh = useCallback(async () => {
    try {
      const r = await api('/me');
      setState({ loading: false, student: r.student, order: r.order });
      return r;
    } catch {
      setState((s) => ({ ...s, loading: false }));
      return null;
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  // Si el servidor cierra la sesión (otro equipo ingresó), se vuelve al ingreso.
  useEffect(() => {
    const on = (e) => {
      if (e.detail === 401) setState({ loading: false, student: null, order: null, notice: 'Tu sesión se cerró porque ingresaste en otro equipo.' });
    };
    window.addEventListener('fw:auth', on);
    return () => window.removeEventListener('fw:auth', on);
  }, []);

  if (state.loading) return <div className="spin" aria-label="Cargando" />;

  const { student } = state;
  const onAuth = (r) => {
    setState({ loading: false, student: r.student, order: r.order });
    navigate(r.student.active ? '/' : '/pago', { replace: true });
  };
  const logout = async () => {
    await api('/logout', { method: 'POST', body: {} }).catch(() => {});
    setState({ loading: false, student: null, order: null });
    navigate('/ingresar', { replace: true });
  };

  // Términos y condiciones: siempre visibles, con o sin sesión.
  if (path === '/terminos') {
    const back = <nav className="crumbs"><a {...linkProps(student ? '/' : '/ingresar')}>← Volver</a></nav>;
    return student ? (
      <Shell student={student} logout={logout} path={path} limited={!student.active || student.termsPending}><Legal back={back} /></Shell>
    ) : <Legal back={back} />;
  }

  if (!student) {
    const mode = path.startsWith('/registro') ? 'register' : 'login';
    if (!['/ingresar', '/registro'].includes(path)) history.replaceState({}, '', mode === 'register' ? '/registro' : '/ingresar');
    return <Auth mode={mode} onAuth={onAuth} notice={state.notice} />;
  }

  // Términos actualizados: se aceptan de nuevo antes de seguir.
  if (student.termsPending) {
    const accept = async (version) => {
      const r = await api('/terms/accept', { method: 'POST', body: { accept: true, version } });
      setState((s) => ({ ...s, student: r.student, order: r.order }));
    };
    return (
      <Shell student={student} logout={logout} path={path} limited>
        <Legal onAccept={accept} notice="Actualizamos nuestros términos y condiciones. Léelos y acéptalos para seguir usando la plataforma." />
      </Shell>
    );
  }

  if (!student.active) {
    if (path !== '/pago' && path !== '/cuenta') history.replaceState({}, '', '/pago');
    return (
      <Shell student={student} logout={logout} path={path} limited>
        {path === '/cuenta' ? <Account student={student} logout={logout} /> : <Payment student={student} order={state.order} refresh={refresh} />}
      </Shell>
    );
  }

  let page;
  let m;
  if (path === '/' || path === '/universidades') page = <Universities />;
  else if (path === '/cuenta') page = <Account student={student} logout={logout} />;
  else if ((m = path.match(/^\/u\/([a-z0-9-]+)\/simulador$/))) page = <Simulator uni={m[1]} />;
  else if ((m = path.match(/^\/u\/([a-z0-9-]+)\/([a-z0-9-]+)$/))) page = <Topic uni={m[1]} topic={m[2]} />;
  else if ((m = path.match(/^\/u\/([a-z0-9-]+)$/))) page = <University id={m[1]} />;
  else {
    history.replaceState({}, '', '/');
    page = <Universities />;
  }
  return (
    <Shell student={student} logout={logout} path={path}>
      <Shield student={student}>{page}</Shield>
    </Shell>
  );
}

function Shell({ student, logout, path, limited, children }) {
  const initials = student.name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <>
      <header className="top">
        <div className="wrap">
          <a className="logo" {...linkProps(limited ? '/pago' : '/')} aria-label="Plataforma For Winners">
            <img className="logo-light" src="/img/fw-logo.svg" alt="For Winners" width="160" height="26" />
            <img className="logo-dark" src="/img/fw-logo-neg.svg" alt="For Winners" width="160" height="26" />
          </a>
          {!limited && (
            <nav aria-label="Principal">
              <a {...linkProps('/')} className={path === '/' || path.startsWith('/u/') ? 'on' : ''}>Universidades</a>
              <a {...linkProps('/cuenta')} className={path === '/cuenta' ? 'on' : ''}>Mi cuenta</a>
            </nav>
          )}
          <span className="spacer" />
          <div className="who">
            <span className="nm">{student.name.split(' ')[0]}</span>
            <a className="avatar" {...linkProps('/cuenta')} title="Mi cuenta">{initials}</a>
            <button className="btn o sm" onClick={logout}>Salir</button>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="foot">
        <div className="wrap">
          <span>© For Winners Centro de Tutorías</span>
          <a {...linkProps('/terminos')}>Términos y condiciones</a>
        </div>
      </footer>
    </>
  );
}
