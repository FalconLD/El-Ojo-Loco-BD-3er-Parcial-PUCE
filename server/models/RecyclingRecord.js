import mongoose from 'mongoose';

const recyclingRecordSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    material: {
      type: String,
      required: true,
      enum: ['Plástico', 'Papel', 'Vidrio', 'Metal', 'Orgánico'],
    },
    peso_kg: {
      type: Number,
      required: true,
      min: 0.1,
    },
    puntos: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

recyclingRecordSchema.index({ user: 1, createdAt: -1 });

export const RecyclingRecord = mongoose.model('RecyclingRecord', recyclingRecordSchema);
