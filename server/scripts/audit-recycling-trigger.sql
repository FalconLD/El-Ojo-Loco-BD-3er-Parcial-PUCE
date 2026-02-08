-- Auditoría en PostgreSQL: tabla + trigger en recycling_records
-- Complementa la auditoría en MongoDB (no la reemplaza)
-- psql -U postgres -d sentinel_recycle -f scripts/audit-recycling-trigger.sql

CREATE TABLE IF NOT EXISTS audit_recycling (
  id SERIAL PRIMARY KEY,
  record_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  material VARCHAR(50) NOT NULL,
  peso_kg DECIMAL(10,2) NOT NULL,
  puntos INTEGER NOT NULL,
  created_at TIMESTAMP NOT NULL,
  audit_ts TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_recycling_record ON audit_recycling(record_id);
CREATE INDEX IF NOT EXISTS idx_audit_recycling_ts ON audit_recycling(audit_ts DESC);

CREATE OR REPLACE FUNCTION fn_audit_recycling_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO audit_recycling (record_id, user_id, material, peso_kg, puntos, created_at)
  VALUES (NEW.id, NEW.user_id, NEW.material, NEW.peso_kg, NEW.puntos, NEW.created_at);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_recycling_insert ON recycling_records;
CREATE TRIGGER trg_audit_recycling_insert
  AFTER INSERT ON recycling_records
  FOR EACH ROW
  EXECUTE PROCEDURE fn_audit_recycling_insert();
