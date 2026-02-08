import mongoose from 'mongoose';
import { AuditLog } from '../models/AuditLog.js';

export const safeLog = async (data) => {
  if (mongoose.connection.readyState !== 1) return;
  try {
    await AuditLog.create(data);
  } catch {}
};
