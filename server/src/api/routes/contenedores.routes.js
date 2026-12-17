import { Router } from 'express';
import { getContenedores, getContenedor, addContenedor, updateContenedor, removeContenedor } from '../controllers/recursos.controller.js';

const router = Router();

router.get('/', getContenedores);
router.get('/:id', getContenedor);
router.post('/', addContenedor);
router.put('/:id', updateContenedor);
router.delete('/:id', removeContenedor);

export default router;
