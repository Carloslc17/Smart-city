import PuntoTransporte from '../models/PuntoTransporte.js';

export function getAll({ modo, bounds } = {}) {
    const filter = {};
    if (modo) filter.modo = modo;
    if (bounds) {
        const [west, south, east, north] = bounds;
        filter['location.type'] = 'Point';
        filter['location.coordinates.0'] = { $gte: west, $lte: east };
        filter['location.coordinates.1'] = { $gte: south, $lte: north };
    }
    return PuntoTransporte.find(filter).sort({ _id: 1 }).lean();
}
export const getById = (id) => PuntoTransporte.findById(id).lean();
