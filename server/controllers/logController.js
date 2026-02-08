import { AuditLog } from '../models/AuditLog.js';

/**
 * Controlador para gestión de logs de auditoría
 */

/**
 * Recibe y almacena un log de auditoría
 * POST /api/logs
 */
export const createLog = async (req, res) => {
  try {
    const { timestamp, level, service, action, user_id, metadata } = req.body;

    const logData = {
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      level: level || 'INFO',
      service: service || 'recycle-module',
      action: action || 'unknown',
      user_id: user_id || 'anonymous',
      metadata: metadata || {},
    };

    const log = new AuditLog(logData);
    await log.save();

    res.status(201).json({
      success: true,
      message: 'Log registrado correctamente',
      data: {
        id: log._id,
        timestamp: log.timestamp,
        level: log.level,
        action: log.action,
      },
    });
  } catch (error) {
    console.error('Error al crear log:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar el log',
      error: error.message,
    });
  }
};

/**
 * Recibe múltiples logs en batch
 * POST /api/logs/batch
 */
export const createLogsBatch = async (req, res) => {
  try {
    const { logs } = req.body;

    if (!Array.isArray(logs) || logs.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere un array de logs',
      });
    }

    const logsToInsert = logs.map((log) => ({
      timestamp: log.timestamp ? new Date(log.timestamp) : new Date(),
      level: log.level || 'INFO',
      service: log.service || 'recycle-module',
      action: log.action || 'unknown',
      user_id: log.user_id || 'anonymous',
      metadata: log.metadata || {},
    }));

    const insertedLogs = await AuditLog.insertMany(logsToInsert);

    res.status(201).json({
      success: true,
      message: `${insertedLogs.length} logs registrados correctamente`,
      count: insertedLogs.length,
    });
  } catch (error) {
    console.error('Error al crear logs en batch:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar los logs',
      error: error.message,
    });
  }
};

/**
 * Obtiene logs con filtros opcionales
 * GET /api/logs?level=ERROR&limit=50&skip=0
 */
export const getLogs = async (req, res) => {
  try {
    const { level, service, action, user_id, startDate, endDate, limit = 100, skip = 0 } = req.query;

    const filter = {};

    if (level) filter.level = level;
    if (service) filter.service = service;
    if (action) filter.action = new RegExp(action, 'i');
    if (user_id) filter.user_id = user_id;

    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const logs = await AuditLog.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit, 10))
      .skip(parseInt(skip, 10))
      .lean();

    const total = await AuditLog.countDocuments(filter);

    res.json({
      success: true,
      data: logs,
      pagination: {
        total,
        limit: parseInt(limit, 10),
        skip: parseInt(skip, 10),
      },
    });
  } catch (error) {
    console.error('Error al obtener logs:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los logs',
      error: error.message,
    });
  }
};

/**
 * Estadísticas de logs para dashboards (estilo Grafana)
 * GET /api/logs/stats?startDate=&endDate=
 */
export const getLogsStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = {};
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const [byLevel, byAction, total] = await Promise.all([
      AuditLog.aggregate([{ $match: filter }, { $group: { _id: '$level', count: { $sum: 1 } } }]),
      AuditLog.aggregate([{ $match: filter }, { $group: { _id: '$action', count: { $sum: 1 } } }]),
      AuditLog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        byLevel: Object.fromEntries(byLevel.map((x) => [x._id, x.count])),
        byAction: byAction.map((x) => ({ action: x._id, count: x.count })),
        total,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Health check del servicio
 * GET /api/health
 */
export const healthCheck = async (req, res) => {
  try {
    const mongoose = (await import('mongoose')).default;
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

    res.json({
      success: true,
      service: 'sentinel-recycle-server',
      timestamp: new Date().toISOString(),
      database: dbStatus,
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Service unavailable',
      error: error.message,
    });
  }
};
