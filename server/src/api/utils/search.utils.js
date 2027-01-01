import AppError from '../../utils/AppError.js';

export const DEFAULT_LIMIT = 50;
export const MAX_LIMIT = 100;
export const MAX_PAGE = 1_000_000;

// Seleccionar campos de un objeto para insertar correctamente el documento en la base de datos
export function pick(body, fields) {
    return Object.fromEntries(
        fields
            .filter((field) => body[field] !== undefined)
            .map((field) => [field, body[field]]),
    );
}

// Objeto JSON invalido o campos obligatorios faltantes
export function requireFields(body, fields) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new AppError('Debes enviar un objeto JSON valido', 400);
    }

    const missing = fields.filter((field) => body[field] === undefined || body[field] === null);
    if (missing.length > 0) {
        throw new AppError(`Faltan campos obligatorios: ${missing.join(', ')}`, 400);
    }
}

export function getString(query, name) {
    const value = query[name];
    if (value === undefined) return undefined;
    if (typeof value !== 'string' || value.trim() === '') {
        throw new AppError(`El parámetro "${name}" debe ser un texto no vacío`, 400);
    }
    return value.trim();
}

export function getInteger(query, name, fallback, maximum = Number.MAX_SAFE_INTEGER) {
    const value = getString(query, name);
    if (value === undefined && fallback !== undefined) return fallback;

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
        throw new AppError(`El parámetro "${name}" debe ser un entero entre 1 y ${maximum}`, 400);
    }
    return parsed;
}

export function getOptionalInteger(query, name) {
    const value = getString(query, name);
    if (value === undefined) return undefined;

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed)) {
        throw new AppError(`El parámetro "${name}" debe ser un entero`, 400);
    }
    return parsed;
}

export function getDate(query, name) {
    const value = getString(query, name);
    if (value === undefined) return undefined;

    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
    if (!match || Number.isNaN(Date.parse(value))) {
        throw new AppError(`El parámetro "${name}" debe ser una fecha ISO válida`, 400);
    }

    const [, year, month, day] = match;
    const calendarDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    if (
        calendarDate.getUTCFullYear() !== Number(year)
        || calendarDate.getUTCMonth() !== Number(month) - 1
        || calendarDate.getUTCDate() !== Number(day)
    ) {
        throw new AppError(`El parámetro "${name}" debe ser una fecha ISO válida`, 400);
    }

    return new Date(value);
}

export function getSearchOptions(query) {
    const desde = getDate(query, 'desde');
    const hasta = getDate(query, 'hasta');
    if (desde && hasta && desde > hasta) {
        throw new AppError('"desde" no puede ser posterior a "hasta"', 400);
    }

    return {
        filters: { desde, hasta },
        page: getInteger(query, 'page', 1, MAX_PAGE),
        limit: getInteger(query, 'limit', DEFAULT_LIMIT, MAX_LIMIT),
    };
}
