import 'dotenv/config';
import pg from 'pg';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sentinel_recycle',
});

async function clearPostgres() {
  await pool.query('TRUNCATE audit_recycling RESTART IDENTITY');
  await pool.query('TRUNCATE users RESTART IDENTITY CASCADE');
  console.log('✅ PostgreSQL: datos borrados');
}

async function clearMongo() {
  await connectDB();
  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  const names = collections.map((c) => c.name).filter((n) => ['audit_logs', 'log_stats_daily'].includes(n));
  for (const name of names) {
    await db.collection(name).deleteMany({});
  }
  console.log('✅ MongoDB: datos borrados');
  await mongoose.disconnect();
}

async function run() {
  try {
    await clearPostgres();
    await clearMongo();
    console.log('✅ Bases de datos limpias');
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

run();
