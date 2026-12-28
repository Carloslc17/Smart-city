import { Router } from 'express';
import { getPatinetesByProvider } from '../controllers/patinetes.controller.js';

const router = Router();

router.get('/proveedores', getPatinetesByProvider);

export default router;
