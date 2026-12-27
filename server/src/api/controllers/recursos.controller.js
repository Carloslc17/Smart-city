import * as distritosService from '../../service/distritos.service.js';
import * as estacionesService from '../../service/estaciones.service.js';
import * as contenedoresService from '../../service/contenedores.service.js';
import * as puntosTransporteService from '../../service/transporte.service.js';
import AppError from '../../utils/AppError.js';

// Valida los parámetros de texto que llegan por query string.
function getString(query, name) {
    const value = query[name];
    if (value === undefined) return undefined;
    if (typeof value !== 'string' || value.trim() === '') {
        throw new AppError(`El parámetro "${name}" debe ser un texto no vacío`, 400);
    }
    return value.trim();
}

// Convierte y valida page/limit; los valores por defecto mantienen la paginación segura.
function getInteger(query, name, fallback, maximum) {
    const value = getString(query, name);
    if (value === undefined) return fallback;

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
        throw new AppError(`El parámetro "${name}" debe ser un entero entre 1 y ${maximum}`, 400);
    }
    return parsed;
}

// Convierte y valida el código opcional de distrito.
function getOptionalInteger(query, name) {
    const value = getString(query, name);
    if (value === undefined) return undefined;

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
        throw new AppError(`El parámetro "${name}" debe ser un entero mayor o igual que 1`, 400);
    }
    return parsed;
}

// Convierte los filtros del dashboard al formato usado por el servicio.
function parseContenedoresFilters(query) {
    return {
        tipo: getString(query, 'tipo'),
        distrito_cod: getOptionalInteger(query, 'distrito_cod'),
        calle: getString(query, 'calle'),
    };
}

/* -----------------------
/ Distritos
--------------------------*/

export const getDistritos = async (_req, res) => {
    res.json(await distritosService.getAll());
};

export const getDistrito = async (req, res) => {
    const distrito = await distritosService.getById(req.params.id);
    if (!distrito) {
        return res.status(404).json({ message: 'Distrito not found' });
    }
    res.json(distrito);
};

/* -----------------------
/ Estaciones
--------------------------*/

export const getEstaciones = async (_req, res) => {
    res.json(await estacionesService.getAll());
};

export const getEstacion = async (req, res) => {
    const estacion = await estacionesService.getById(req.params.id);
    if (!estacion) {
        return res.status(404).json({ message: 'Estacion not found' });
    }
    res.json(estacion);
};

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

/* -----------------------
/ Puntos de transporte
--------------------------*/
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

export const getPuntosTransporte = async (req, res) => {
    const { modo, bbox, limit } = req.query;
    if (modo !== undefined && (typeof modo !== 'string' || !modo.trim())) {
        return res.status(400).json({ message: 'El modo de transporte debe ser un texto.' });
    }

    const maxResults = limit === undefined ? undefined : Number(limit);
    if (limit !== undefined && (
        typeof limit !== 'string'
        || !Number.isInteger(maxResults)
        || maxResults < 1
        || maxResults > 1000
    )) {
        return res.status(400).json({ message: 'limit debe ser un entero entre 1 y 1000.' });
    }

    let bounds;
    if (bbox !== undefined) {
        const parts = typeof bbox === 'string' ? bbox.split(',') : [];
        bounds = parts.map(Number);
        const [west, south, east, north] = bounds;
        if (
            bounds.length !== 4
            || parts.some((part) => !part.trim())
            || !bounds.every(Number.isFinite)
            || west < -180 || east > 180 || south < -90 || north > 90
            || west >= east || south >= north
        ) {
            return res.status(400).json({ message: 'bbox debe tener el formato oeste,sur,este,norte.' });
        }
    }

    res.json(await puntosTransporteService.getAll({ modo: modo?.trim(), bounds, limit: maxResults }));
};

export const getPuntoTransporte = async (req, res) => {
    const puntoTransporte = await puntosTransporteService.getById(req.params.id);
    if (!puntoTransporte) {
        return res.status(404).json({ message: 'Punto de transporte not found' });
    }
    res.json(puntoTransporte);
};

/* -----------------------
/ Censo 
--------------------------*/

export const getCenso = async (_req, res) => {
    res.json(await censoService.getAll());
};

export const getCensoById = async (req, res) => {
    const censo = await censoService.getById(req.params.id);
    if (!censo) {
        return res.status(404).json({ message: 'Censo not found' });
    }   
}