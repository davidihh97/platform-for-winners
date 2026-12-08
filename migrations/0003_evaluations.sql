-- Evaluación por tema: cada respuesta se guarda para que el estudiante revise en qué se equivocó
-- y para no repetirle las mismas preguntas.
ALTER TABLE pf_pending_answers ADD COLUMN q TEXT;
ALTER TABLE pf_pending_answers ADD COLUMN options TEXT;     -- JSON
ALTER TABLE pf_pending_answers ADD COLUMN ex_key TEXT;      -- <lección>#<n.º de ejercicio>
ALTER TABLE pf_pending_answers ADD COLUMN topic TEXT;       -- tema real (en el simulador, el de cada pregunta)

CREATE TABLE IF NOT EXISTS pf_attempt_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_id INTEGER NOT NULL REFERENCES pf_attempts (id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL,
  ex_key TEXT,
  topic TEXT,
  q TEXT NOT NULL,
  options TEXT,
  choice TEXT,
  answer TEXT NOT NULL,
  correct INTEGER NOT NULL,
  explain TEXT
);
CREATE INDEX IF NOT EXISTS pf_attempt_items_attempt ON pf_attempt_items (attempt_id);
CREATE INDEX IF NOT EXISTS pf_attempt_items_seen ON pf_attempt_items (student_id, ex_key);
CREATE INDEX IF NOT EXISTS pf_attempts_topic ON pf_attempts (student_id, university, topic, kind);
