import mongoose from 'mongoose';
import { AuditLog } from '../models/AuditLog.js';
import { LogStatsDaily } from '../models/LogStatsDaily.js';

const COLLECTION = 'log_stats_daily';

/**
 * POST /api/etl/daily
 * Ejecuta el ETL: agrupa audit_logs y guarda en log_stats_daily
 */
export const runDailyEtl = async (req, res) => {
  try {
    const pipeline = [
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            level: '$level',
            action: '$action',
          },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          date: '$_id.date',
          level: '$_id.level',
          action: '$_id.action',
          count: 1,
        },
      },
    ];

    const results = await AuditLog.aggregate(pipeline);

    const db = mongoose.connection.db;
    const coll = db.collection(COLLECTION);

    await coll.deleteMany({});
    if (results.length > 0) {
      await coll.insertMany(results);
    }

    res.json({
      success: true,
      message: 'ETL ejecutado correctamente',
      data: { count: results.length },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al ejecutar ETL',
      error: error.message,
    });
  }
};

/**
 * GET /api/analytics/daily
 * Lee log_stats_daily con paginación
 */
export const getDailyStats = async (req, res) => {
  try {
    const { page = 1, limit = 50, date, level, action } = req.query;
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const filter = {};
    if (date) filter.date = date;
    if (level) filter.level = level;
    if (action) filter.action = new RegExp(action, 'i');

    const [data, total] = await Promise.all([
      LogStatsDaily.find(filter)
        .sort({ date: -1, level: 1, action: 1 })
        .skip(skip)
        .limit(parseInt(limit, 10))
        .lean(),
      LogStatsDaily.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        pages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas diarias',
      error: error.message,
    });
  }
};
