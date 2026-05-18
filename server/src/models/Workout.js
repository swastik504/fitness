import mongoose from 'mongoose';

const setSchema = new mongoose.Schema(
  {
    reps: { type: Number, min: 0 },
    weightKg: { type: Number, min: 0 },
    durationSec: { type: Number, min: 0 },
    distanceKm: { type: Number, min: 0 }
  },
  { _id: false }
);

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    muscleGroup: { type: String, trim: true },
    sets: [setSchema]
  },
  { _id: false }
);

const workoutSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['strength', 'cardio', 'mobility', 'sport', 'recovery'],
      default: 'strength'
    },
    date: { type: Date, default: Date.now, index: true },
    durationMin: { type: Number, required: true, min: 1 },
    caloriesBurned: { type: Number, default: 0, min: 0 },
    intensity: { type: String, enum: ['easy', 'moderate', 'hard'], default: 'moderate' },
    notes: { type: String, trim: true, maxlength: 1000 },
    exercises: [exerciseSchema]
  },
  { timestamps: true }
);

export default mongoose.model('Workout', workoutSchema);
