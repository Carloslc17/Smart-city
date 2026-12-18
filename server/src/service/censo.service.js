import Censo from '../models/Censo.js';
import { consultarPagina } from './paginacion.js';

export const getAll = (page, limit) =>
    consultarPagina(Censo, {}, { _id: 1 }, page, limit);

export const getById = (id) => Censo.findById(id).lean();