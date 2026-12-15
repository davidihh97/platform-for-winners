// Contenido de la plataforma guardado en D1 (tabla pf_content) y editado desde el panel admin.
// La plataforma solo usa la versión PUBLICADA. Se guarda en memoria 30 s para no leer la base en cada visita.
import { buildDefaults, SEED_VERSION } from './defaults/index.js';
import generalDefaults from './defaults/general.js';
import { keywordList, matchLessons, mergeLessons, MAX_PARTS } from './match.js';

const TTL = 30_000;
let cache = { at: 0, data: null };
let seeded = false;

// Carga los datos iniciales que falten (nunca pisa lo editado).
export async function ensureSeed(env) {
  if (seeded) return;
  const row = await env.DB.prepare("SELECT published FROM pf_content WHERE key = 'meta:seed'").first();
  if (!row || Number(row.published) < SEED_VERSION) {
    const now = Date.now();
    // Lo que el equipo borró desde el panel no se vuelve a crear.
    const { results: gone } = await env.DB.prepare("SELECT key FROM pf_content WHERE key LIKE 'deleted:%'").all();
    const deleted = new Set(gone.map((r) => r.key.slice(8)));
    const docs = buildDefaults().filter((d) => !deleted.has(d.key));
    const stmts = docs.map((d) => {
      const v = JSON.stringify(d.value);
      // Los documentos que solo cargó el sistema (nadie los editó en el panel) se actualizan con la versión nueva.
      return env.DB.prepare(`INSERT INTO pf_content (key, kind, title, draft, published, updated_at, updated_by, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET title = excluded.title, draft = excluded.draft, published = excluded.published, updated_at = excluded.updated_at, published_at = excluded.published_at
        WHERE pf_content.updated_by = 'sistema' AND pf_content.draft = pf_content.published`)
        .bind(d.key, d.kind, d.title, v, v, now, 'sistema', now);
    });
    // Campos nuevos del documento General (p. ej. los términos) se agregan si aún no existen.
    const legal = JSON.stringify(generalDefaults.legal);
    stmts.push(env.DB.prepare("UPDATE pf_content SET draft = json_set(draft, '$.legal', json(?1)), published = CASE WHEN published IS NULL THEN NULL ELSE json_set(published, '$.legal', json(?1)) END WHERE key = 'general' AND json_extract(draft, '$.legal') IS NULL").bind(legal));
    stmts.push(env.DB.prepare("INSERT INTO pf_content (key, kind, title, draft, published, updated_at, updated_by, published_at) VALUES ('meta:seed', 'meta', 'Datos iniciales', ?1, ?1, ?2, 'sistema', ?2) ON CONFLICT(key) DO UPDATE SET draft = ?1, published = ?1, updated_at = ?2").bind(String(SEED_VERSION), now));
    for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
    cache = { at: 0, data: null };
  }
  seeded = true;
}

export async function getContent(env) {
  if (cache.data && Date.now() - cache.at < TTL) return cache.data;
  await ensureSeed(env);
  const { results } = await env.DB.prepare("SELECT key, kind, published FROM pf_content WHERE kind IN ('general','uni','lesson') AND published IS NOT NULL").all();
  let general = generalDefaults;
  const unis = [];
  const lessons = {};
  for (const r of results) {
    let v;
    try {
      v = JSON.parse(r.published);
    } catch {
      continue;
    }
    if (r.kind === 'general') general = { ...generalDefaults, ...v, bank: { ...generalDefaults.bank, ...(v.bank || {}) }, texts: { ...generalDefaults.texts, ...(v.texts || {}) } };
    else if (r.kind === 'uni' && v && v.id && v.visible !== false) unis.push(v);
    else if (r.kind === 'lesson' && v && v.id) lessons[v.id] = v;
  }
  unis.sort((a, b) => String(a.name).localeCompare(String(b.name), 'es'));
  const kl = keywordList(lessons);
  const merged = new Map();
  const data = {
    general,
    unis,
    unisById: Object.fromEntries(unis.map((u) => [u.id, u])),
    lessons,
    // Lecciones de un tema: las asignadas en el temario (lessons o lesson) o, si no hay, las que coinciden
    // por palabras clave. Un tema que nombra varios contenidos tiene varias.
    lessonsFor(topic) {
      if (Array.isArray(topic.lessons) && topic.lessons.length) return topic.lessons.map((id) => lessons[id]).filter(Boolean).slice(0, MAX_PARTS);
      if (topic.lesson) return lessons[topic.lesson] ? [lessons[topic.lesson]] : [];
      if (topic.info) return [];
      return matchLessons(topic.name, kl).map((id) => lessons[id]);
    },
    // Clase del tema: una lección o la combinación de varias (se arma una vez y se reutiliza).
    lessonFor(topic) {
      const list = this.lessonsFor(topic);
      if (list.length < 2) return list[0] || null;
      const key = list.map((l) => l.id).join('+');
      if (!merged.has(key)) merged.set(key, mergeLessons(list));
      return merged.get(key);
    },
  };
  cache = { at: Date.now(), data };
  return data;
}

export const allTopics = (u) => (u.subjects || []).flatMap((s) => (s.units || []).flatMap((x) => (x.topics || []).map((t) => ({ ...t, subject: s.name }))));
