import PuntoTransporte from '../models/PuntoTransporte.js';

export function getAll({ modo, bounds, limit } = {}) {
    const filter = {};
    if (modo) filter.modo = modo;
    if (bounds) {
        const [west, south, east, north] = bounds;
        filter['location.type'] = 'Point';
        filter['location.coordinates.0'] = { $gte: west, $lte: east };
        filter['location.coordinates.1'] = { $gte: south, $lte: north };
    }
    const query = PuntoTransporte.find(filter).sort({ _id: 1 }).lean();
    if (limit !== undefined) query.limit(limit);
    return query;
}
export const getById = (id) => PuntoTransporte.findById(id).lean();
