import 'dotenv/config';
import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sentinel_recycle',
});

const SCRIPTS = [
  'init-db.sql',
  'sp-registrar-reciclaje.sql',
  'audit-recycling-trigger.sql',
  'roles.sql',
  'setup_test_users.sql',
];

function loadSql(filename) {
  const sql = readFileSync(join(__dirname, filename), 'utf8');
  return sql.split('\n').filter((line) => !/^\s*\\/.test(line.trim())).join('\n');
}

async function run() {
  for (const filename of SCRIPTS) {
    const sql = loadSql(filename);
    await pool.query(sql);
  }
  console.log('✅ db:init completado (tablas, SP, trigger, roles, usuarios de prueba)');
  process.exit(0);
}

run().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
