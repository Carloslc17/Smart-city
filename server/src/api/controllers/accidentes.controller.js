import * as accidentesService from '../../service/accidentes.service.js';
import { getSearchOptions, getString, getOptionalInteger, getDate } from '../utils/search.utils.js';
import AppError from '../../utils/AppError.js';

// Filtros accidentes: distrito, codigo distrito, tipo de accidente y gravedad maxima
export const getAccidentes = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.distrito = getString(req.query, 'distrito');
    options.filters.distrito_cod = getOptionalInteger(req.query, 'distrito_cod');
    options.filters.tipo_accidente = getString(req.query, 'tipo_accidente');
    options.filters.gravedad_max = getString(req.query, 'gravedad_max');
    res.json(await accidentesService.buscar(options.filters, options.page, options.limit));
};

export const getAccidentesCalor = async (req, res) => {
    const desde = getDate(req.query, 'desde');
    let hasta = getDate(req.query, 'hasta');
    if (!desde || !hasta) {
        throw new AppError('Indica las fechas desde y hasta.', 400);
    }

    const dayInMs = 86_400_000;
    if (req.query.hasta.length === 10) hasta = new Date(hasta.getTime() + dayInMs - 1);
    if (desde > hasta || hasta - desde >= 366 * dayInMs) {
        throw new AppError('Indica un periodo válido de hasta 366 días.', 400);
    }

    res.json({ points: await accidentesService.buscarPuntosCalor(desde, hasta) });
};