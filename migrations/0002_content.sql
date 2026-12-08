-- Contenido editable desde el panel admin (admin.forwinnersec.com → Plataforma → Editor).
-- Cada fila es un documento JSON con borrador (draft) y versión publicada (published):
--   general        textos, precio, datos bancarios, WhatsApp
--   uni:<id>       universidad: datos del examen, facultades y temario
--   lesson:<id>    lección: teoría y ejercicios
--   meta:seed      versión de los datos iniciales cargados
-- La plataforma solo lee lo publicado. La primera vez, el Worker carga los datos iniciales
-- (worker/defaults/) sin pisar lo que ya se haya editado.
CREATE TABLE IF NOT EXISTS pf_content (
  key TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  title TEXT,
  draft TEXT NOT NULL,
  published TEXT,
  updated_at INTEGER NOT NULL,
  updated_by TEXT,
  published_at INTEGER
);
CREATE INDEX IF NOT EXISTS pf_content_kind ON pf_content (kind);

-- Copias anteriores de lo publicado (para volver atrás desde el panel).
CREATE TABLE IF NOT EXISTS pf_content_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  saved_at INTEGER NOT NULL,
  saved_by TEXT
);
CREATE INDEX IF NOT EXISTS pf_content_history_key ON pf_content_history (key, id);

-- La revisión de pagos pasó al panel admin.
DROP TABLE IF EXISTS pf_admin_sessions;
