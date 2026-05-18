import Workout from '../models/Workout.js';

export async function listWorkouts(req, res, next) {
  try {
    const workouts = await Workout.find({ user: req.user._id }).sort({ date: -1 });
    res.json({ workouts });
  } catch (error) {
    next(error);
  }
}

export async function createWorkout(req, res, next) {
  try {
    const workout = await Workout.create({ ...req.body, user: req.user._id });
    res.status(201).json({ workout });
  } catch (error) {
    next(error);
  }
}

export async function updateWorkout(req, res, next) {
  try {
    const workout = await Workout.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!workout) return res.status(404).json({ message: 'Workout not found' });
    res.json({ workout });
  } catch (error) {
    next(error);
  }
}

export async function deleteWorkout(req, res, next) {
  try {
    const workout = await Workout.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!workout) return res.status(404).json({ message: 'Workout not found' });
    res.json({ message: 'Workout deleted' });
  } catch (error) {
    next(error);
  }
}
