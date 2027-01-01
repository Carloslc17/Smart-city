import * as aforosService from '../../service/aforos.service.js';
import AppError from '../../utils/AppError.js';
import { getSearchOptions, getString, pick, requireFields } from '../utils/search.utils.js';

const FIELDS = ['ts', 'meta', 'conteo', 'sensor_id'];
const META_FIELDS = ['estacion_id', 'modo'];

/* -----------------------
/ Aforos
--------------------------*/

export const getAforos = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.estacion_id = getString(req.query, 'estacion_id');
    options.filters.modo = getString(req.query, 'modo');
    res.json(await aforosService.buscar(options.filters, options.page, options.limit));
};

export const getAforosPorHora = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.estacion_id = getString(req.query, 'estacion_id');
    options.filters.modo = getString(req.query, 'modo');
    res.json(await aforosService.buscarPromedioPorHora(options.filters));
};

export const addAforo = async (req, res) => {
    requireFields(req.body, FIELDS);
    requireFields(req.body.meta, META_FIELDS);

    // Validar campos. Validar timestamp y tipos de datos correctos
    const timestamp = new Date(req.body.ts);
    if (Number.isNaN(timestamp.getTime())) {
        throw new AppError('El campo "ts" debe ser una fecha valida', 400);
    }
    if (typeof req.body.conteo !== 'number' || !Number.isFinite(req.body.conteo) || req.body.conteo < 0) {
        throw new AppError('El campo "conteo" debe ser un numero no negativo', 400);
    }
    if (typeof req.body.sensor_id !== 'string' || !req.body.sensor_id.trim()
        || typeof req.body.meta.estacion_id !== 'string' || !req.body.meta.estacion_id.trim()
        || typeof req.body.meta.modo !== 'string' || !req.body.meta.modo.trim()) {
        throw new AppError('Los datos del sensor o meta no son válidos', 400);
    }

    const aforo = pick(req.body, FIELDS);
    aforo.ts = timestamp;
    aforo.meta = pick(req.body.meta, META_FIELDS);
    aforo.usuario_id = req.user._id.toString();

    const created = await aforosService.add(aforo);
    res.status(201).json(created);
}