const API_BASE = '/api';

/**
 * Envía un log de auditoría al backend
 * @param {Object} logData - Datos del log
 * @param {string} logData.level - INFO | ERROR | WARN
 * @param {string} logData.action - Acción realizada
 * @param {string} [logData.user_id] - ID del usuario
 * @param {Object} [logData.metadata] - Metadatos adicionales
 */
export const sendLog = async (logData) => {
  try {
    const payload = {
      level: logData.level || 'INFO',
      service: 'recycle-module',
      action: logData.action || 'unknown',
      user_id: logData.user_id || 'anonymous',
      metadata: logData.metadata || {},
    };

    const response = await fetch(`${API_BASE}/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error al enviar log:', error);
    throw error;
  }
};
