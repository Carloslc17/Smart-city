import AforoRegistro from '../models/AforoRegistro.js';
import { consultarPagina } from './paginacion.js';

export function buscar(filters, page, limit) {
    const filtro = {};

    if (filters.desde || filters.hasta) {
        filtro.ts = {};
        if (filters.desde) {
            filtro.ts.$gte = filters.desde;
        }
        if (filters.hasta) {
            filtro.ts.$lte = filters.hasta;
        }
    }

    if (filters.estacion_id) {
        filtro['meta.estacion_id'] = filters.estacion_id;
    }

    if (filters.modo) {
        filtro['meta.modo'] = filters.modo;
    }

    return consultarPagina(AforoRegistro, filtro, { ts: 1, _id: 1 }, page, limit);
}
