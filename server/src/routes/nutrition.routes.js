import { Router } from 'express';
import {
  createNutrition,
  deleteNutrition,
  listNutrition,
  updateNutrition
} from '../controllers/nutrition.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.route('/').get(listNutrition).post(createNutrition);
router.route('/:id').put(updateNutrition).delete(deleteNutrition);

export default router;
