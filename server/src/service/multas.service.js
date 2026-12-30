import Multa from '../models/Multa.js';
import { consultarPagina } from './paginacion.js';

/** Obtiene una multa por identificador. */
export const getById = (id) => Multa.findById(id).lean();

/**
 * Busca multas según fecha de denuncia y calificación.
 * Filtros por fecha (desde-hasta) y calificacion.
 */
export function buscar(filters, page, limit) {
    const filtro = {};

    if (filters.desde || filters.hasta) {
        filtro.fecha_denuncia = {};
        if (filters.desde) {
            filtro.fecha_denuncia.$gte = filters.desde;
        }
        if (filters.hasta) {
            filtro.fecha_denuncia.$lte = filters.hasta;
        }
    }

    if (filters.calificacion) {
        filtro.calificacion = filters.calificacion;
    }

    return consultarPagina(Multa, filtro, { fecha_denuncia: 1, _id: 1 }, page, limit);
}
