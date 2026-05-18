import { Router } from 'express';
import { charts, summary } from '../controllers/progress.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/summary', summary);
router.get('/charts', charts);

export default router;
