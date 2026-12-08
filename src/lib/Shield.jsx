// Protección del contenido de los cursos.
//
// Ningún sitio web puede impedir al 100 % una captura o grabación de pantalla (Netflix lo logra
// solo con sus VIDEOS, usando DRM del sistema operativo). Para texto y ejercicios se combinan:
//  1. Marca de agua con el nombre, la cédula, la fecha y la hora del estudiante: cualquier captura
//     que se comparta lleva su identidad, así se sabe quién la filtró.
//  2. El contenido se oculta cuando la ventana pierde el foco o la pestaña se oculta (al abrir la
//     herramienta de recortes, cambiar a otra app, etc.) y al presionar las teclas de captura
//     (Impr Pant, Win + Shift, Cmd + Shift en Mac).
//  3. Sin copiar, seleccionar, clic derecho, arrastrar ni imprimir.
//  4. Una sola sesión por cuenta (lo controla el servidor) y las respuestas nunca llegan al navegador.
import React, { useEffect, useRef, useState } from 'react';

function drawWatermark(canvas, text) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  ctx.fillStyle = dark ? 'rgba(255,255,255,0.075)' : 'rgba(13,27,46,0.075)';
  ctx.font = '600 14px "Inter Variable", system-ui, sans-serif';
  const stepX = ctx.measureText(text).width + 140, stepY = 150;
  // Pequeño desplazamiento al azar en cada dibujo: la marca no queda siempre en el mismo sitio.
  const ox = Math.random() * stepX, oy = Math.random() * stepY;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.42);
  for (let y = -h - stepY + oy; y < h + stepY; y += stepY) {
    for (let x = -w - stepX + ox; x < w + stepX; x += stepX) ctx.fillText(text, x + ((y / stepY) % 2) * 80, y);
  }
  ctx.restore();
}

export default function Shield({ student, children }) {
  const canvasRef = useRef(null);
  const [hidden, setHidden] = useState(false);
  const [why, setWhy] = useState('');

  // Marca de agua: se redibuja cada 20 s (la hora cambia) y si alguien la borra del DOM.
  useEffect(() => {
    const label = () => {
      const d = new Date();
      const t = d.toLocaleString('es-EC', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      return `${student.name} · ${student.cedula} · ${t}`;
    };
    const paint = () => canvasRef.current && drawWatermark(canvasRef.current, label());
    paint();
    const id = setInterval(() => {
      // Si alguien quitó la marca de agua con las herramientas del navegador, se recarga la página.
      if (!canvasRef.current?.isConnected || getComputedStyle(canvasRef.current.parentElement).display === 'none') location.reload();
      paint();
    }, 20000);
    window.addEventListener('resize', paint);
    return () => {
      clearInterval(id);
      window.removeEventListener('resize', paint);
    };
  }, [student.name, student.cedula]);

  // Ocultar al perder el foco o con teclas de captura.
  useEffect(() => {
    let timer;
    const hide = (reason) => {
      clearTimeout(timer);
      setWhy(reason);
      setHidden(true);
    };
    const showLater = (ms = 600) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.hasFocus() && !document.hidden) setHidden(false);
      }, ms);
    };
    const onVis = () => (document.hidden ? hide('blur') : showLater());
    const onBlur = () => hide('blur');
    const onFocus = () => showLater();
    const block = (e) => {
      if (e.target.closest && e.target.closest('input, textarea')) return;
      e.preventDefault();
    };
    const onKey = (e) => {
      const k = e.key;
      if (k === 'PrintScreen' || k === 'Snapshot') {
        hide('capture');
        try {
          navigator.clipboard?.writeText('Contenido protegido · For Winners');
        } catch {
          /* sin permiso */
        }
        showLater(2500);
        return;
      }
      // Win + Shift + S (Windows) · Cmd + Shift + 3/4/5 (Mac): se oculta en cuanto se combinan.
      if ((k === 'Shift' && e.metaKey) || (k === 'Meta' && e.shiftKey)) {
        hide('capture');
        return;
      }
      const mod = e.ctrlKey || e.metaKey;
      if (mod && ['p', 's', 'u', 'c', 'x', 'a'].includes(k.toLowerCase())) e.preventDefault();
      if (k === 'F12' || (mod && e.shiftKey && ['i', 'j', 'c'].includes(k.toLowerCase()))) e.preventDefault();
    };
    const onKeyUp = (e) => {
      if (e.key === 'Meta' || e.key === 'Shift') showLater(1500);
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('keyup', onKeyUp, true);
    ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach((ev) => document.addEventListener(ev, block));
    window.addEventListener('beforeprint', () => hide('print'));
    if (!document.hasFocus()) hide('blur');
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('keyup', onKeyUp, true);
      ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach((ev) => document.removeEventListener(ev, block));
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('hidden-content', hidden);
  }, [hidden]);

  return (
    <div className="shield">
      <div className="protected">{children}</div>
      <div className="wm" aria-hidden="true">
        <canvas ref={canvasRef} />
      </div>
      <div className={'cover' + (hidden ? ' show' : '')} onClick={() => document.hasFocus() && setHidden(false)}>
        <div>
          <h3>Contenido protegido</h3>
          <p>
            {why === 'capture'
              ? 'Las capturas y grabaciones de pantalla no están permitidas.'
              : 'El curso se oculta mientras la ventana no está activa.'}
            <br />
            Haz clic aquí para continuar.
          </p>
        </div>
      </div>
    </div>
  );
}
