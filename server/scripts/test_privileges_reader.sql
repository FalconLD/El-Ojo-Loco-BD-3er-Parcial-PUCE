-- Pruebas para app_reader: debe SELECT OK, INSERT FALLAR
-- psql -U test_reader -d sentinel_recycle -f scripts/test_privileges_reader.sql

\echo '=== Rol: app_reader (test_reader) ==='
\echo 'Usuario:' 
SELECT current_user;

\echo ''
\echo '--- SELECT en users (debe OK) ---'
SELECT id, email, name FROM users LIMIT 1;

\echo ''
\echo '--- SELECT en recycling_records (debe OK) ---'
SELECT id, user_id, material, peso_kg, puntos FROM recycling_records LIMIT 1;

\echo ''
\echo '--- INSERT en recycling_records (debe FALLAR con permission denied) ---'
\set ON_ERROR_STOP 0
INSERT INTO recycling_records (user_id, material, peso_kg, puntos)
VALUES (1, 'Plástico', 2.5, 25);
\set ON_ERROR_STOP 1

\echo ''
\echo '--- Fin pruebas app_reader ---'
