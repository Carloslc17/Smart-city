import { Router } from 'express';
import { getAforos, getAforosPorHora } from '../controllers/datosUrbanos.controller.js';

const router = Router();

router.get('/', getAforos);
router.get('/por-hora', getAforosPorHora);

export default router;
