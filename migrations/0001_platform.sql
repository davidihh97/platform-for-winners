-- Plataforma de estudiantes (platform.forwinnersec.com).
-- Usa la MISMA base D1 que forwinnersec.com y admin.forwinnersec.com.
-- Todas las tablas llevan el prefijo pf_ para no chocar con las de la web y del panel.
-- Las migraciones de este repositorio se registran en su propia tabla (platform_migrations).

CREATE TABLE IF NOT EXISTS pf_students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  cedula TEXT NOT NULL,
  phone TEXT NOT NULL,
  pass_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',      -- pending | active | suspended
  access_until INTEGER,                        -- ms; NULL = sin acceso
  created_at INTEGER NOT NULL,
  activated_at INTEGER
);
CREATE INDEX IF NOT EXISTS pf_students_cedula ON pf_students (cedula);

-- Una sola sesión activa por estudiante: al ingresar en otro equipo se cierra la anterior.
CREATE TABLE IF NOT EXISTS pf_sessions (
  token_hash TEXT PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES pf_students (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  ip TEXT,
  agent TEXT
);
CREATE INDEX IF NOT EXISTS pf_sessions_student ON pf_sessions (student_id);

-- Orden de pago: monto único (centavos al azar) + código que va en el concepto de la transferencia.
CREATE TABLE IF NOT EXISTS pf_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES pf_students (id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,                   -- ej. FW7K3QX
  amount_cents INTEGER NOT NULL,               -- ej. 6037 = $60,37
  status TEXT NOT NULL DEFAULT 'pending',      -- pending | review | paid | rejected | expired
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  paid_at INTEGER,
  paid_by TEXT,                                -- 'banco' (correo del banco) | 'admin:<usuario>'
  bank_email_id INTEGER,
  receipt_ref TEXT,                            -- número de comprobante que escribe el estudiante
  receipt_img TEXT,                            -- foto del comprobante (data URL JPEG, comprimida)
  receipt_at INTEGER,
  note TEXT
);
CREATE INDEX IF NOT EXISTS pf_orders_status ON pf_orders (status, amount_cents);

-- Cada correo de notificación del banco que llega a pagos@… (Cloudflare Email Routing).
CREATE TABLE IF NOT EXISTS pf_bank_emails (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  received_at INTEGER NOT NULL,
  message_id TEXT UNIQUE,
  sender TEXT,
  subject TEXT,
  trusted INTEGER NOT NULL DEFAULT 0,          -- remitente permitido y DKIM válido
  incoming INTEGER NOT NULL DEFAULT 0,         -- parece una transferencia RECIBIDA
  amount_cents INTEGER,
  reference TEXT,                              -- número de comprobante/documento si aparece
  code TEXT,                                   -- código FW… si aparece en el concepto
  order_id INTEGER,
  result TEXT,                                 -- matched | unmatched | ignored | duplicate
  excerpt TEXT                                 -- primeras líneas (para revisar a mano)
);

-- Progreso del estudiante en ejercicios y simuladores.
CREATE TABLE IF NOT EXISTS pf_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES pf_students (id) ON DELETE CASCADE,
  university TEXT NOT NULL,
  topic TEXT NOT NULL,
  kind TEXT NOT NULL,                          -- ejercicio | simulador
  correct INTEGER NOT NULL,
  total INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS pf_attempts_student ON pf_attempts (student_id, university);

-- Preguntas generadas que aún no se han corregido (la respuesta nunca va al navegador).
CREATE TABLE IF NOT EXISTS pf_pending_answers (
  id TEXT PRIMARY KEY,
  student_id INTEGER NOT NULL,
  answer TEXT NOT NULL,
  explain TEXT,
  expires_at INTEGER NOT NULL
);

-- Límite de intentos (si la web ya creó esta tabla, no pasa nada).
CREATE TABLE IF NOT EXISTS rate_limits (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 0,
  reset_at INTEGER NOT NULL
);

-- Sesiones de revisión de pagos (equipo de For Winners, con su usuario del panel admin).
CREATE TABLE IF NOT EXISTS pf_admin_sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL,
  username TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
