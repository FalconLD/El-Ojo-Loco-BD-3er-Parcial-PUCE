import { query } from '../config/pg.js';

const MATERIALES = ['Plástico', 'Papel', 'Vidrio', 'Metal', 'Orgánico'];

export const create = async (userId, material, pesoKg) => {
  if (!MATERIALES.includes(material)) {
    throw new Error('Material no válido');
  }
  const result = await query(
    'SELECT * FROM sp_registrar_reciclaje($1, $2, $3)',
    [userId, material, parseFloat(pesoKg)]
  );
  return result.rows[0];
};

export const findByUserId = async (userId) => {
  const result = await query(
    'SELECT id, user_id, material, peso_kg, puntos, created_at FROM recycling_records WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
};
