import { Router } from 'express';
import { getMultas, getMulta } from '../controllers/recursos.controller.js';

const router = Router();

router.get('/', getMultas);
router.get('/:id', getMulta);

export default router;
