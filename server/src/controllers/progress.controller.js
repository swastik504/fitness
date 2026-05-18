import Goal from '../models/Goal.js';
import Nutrition from '../models/Nutrition.js';
import Workout from '../models/Workout.js';

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return date;
};

export async function summary(req, res, next) {
  try {
    const since = daysAgo(7);
    const [workoutStats, nutritionStats, goals] = await Promise.all([
      Workout.aggregate([
        { $match: { user: req.user._id, date: { $gte: since } } },
        {
          $group: {
            _id: null,
            sessions: { $sum: 1 },
            minutes: { $sum: '$durationMin' },
            caloriesBurned: { $sum: '$caloriesBurned' }
          }
        }
      ]),
      Nutrition.aggregate([
        { $match: { user: req.user._id, date: { $gte: since } } },
        {
          $group: {
            _id: null,
            calories: { $sum: '$calories' },
            protein: { $sum: '$protein' },
            carbs: { $sum: '$carbs' },
            fats: { $sum: '$fats' }
          }
        }
      ]),
      Goal.find({ user: req.user._id }).lean()
    ]);

    const workout = workoutStats[0] || { sessions: 0, minutes: 0, caloriesBurned: 0 };
    const nutrition = nutritionStats[0] || { calories: 0, protein: 0, carbs: 0, fats: 0 };
    const activeGoals = goals.filter((goal) => !goal.completed);
    const goalProgress = goals.length
      ? Math.round((goals.filter((goal) => goal.completed).length / goals.length) * 100)
      : 0;

    res.json({
      workout,
      nutrition,
      activeGoals: activeGoals.length,
      goalProgress,
      weeklyWorkoutTarget: req.user.weeklyWorkoutTarget,
      dailyCalorieTarget: req.user.dailyCalorieTarget
    });
  } catch (error) {
    next(error);
  }
}

export async function charts(req, res, next) {
  try {
    const since = daysAgo(13);
    const [workouts, nutrition] = await Promise.all([
      Workout.aggregate([
        { $match: { user: req.user._id, date: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            minutes: { $sum: '$durationMin' },
            caloriesBurned: { $sum: '$caloriesBurned' },
            sessions: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Nutrition.aggregate([
        { $match: { user: req.user._id, date: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            calories: { $sum: '$calories' },
            protein: { $sum: '$protein' },
            carbs: { $sum: '$carbs' },
            fats: { $sum: '$fats' }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({ workouts, nutrition });
  } catch (error) {
    next(error);
  }
}
