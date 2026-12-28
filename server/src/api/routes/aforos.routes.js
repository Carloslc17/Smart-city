import { Router } from 'express';
import { getAforos } from '../controllers/datosUrbanos.controller.js';

const router = Router();

router.get('/', getAforos);

export default router;
