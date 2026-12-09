// Llamadas al API del Worker (misma dirección, cookie de sesión HttpOnly).
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* sin cuerpo */
  }
  if (res.status === 401 && !['/login', '/me', '/register'].includes(path) && !path.startsWith('/admin')) {
    window.dispatchEvent(new CustomEvent('fw:auth', { detail: 401 }));
  }
  if (!res.ok) {
    const err = new Error(data?.error || 'No se pudo conectar. Revisa tu internet.');
    err.status = res.status;
    throw err;
  }
  return data;
}
