// Carga las lecciones iniciales sin pasar por defaults/index.js (que importa JSON, solo para wrangler).
import { readdir } from 'node:fs/promises';

export async function utnLessonsForTest() {
  const dir = new URL('../worker/defaults/utn/', import.meta.url);
  const out = [];
  for (const f of await readdir(dir)) {
    if (!f.endsWith('.js')) continue;
    const m = await import(new URL(f, dir));
    out.push(...m.default);
  }
  const g = await import('../worker/defaults/lessons-generic.js');
  out.push(...g.default);
  const c = await import('../worker/defaults/comun/index.js');
  out.push(...c.commonLessons);
  const x = await import('../worker/defaults/extra/index.js');
  return out.map(x.applyExtra);
}
