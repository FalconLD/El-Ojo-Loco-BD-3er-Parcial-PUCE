import mongoose from 'mongoose';

/**
 * Estadísticas diarias de logs (ETL)
 * { date, level, action, count }
 */
const logStatsDailySchema = new mongoose.Schema(
  {
    date: { type: String, required: true, index: true },
    level: { type: String, required: true, index: true },
    action: { type: String, required: true, index: true },
    count: { type: Number, required: true },
  },
  { collection: 'log_stats_daily', timestamps: false }
);

logStatsDailySchema.index({ date: -1 });
logStatsDailySchema.index({ date: 1, level: 1, action: 1 });

export const LogStatsDaily = mongoose.model('LogStatsDaily', logStatsDailySchema);
