-- Procedimiento almacenado para registrar reciclaje
-- Puntos = FLOOR(peso_kg * 10)
-- Usa transacción explícita (BEGIN/COMMIT)
-- psql -U postgres -d sentinel_recycle -f scripts/sp-registrar-reciclaje.sql

CREATE OR REPLACE FUNCTION sp_registrar_reciclaje(
  p_user_id INT,
  p_material TEXT,
  p_peso_kg NUMERIC
)
RETURNS TABLE(id INT, material VARCHAR(50), peso_kg DECIMAL, puntos INT, created_at TIMESTAMP)
LANGUAGE plpgsql
AS $$
DECLARE
  v_material TEXT := TRIM(p_material);
BEGIN
  -- Validar material no null ni vacío
  IF p_material IS NULL OR v_material = '' THEN
    RAISE EXCEPTION 'El material no puede estar vacío';
  END IF;

  -- Validar material dentro del set permitido
  IF v_material NOT IN ('Plástico', 'Papel', 'Vidrio', 'Metal', 'Orgánico') THEN
    RAISE EXCEPTION 'Material "%" no válido. Permitidos: Plástico, Papel, Vidrio, Metal, Orgánico', v_material;
  END IF;

  -- Validar peso_kg no null y mayor que 0
  IF p_peso_kg IS NULL THEN
    RAISE EXCEPTION 'El peso no puede ser nulo';
  END IF;
  IF p_peso_kg <= 0 THEN
    RAISE EXCEPTION 'El peso debe ser mayor que 0';
  END IF;

  RETURN QUERY
  INSERT INTO recycling_records (user_id, material, peso_kg, puntos)
  VALUES (
    p_user_id,
    v_material,
    p_peso_kg,
    FLOOR(p_peso_kg * 10)::INT
  )
  RETURNING
    recycling_records.id,
    recycling_records.material,
    recycling_records.peso_kg,
    recycling_records.puntos,
    recycling_records.created_at;
  -- COMMIT implícito al final exitoso (en función, la transacción la controla el caller)
END;
$$;
