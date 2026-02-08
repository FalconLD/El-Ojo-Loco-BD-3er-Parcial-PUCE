-- Ejecutar en PostgreSQL para crear las tablas
-- psql -U postgres -d sentinel_recycle -f scripts/init-db.sql

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS recycling_records (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  material VARCHAR(50) NOT NULL CHECK (material IN ('Plástico', 'Papel', 'Vidrio', 'Metal', 'Orgánico')),
  peso_kg DECIMAL(10,2) NOT NULL CHECK (peso_kg > 0),
  puntos INTEGER NOT NULL CHECK (puntos >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_recycling_user ON recycling_records(user_id);
CREATE INDEX IF NOT EXISTS idx_recycling_created ON recycling_records(created_at DESC);
