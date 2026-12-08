-- Ejercicios interactivos: datos para corregir (tipo, número, respuestas aceptadas, solución paso a paso)
-- y la respuesta ya comprobada en la práctica (no se puede cambiar después de ver la solución).
ALTER TABLE pf_pending_answers ADD COLUMN meta TEXT;
ALTER TABLE pf_pending_answers ADD COLUMN choice TEXT;
ALTER TABLE pf_pending_answers ADD COLUMN checked INTEGER NOT NULL DEFAULT 0;
ALTER TABLE pf_attempt_items ADD COLUMN kind TEXT;
ALTER TABLE pf_attempt_items ADD COLUMN steps TEXT;
