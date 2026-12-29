import * as contenedoresService from '../../service/contenedores.service.js';
import { getInteger, getString } from '../utils/search.utils.js';

// Convierte los filtros del dashboard al formato usado por el servicio.
function parseContenedoresFilters(query) {
    return {
        tipo: getString(query, 'tipo'),
        distrito: getString(query, 'distrito'),
        calle: getString(query, 'calle'),
    };
}

/* -----------------------
/ Contenedores
--------------------------*/

export const getContenedores = async (req, res) => {
    const filters = parseContenedoresFilters(req.query);
    const page = getInteger(req.query, 'page', 1, 1_000_000);
    const limit = getInteger(req.query, 'limit', 20, 100);
    res.json(await contenedoresService.getAll(filters, page, limit));
};

export const getContenedor = async (req, res) => {
    const contenedor = await contenedoresService.getById(req.params.id);
    if (!contenedor) {
        return res.status(404).json({ message: 'Contenedor not found' });
    }
    res.json(contenedor);
};

export const getContenedoresSummary = async (req, res) => {
    res.json(await contenedoresService.getSummary(parseContenedoresFilters(req.query)));
};

export const getContenedoresFilters = async (_req, res) => {
    res.json(await contenedoresService.getFilterOptions());
};

export const addContenedor = async (req, res) => {
    const contenedor = await contenedoresService.add(req.body);
    res.status(201).json(contenedor);
}

export const updateContenedor = async (req, res) => {
    const contenedor = await contenedoresService.update(req.params.id, req.body);
    if (!contenedor) {
        return res.status(404).json({message: 'Contenedor not found'});
    }
    res.json(contenedor);
}

export const removeContenedor = async (req, res) => {
    const contenedor = await contenedoresService.remove(req.params.id);
    if (!contenedor) {
        return res.status(404).json({message: 'Contenedor not found'});
    }
    res.json(contenedor);
}