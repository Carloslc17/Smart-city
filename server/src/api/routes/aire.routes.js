import { Router } from 'express';
import { getCalidadAire } from '../controllers/aire.controller.js';

const router = Router();

router.get('/', getCalidadAire);

export default router;
