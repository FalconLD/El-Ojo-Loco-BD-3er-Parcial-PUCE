-- Pruebas para app_writer: debe SELECT e INSERT OK
-- psql -U test_writer -d sentinel_recycle -f scripts/test_privileges_writer.sql
-- Requiere: al menos un usuario con id=1 en la tabla users

\echo '=== Rol: app_writer (test_writer) ==='
\echo 'Usuario:'
SELECT current_user;

\echo ''
\echo '--- SELECT en users (debe OK) ---'
SELECT id, email, name FROM users LIMIT 1;

\echo ''
\echo '--- INSERT vía SP sp_registrar_reciclaje (debe OK) ---'
SELECT * FROM sp_registrar_reciclaje(1, 'Papel', 1.0);

\echo ''
\echo '--- INSERT directo en recycling_records (debe OK) ---'
INSERT INTO recycling_records (user_id, material, peso_kg, puntos)
VALUES (1, 'Vidrio', 0.5, 5)
RETURNING id, material, peso_kg, puntos, created_at;

\echo ''
\echo '--- Fin pruebas app_writer ---'
