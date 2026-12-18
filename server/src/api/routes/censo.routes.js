import { Router } from 'express';
import { getCenso, getCensoById } from '../controllers/censo.controller.js';

const router = Router();

router.get('/', getCenso);
router.get('/:id', getCensoById);

export default router;