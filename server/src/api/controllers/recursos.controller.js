import * as distritosService from '../../service/distritos.service.js';
import * as estacionesService from '../../service/estaciones.service.js';
import * as contenedoresService from '../../service/contenedores.service.js';
import * as puntosTransporteService from '../../service/transporte.service.js';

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

export const getContenedores = async (_req, res) => {
    res.json(await contenedoresService.getAll());
};

export const getContenedor = async (req, res) => {
    const contenedor = await contenedoresService.getById(req.params.id);
    if (!contenedor) {
        return res.status(404).json({ message: 'Contenedor not found' });
    }
    res.json(contenedor);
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
