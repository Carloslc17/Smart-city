import { Router } from 'express';
import {
    getContenedores, getContenedor, getContenedoresSummary, getContenedoresFilters, addContenedor, updateContenedor, removeContenedor,
} from '../controllers/contenedores.controller.js';

const router = Router();

router.get('/', getContenedores);
router.get('/summary', getContenedoresSummary);
router.get('/filtros', getContenedoresFilters);
router.get('/:id', getContenedor);
router.post('/', addContenedor);
router.put('/:id', updateContenedor);
router.delete('/:id', removeContenedor);

export default router;
