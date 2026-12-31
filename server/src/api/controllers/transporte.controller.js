import * as puntosTransporteService from '../../service/transporte.service.js';

/* -----------------------
/ Puntos de transporte
--------------------------*/

export const getPuntosTransporte = async (req, res) => {
    const { modo, bbox, limit } = req.query;

    // Validacion de tipo de transporte
    if (modo !== undefined && (typeof modo !== 'string' || !modo.trim())) {
        return res.status(400).json({ message: 'El modo de transporte debe ser un texto.' });
    }

    const maxResults = limit === undefined ? undefined : Number(limit);

    // Validacion de limite de resultados
    if (limit !== undefined && ( typeof limit !== 'string'
        || !Number.isInteger(maxResults)
        || maxResults < 1
        || maxResults > 1000
    )) {
        return res.status(400).json({ message: 'limit debe ser un entero entre 1 y 1000.' });
    }

    let bounds;

    // Validacion de rectangulo delimitador (oeste,sur,este,norte)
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