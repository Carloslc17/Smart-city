import AppError from '../../utils/AppError.js';
import * as censoService from '../../service/censo.service.js';

/* -----------------------
/ Censo
--------------------------*/

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;
const MAX_PAGE = 1_000_000;

function getInteger(query, name, fallback, maximum) {
    const value = query[name];
    if (value === undefined) return fallback;

    const parsed = Number(value);
    if (
        typeof value !== 'string'
        || value.trim() === ''
        || !Number.isSafeInteger(parsed)
        || parsed < 1
        || parsed > maximum
    ) {
        throw new AppError(`El parámetro "${name}" debe ser un entero entre 1 y ${maximum}`, 400);
    }

    return parsed;
}

function getOptionalInteger(query, name, minimum) {
    const value = query[name];
    if (value === undefined) return undefined;

    const parsed = Number(value);
    if (
        typeof value !== 'string'
        || value.trim() === ''
        || !Number.isSafeInteger(parsed)
        || parsed < minimum
    ) {
        throw new AppError(`El parámetro "${name}" debe ser un entero mayor o igual que ${minimum}`, 400);
    }

    return parsed;
}

function getDate(query, name) {
    const value = query[name];
    if (value === undefined) return undefined;

    const match = typeof value === 'string'
        ? value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
        : null;
    if (!match || Number.isNaN(Date.parse(value))) {
        throw new AppError(`El parámetro "${name}" debe ser una fecha válida`, 400);
    }

    const [, year, month, day] = match;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    if (
        date.getUTCFullYear() !== Number(year)
        || date.getUTCMonth() !== Number(month) - 1
        || date.getUTCDate() !== Number(day)
    ) {
        throw new AppError(`El parámetro "${name}" debe ser una fecha válida`, 400);
    }

    return date;
}

export const getCenso = async (req, res) => {
    const page = getInteger(req.query, 'page', 1, MAX_PAGE);
    const limit = getInteger(req.query, 'limit', DEFAULT_LIMIT, MAX_LIMIT);
    const filters = {
        fecha: getDate(req.query, 'fecha'),
        distrito_cod: getOptionalInteger(req.query, 'distrito_cod', 1),
        poblacion_min: getOptionalInteger(req.query, 'poblacion_min', 0),
    };
    res.json(await censoService.getAll(page, limit, filters));
};

export const getCensoById = async (req, res) => {
    const censo = await censoService.getById(req.params.id);
    if (!censo) {
        return res.status(404).json({ message: 'Censo not found' });
    }
    res.json(censo);
};
