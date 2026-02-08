import { AuditLog } from '../models/AuditLog.js';

/**
 * GET /api/alerts
 * Detección proactiva de alertas según reglas configuradas
 */
export const getAlerts = async (req, res) => {
  try {
    const now = new Date();
    const alerts = [];

    // Regla 1: ERROR en últimos 5 min >= 3
    const fiveMinAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const errorCount = await AuditLog.countDocuments({
      level: 'ERROR',
      timestamp: { $gte: fiveMinAgo },
    });
    if (errorCount >= 3) {
      alerts.push({
        id: 'rule_error_5min',
        rule: 'ERROR últimos 5 min',
        message: `${errorCount} errores en los últimos 5 minutos`,
        count: errorCount,
        threshold: 3,
        windowMinutes: 5,
        severity: 'high',
      });
    }

    // Regla 2: login_failed en últimos 10 min >= 5
    const tenMinAgo = new Date(now.getTime() - 10 * 60 * 1000);
    const loginFailedCount = await AuditLog.countDocuments({
      action: { $regex: /login_failed/i },
      timestamp: { $gte: tenMinAgo },
    });
    if (loginFailedCount >= 5) {
      alerts.push({
        id: 'rule_login_failed_10min',
        rule: 'login_failed últimos 10 min',
        message: `${loginFailedCount} intentos de login fallidos en los últimos 10 minutos`,
        count: loginFailedCount,
        threshold: 5,
        windowMinutes: 10,
        severity: 'medium',
      });
    }

    res.json({
      success: true,
      data: {
        alerts,
        generatedAt: now.toISOString(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener alertas',
      error: error.message,
    });
  }
};
