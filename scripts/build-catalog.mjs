// Genera worker/data/catalog.json a partir del repositorio for-winners-website
// (public/js/cronogramas.js → UNIS y FW, public/data/temarios.json).
// Uso: node scripts/build-catalog.mjs ../for-winners-website
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";

const site = resolve(process.argv[2] || "../for-winners-website");
const crono = readFileSync(resolve(site, "public/js/cronogramas.js"), "utf8");
const grab = (name) => {
  const start = crono.indexOf(`const ${name} = `);
  if (start < 0) throw new Error(`No encontré ${name}`);
  let i = crono.indexOf(name === "UNIS" ? "[" : "{", start), depth = 0, end = i;
  for (; end < crono.length; end++) {
    const ch = crono[end];
    if (ch === "[" || ch === "{") depth++;
    if (ch === "]" || ch === "}") { depth--; if (depth === 0) break; }
  }
  return vm.runInNewContext("(" + crono.slice(i, end + 1) + ")");
};
const UNIS = grab("UNIS");
const FW = grab("FW");
const TEM = JSON.parse(readFileSync(resolve(site, "public/data/temarios.json"), "utf8"));

const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// temario: [["t","Área 1"],["h","Matemática"],["t","Tema"],["i","subtema"]...] → materias > unidades > temas
function parseTemario(rows) {
  const subjects = [];
  let subj = null, unit = null, n = 0;
  const ensureSubj = (name) => { subj = { id: slug(name) || "general", name, units: [] }; subjects.push(subj); unit = null; };
  for (const [k, v] of rows || []) {
    if (k === "h") ensureSubj(v);
    else if (k === "t") {
      if (/^(área|area|parte|bloque|sección|seccion)\s*\d+$/i.test(v.trim())) continue;
      if (!subj) ensureSubj("Contenidos");
      unit = { name: v, topics: [] };
      subj.units.push(unit);
    } else if (k === "i") {
      if (!subj) ensureSubj("Contenidos");
      if (!unit) { unit = { name: subj.name, topics: [] }; subj.units.push(unit); }
      n++;
      unit.topics.push({ id: `${subj.id}-${n}`, name: v });
    }
  }
  return subjects.filter((s) => s.units.some((u) => u.topics.length));
}

const fwBySigla = Object.fromEntries(Object.values(FW).map((f) => [f.s, f]));
const unis = UNIS.map((u) => {
  const subjects = parseTemario(TEM[u.s]);
  const f = fwBySigla[u.s];
  return {
    id: slug(u.s),
    sigla: u.s,
    name: u.n,
    city: u.c || "",
    exam: u.t || "",
    mode: u.m || "",
    format: u.x || "",
    inscription: u.i || "",
    evaluation: u.e || "",
    web: u.web || "",
    officialSyllabus: u.tem || "",
    medicine: !!u.med,
    calculator: u.calc || "",
    note: f?.nota || "",
    faculties: (f?.partes || []).map((p) => ({ name: p.t, careers: p.c, subjects: p.m })),
    subjects,
    topics: subjects.reduce((a, s) => a + s.units.reduce((b, x) => b + x.topics.length, 0), 0),
  };
}).sort((a, b) => a.name.localeCompare(b.name, "es"));

writeFileSync(resolve("worker/data/catalog.json"), JSON.stringify({ updated: new Date().toISOString().slice(0, 10), universities: unis }, null, 1));
console.log(`${unis.length} instituciones, ${unis.reduce((a, u) => a + u.topics, 0)} temas`);
