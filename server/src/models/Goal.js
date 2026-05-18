import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['workout', 'nutrition', 'weight', 'habit'],
      default: 'workout'
    },
    metric: { type: String, required: true, trim: true },
    targetValue: { type: Number, required: true, min: 0 },
    currentValue: { type: Number, default: 0, min: 0 },
    unit: { type: String, required: true, trim: true },
    deadline: { type: Date },
    completed: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model('Goal', goalSchema);
