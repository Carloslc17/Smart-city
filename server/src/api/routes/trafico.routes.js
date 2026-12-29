import { Router } from 'express';
import { getTrafico } from '../controllers/trafico.controller.js';

const router = Router();

router.get('/', getTrafico);

export default router;
