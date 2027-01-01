import { Router } from 'express';
import { getAforos, getAforosPorHora, addAforo } from '../controllers/aforo.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.get('/',  getAforos);
router.get('/por-hora', getAforosPorHora);
router.post('/', requireAuth, addAforo);

export default router;
