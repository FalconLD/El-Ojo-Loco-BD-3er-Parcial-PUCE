import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { AuditLog } from '../models/AuditLog.js';

const COLLECTION = 'log_stats_daily';

/**
 * ETL mínimo: agrupa audit_logs por fecha (día), level y action
 * Guarda en log_stats_daily con { date, level, action, count }
 */
async function runEtl() {
  try {
    await connectDB();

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

    console.log(`✅ ETL: ${results.length} registros en ${COLLECTION}`);
  } catch (err) {
    console.error('❌ ETL error:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

runEtl();
