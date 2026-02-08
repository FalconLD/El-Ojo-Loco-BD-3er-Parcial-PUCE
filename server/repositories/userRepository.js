import bcrypt from 'bcryptjs';
import { query } from '../config/pg.js';

export const findByEmail = async (email) => {
  const result = await query(
    'SELECT id, email, password, name, created_at FROM users WHERE LOWER(email) = LOWER($1)',
    [email]
  );
  return result.rows[0] || null;
};

export const findById = async (id) => {
  const result = await query(
    'SELECT id, email, name, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
};

export const create = async (email, password, name) => {
  const hashedPassword = await bcrypt.hash(password, 12);
  const result = await query(
    'INSERT INTO users (email, password, name) VALUES (LOWER($1), $2, $3) RETURNING id, email, name, created_at',
    [email.trim(), hashedPassword, name.trim()]
  );
  return result.rows[0];
};

export const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};
