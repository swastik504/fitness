import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import Goal from './models/Goal.js';
import Nutrition from './models/Nutrition.js';
import User from './models/User.js';
import Workout from './models/Workout.js';

dotenv.config();

await connectDB();

await Promise.all([User.deleteMany({}), Workout.deleteMany({}), Nutrition.deleteMany({}), Goal.deleteMany({})]);

const user = await User.create({
  name: 'Demo Athlete',
  email: 'demo@fitforge.test',
  password: 'password123',
  heightCm: 178,
  weightKg: 78,
  dailyCalorieTarget: 2400,
  weeklyWorkoutTarget: 5
});

const now = new Date();
const dated = (offset) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);

await Workout.create([
  {
    user: user._id,
    title: 'Push Strength',
    type: 'strength',
    date: dated(0),
    durationMin: 58,
    caloriesBurned: 420,
    intensity: 'hard',
    exercises: [
      { name: 'Bench Press', muscleGroup: 'Chest', sets: [{ reps: 8, weightKg: 75 }, { reps: 6, weightKg: 82 }] },
      { name: 'Shoulder Press', muscleGroup: 'Shoulders', sets: [{ reps: 10, weightKg: 35 }] }
    ]
  },
  {
    user: user._id,
    title: 'Zone 2 Run',
    type: 'cardio',
    date: dated(2),
    durationMin: 35,
    caloriesBurned: 310,
    intensity: 'moderate',
    exercises: [{ name: 'Treadmill Run', muscleGroup: 'Cardio', sets: [{ durationSec: 2100, distanceKm: 5.2 }] }]
  },
  {
    user: user._id,
    title: 'Mobility Reset',
    type: 'mobility',
    date: dated(4),
    durationMin: 25,
    caloriesBurned: 85,
    intensity: 'easy'
  }
]);

await Nutrition.create([
  { user: user._id, foodName: 'Greek yogurt bowl', mealType: 'breakfast', date: dated(0), calories: 430, protein: 34, carbs: 52, fats: 10 },
  { user: user._id, foodName: 'Chicken rice plate', mealType: 'lunch', date: dated(0), calories: 720, protein: 48, carbs: 82, fats: 18 },
  { user: user._id, foodName: 'Paneer wrap', mealType: 'dinner', date: dated(1), calories: 610, protein: 31, carbs: 58, fats: 24 }
]);

await Goal.create([
  { user: user._id, title: 'Five workouts this week', category: 'workout', metric: 'sessions', targetValue: 5, currentValue: 3, unit: 'workouts', deadline: dated(-5) },
  { user: user._id, title: 'Hit protein target', category: 'nutrition', metric: 'protein', targetValue: 150, currentValue: 113, unit: 'g/day', deadline: dated(-1) },
  { user: user._id, title: 'Cut to 75 kg', category: 'weight', metric: 'body weight', targetValue: 75, currentValue: 78, unit: 'kg', deadline: dated(-60) }
]);

console.log('Seed complete. Login with demo@fitforge.test / password123');
process.exit(0);
