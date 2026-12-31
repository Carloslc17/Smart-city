import { Router } from 'express';
import { getAforos, getAforosPorHora } from '../controllers/aforo.controller.js';

const router = Router();

router.get('/', getAforos);
router.get('/por-hora', getAforosPorHora);

export default router;
