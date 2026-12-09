-- Aceptación de los términos: versión aceptada y fecha, en la cuenta y en cada pago enviado.
ALTER TABLE pf_students ADD COLUMN terms_version TEXT;
ALTER TABLE pf_students ADD COLUMN terms_at INTEGER;
ALTER TABLE pf_orders ADD COLUMN terms_version TEXT;
ALTER TABLE pf_orders ADD COLUMN terms_at INTEGER;
