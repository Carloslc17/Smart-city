import { Router } from 'express';
import { getAccidentes, getAccidentesCalor } from '../controllers/accidentes.controller.js';

const router = Router();

router.get('/', getAccidentes);
router.get('/calor', getAccidentesCalor);

export default router;
