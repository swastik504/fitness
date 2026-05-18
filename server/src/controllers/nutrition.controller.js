import Nutrition from '../models/Nutrition.js';

export async function listNutrition(req, res, next) {
  try {
    const nutrition = await Nutrition.find({ user: req.user._id }).sort({ date: -1 });
    res.json({ nutrition });
  } catch (error) {
    next(error);
  }
}

export async function createNutrition(req, res, next) {
  try {
    const nutrition = await Nutrition.create({ ...req.body, user: req.user._id });
    res.status(201).json({ nutrition });
  } catch (error) {
    next(error);
  }
}

export async function updateNutrition(req, res, next) {
  try {
    const nutrition = await Nutrition.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!nutrition) return res.status(404).json({ message: 'Nutrition entry not found' });
    res.json({ nutrition });
  } catch (error) {
    next(error);
  }
}

export async function deleteNutrition(req, res, next) {
  try {
    const nutrition = await Nutrition.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!nutrition) return res.status(404).json({ message: 'Nutrition entry not found' });
    res.json({ message: 'Nutrition entry deleted' });
  } catch (error) {
    next(error);
  }
}
