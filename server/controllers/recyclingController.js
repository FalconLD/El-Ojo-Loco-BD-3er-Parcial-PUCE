import * as recyclingRepo from '../repositories/recyclingRepository.js';
import { safeLog } from '../utils/safeLog.js';

export const registerRecycling = async (req, res) => {
  try {
    const { material, peso_kg } = req.body;
    if (!material || !peso_kg || peso_kg <= 0) {
      return res.status(400).json({ success: false, message: 'Material y peso válido requeridos' });
    }

    const record = await recyclingRepo.create(req.user.id, material, parseFloat(peso_kg));
    const puntos = record.puntos;

    await safeLog({
      level: 'INFO',
      action: 'registro_puntos',
      user_id: String(req.user.id),
      metadata: {
        recordId: String(record.id),
        material,
        peso_kg: parseFloat(peso_kg),
        puntos_obtenidos: puntos,
      },
    });

    res.status(201).json({
      success: true,
      data: {
        record: {
          id: record.id,
          material: record.material,
          peso_kg: parseFloat(record.peso_kg),
          puntos: record.puntos,
          createdAt: record.created_at,
        },
        puntos,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyRecords = async (req, res) => {
  try {
    const rows = await recyclingRepo.findByUserId(req.user.id);
    const records = rows.map((r) => ({
      _id: r.id,
      material: r.material,
      peso_kg: parseFloat(r.peso_kg),
      puntos: r.puntos,
      createdAt: r.created_at,
    }));
    const totalPuntos = records.reduce((sum, r) => sum + r.puntos, 0);

    res.json({
      success: true,
      data: { records, totalPuntos },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
