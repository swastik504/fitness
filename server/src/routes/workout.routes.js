import { Router } from 'express';
import {
  createWorkout,
  deleteWorkout,
  listWorkouts,
  updateWorkout
} from '../controllers/workout.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.route('/').get(listWorkouts).post(createWorkout);
router.route('/:id').put(updateWorkout).delete(deleteWorkout);

export default router;
