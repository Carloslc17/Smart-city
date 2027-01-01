import { Router } from 'express';
import { getCalidadAire, addCalidadAire } from '../controllers/aire.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.get('/', getCalidadAire);
router.post('/', requireAuth, addCalidadAire);

export default router;
