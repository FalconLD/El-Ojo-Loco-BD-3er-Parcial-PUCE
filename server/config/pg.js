import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sentinel_recycle',
});

pool.on('error', (err) => {
  console.error('Error inesperado en cliente PostgreSQL:', err);
});

export const query = (text, params) => pool.query(text, params);

export const connectPG = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ PostgreSQL conectado correctamente');
    client.release();
  } catch (err) {
    console.error('❌ Error al conectar a PostgreSQL:', err.message);
    process.exit(1);
  }
};

export default pool;
