import mongoose from 'mongoose';

/**
 * Schema de AuditLog para trazabilidad y observabilidad
 * Optimizado para consumo posterior en Grafana
 */
const auditLogSchema = new mongoose.Schema(
  {
    timestamp: {
      type: Date,
      default: Date.now,
      required: true,
      index: true,
    },
    level: {
      type: String,
      enum: ['INFO', 'ERROR', 'WARN'],
      required: true,
      index: true,
    },
    service: {
      type: String,
      default: 'recycle-module',
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    user_id: {
      type: String,
      default: 'anonymous',
      index: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: false,
    collection: 'audit_logs',
  }
);

// Índices compuestos para consultas eficientes en Grafana
auditLogSchema.index({ timestamp: -1, level: 1 });
auditLogSchema.index({ service: 1, action: 1 });
auditLogSchema.index({ user_id: 1, timestamp: -1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
