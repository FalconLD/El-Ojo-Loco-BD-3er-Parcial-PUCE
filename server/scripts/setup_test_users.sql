-- Crea usuarios de prueba para validar privilegios
-- Ejecutar como postgres DESPUÉS de roles.sql
-- psql -U postgres -d sentinel_recycle -f scripts/setup_test_users.sql

BEGIN;

DROP USER IF EXISTS test_reader;
DROP USER IF EXISTS test_writer;

CREATE USER test_reader LOGIN PASSWORD 'test123';
CREATE USER test_writer LOGIN PASSWORD 'test123';

GRANT app_reader TO test_reader;
GRANT app_writer TO test_writer;

COMMIT;
