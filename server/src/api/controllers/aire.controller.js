import * as aireService from '../../service/aire.service.js';
import AppError from '../../utils/AppError.js';
import { getSearchOptions, getString, getOptionalInteger, pick, requireFields } from '../utils/search.utils.js';

const FIELDS = ['ts', 'meta', 'valor', 'sensor_id'];
const META_FIELDS = ['estacion_id', 'magnitud', 'magnitud_cod', 'tecnica'];

/* -----------------------
/ Calidad del aire
--------------------------*/

export const getCalidadAire = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.estacion_id = getString(req.query, 'estacion_id');
    options.filters.magnitud = getString(req.query, 'magnitud');
    options.filters.magnitud_cod = getOptionalInteger(req.query, 'magnitud_cod');
    res.json(await aireService.buscar(options.filters, options.page, options.limit));
};

export const addCalidadAire = async (req, res) => {
    requireFields(req.body, FIELDS);
    requireFields(req.body.meta, META_FIELDS);

    // Validar campos. Validar timestamp y tipos de datos correctos
    const timestamp = new Date(req.body.ts);
    if (Number.isNaN(timestamp.getTime())) {
        throw new AppError('El campo "ts" debe ser una fecha valida', 400);
    }
    if (typeof req.body.valor !== 'number' || !Number.isFinite(req.body.valor)) {
        throw new AppError('El campo "valor" debe ser numerico', 400);
    }
    if (typeof req.body.sensor_id !== 'string' || !req.body.sensor_id.trim()) {
        throw new AppError('El campo "sensor_id" debe ser texto no vacío', 400);
    }
    if (typeof req.body.meta.estacion_id !== 'string' || !req.body.meta.estacion_id.trim()
        || typeof req.body.meta.magnitud !== 'string' || !req.body.meta.magnitud.trim()
        || typeof req.body.meta.tecnica !== 'string' || !req.body.meta.tecnica.trim()
        || typeof req.body.meta.magnitud_cod !== 'number') {
        throw new AppError('Los datos de meta no son válidos', 400);
    }

    const calidadAire = pick(req.body, FIELDS);
    calidadAire.ts = timestamp;
    calidadAire.meta = pick(req.body.meta, META_FIELDS);
    calidadAire.usuario_id = req.user._id.toString();

    const created = await aireService.add(calidadAire);
    res.status(201).json(created);
}
