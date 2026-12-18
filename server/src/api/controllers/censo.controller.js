import AppError from '../../utils/AppError.js';
import * as censoService from '../../service/censo.service.js';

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

export const getCenso = async (req, res) => {
    const page = getInteger(req.query, 'page', 1, MAX_PAGE);
    const limit = getInteger(req.query, 'limit', DEFAULT_LIMIT, MAX_LIMIT);
    res.json(await censoService.getAll(page, limit));
};

export const getCensoById = async (req, res) => {
    const censo = await censoService.getById(req.params.id);
    if (!censo) {
        return res.status(404).json({ message: 'Censo not found' });
    }
    res.json(censo);
};
