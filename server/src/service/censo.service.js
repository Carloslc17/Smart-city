import Censo from '../models/Censo.js';

export const getAll = async (page, limit, filters) => {
    // Suma las secciones de cada barrio y conserva la fecha de extracción.
    const match = {};
    if (filters.fecha) {
        const nextDay = new Date(filters.fecha);
        nextDay.setUTCDate(nextDay.getUTCDate() + 1);
        match.fecha_extraccion = { $gte: filters.fecha, $lt: nextDay };
    }
    if (filters.distrito_cod !== undefined) {
        match.distrito_cod = filters.distrito_cod;
    }

    const rows = await Censo.aggregate([
        ...(Object.keys(match).length > 0 ? [{ $match: match }] : []),
        {
            $group: {
                _id: {
                    fecha_extraccion: '$fecha_extraccion',
                    distrito_cod: '$distrito_cod',
                    distrito: '$distrito',
                    barrio_cod: '$barrio_cod',
                    barrio: '$barrio',
                },
                total: { $sum: '$total' },
            },
        },
        ...(filters.poblacion_min !== undefined
            ? [{ $match: { total: { $gte: filters.poblacion_min } } }]
            : []),
        {
            $project: {
                _id: {
                    $concat: [
                        { $toString: '$_id.fecha_extraccion' },
                        '-',
                        { $toString: '$_id.distrito_cod' },
                        '-',
                        { $toString: '$_id.barrio_cod' },
                    ],
                },
                fecha_extraccion: '$_id.fecha_extraccion',
                distrito_cod: '$_id.distrito_cod',
                distrito: '$_id.distrito',
                barrio_cod: '$_id.barrio_cod',
                barrio: '$_id.barrio',
                total: 1,
            },
        },
        { $sort: { distrito_cod: 1, barrio_cod: 1, fecha_extraccion: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit + 1 },
    ]);

    const hasMore = rows.length > limit;
    if (hasMore) rows.pop();

    return {
        data: rows,
        pagination: { page, limit, hasMore },
    };
};

export const getById = (id) => Censo.findById(id).lean();