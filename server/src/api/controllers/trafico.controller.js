import * as traficoService from '../../service/trafico.service.js';
import AppError from '../../utils/AppError.js';
import { getSearchOptions, getString, getOptionalInteger, pick, requireFields } from '../utils/search.utils.js';

const FIELDS = ['ts', 'meta', 'vmed', 'intensidad', 'carga', 'error', 'periodo_integracion', 'ocupacion', 'sensor_id'];
const META_FIELDS = ['idelem', 'tipo_elem'];

/* -----------------------
/ Trafico
--------------------------*/

export const getTrafico = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.idelem = getOptionalInteger(req.query, 'idelem');
    options.filters.tipo_elem = getString(req.query, 'tipo_elem');
    res.json(await traficoService.buscar(options.filters, options.page, options.limit));
};

export const addTrafico = async (req, res) => {
    requireFields(req.body, FIELDS);
    requireFields(req.body.meta, META_FIELDS);

    // Validar campos. Validar timestamp y tipos de datos correctos
    const timestamp = new Date(req.body.ts);
    if (Number.isNaN(timestamp.getTime())) {
        throw new AppError('El campo "ts" debe ser una fecha valida', 400);
    }

    const numericFields = ['vmed', 'intensidad', 'carga', 'periodo_integracion', 'ocupacion'];
    if (numericFields.some((field) => typeof req.body[field] !== 'number' || !Number.isFinite(req.body[field]))) {
        throw new AppError('Los campos de medicion deben ser numericos', 400);
    }
    if (typeof req.body.sensor_id !== 'string' || !req.body.sensor_id.trim()
        || typeof req.body.meta.tipo_elem !== 'string' || !req.body.meta.tipo_elem.trim()
        || typeof req.body.meta.idelem !== 'number') {
        throw new AppError('Los datos del sensor o meta no son válidos', 400);
    }
    if (req.body.ocupacion < 0 || req.body.ocupacion > 100
        || req.body.carga < 0 || req.body.carga > 100) {
        throw new AppError('ocupacion y carga deben estar entre 0 y 100', 400);
    }

    const trafico = pick(req.body, FIELDS);
    trafico.ts = timestamp;
    trafico.meta = pick(req.body.meta, META_FIELDS);
    trafico.usuario_id = req.user._id.toString();

    const created = await traficoService.add(trafico);
    res.status(201).json(created);
}
