-- Roles y privilegios para Sentinel-Recycle
-- Ejecutar como superusuario: psql -U postgres -d sentinel_recycle -f scripts/roles.sql
-- Requiere que init-db.sql y audit-recycling-trigger.sql ya se hayan ejecutado

BEGIN;

-- Crear roles (sin LOGIN para conexiones intermedias; usar SET ROLE desde app)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_reader') THEN
    CREATE ROLE app_reader;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_writer') THEN
    CREATE ROLE app_writer;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'etl_reader') THEN
    CREATE ROLE etl_reader;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dba') THEN
    CREATE ROLE dba;
  END IF;
END
$$;

-- Heredar app_writer de app_reader (tiene SELECT + más)
GRANT app_reader TO app_writer;

-- Uso del schema
GRANT USAGE ON SCHEMA public TO app_reader, app_writer, etl_reader, dba;

-- ========== app_reader: solo lectura ==========
GRANT SELECT ON users TO app_reader;
GRANT SELECT ON recycling_records TO app_reader;
GRANT SELECT ON audit_recycling TO app_reader;

-- ========== app_writer: lectura + escritura en reciclaje ==========
GRANT SELECT ON users TO app_writer;
GRANT SELECT, INSERT ON recycling_records TO app_writer;
GRANT USAGE, SELECT ON SEQUENCE recycling_records_id_seq TO app_writer;
GRANT EXECUTE ON FUNCTION sp_registrar_reciclaje(INT, TEXT, NUMERIC) TO app_writer;

-- ========== etl_reader: SELECT en tablas necesarias para ETL ==========
GRANT SELECT ON users TO etl_reader;
GRANT SELECT ON recycling_records TO etl_reader;
GRANT SELECT ON audit_recycling TO etl_reader;

-- ========== dba: privilegios completos ==========
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO dba;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO dba;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO dba;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO dba;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO dba;

-- ========== REVOKE de PUBLIC ==========
REVOKE ALL ON users FROM PUBLIC;
REVOKE ALL ON recycling_records FROM PUBLIC;
REVOKE ALL ON audit_recycling FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION sp_registrar_reciclaje(INT, TEXT, NUMERIC) FROM PUBLIC;

-- Restaurar privilegios a roles creados (los GRANT anteriores prevalecen)
-- Los roles app_reader, app_writer, etl_reader, dba conservan lo asignado arriba

COMMIT;
