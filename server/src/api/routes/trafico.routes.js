import { Router } from 'express';
import { getTrafico, addTrafico } from '../controllers/trafico.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.get('/', getTrafico);
router.post('/', requireAuth, addTrafico);

export default router;
