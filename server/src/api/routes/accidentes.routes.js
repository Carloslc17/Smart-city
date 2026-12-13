import { Router } from 'express';
import { getAccidentes, getAccidentesCalor } from '../controllers/datosUrbanos.controller.js';

const router = Router();

router.get('/', getAccidentes);
router.get('/calor', getAccidentesCalor);

export default router;
