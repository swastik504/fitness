import Goal from '../models/Goal.js';

export async function listGoals(req, res, next) {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({ completed: 1, deadline: 1 });
    res.json({ goals });
  } catch (error) {
    next(error);
  }
}

export async function createGoal(req, res, next) {
  try {
    const goal = await Goal.create({ ...req.body, user: req.user._id });
    res.status(201).json({ goal });
  } catch (error) {
    next(error);
  }
}

export async function updateGoal(req, res, next) {
  try {
    const nextGoal = { ...req.body };
    if (Number(nextGoal.currentValue) >= Number(nextGoal.targetValue)) {
      nextGoal.completed = true;
    }

    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      nextGoal,
      { new: true, runValidators: true }
    );

    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    res.json({ goal });
  } catch (error) {
    next(error);
  }
}

export async function deleteGoal(req, res, next) {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    res.json({ message: 'Goal deleted' });
  } catch (error) {
    next(error);
  }
}
