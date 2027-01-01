import AforoRegistro from '../models/AforoRegistro.js';
import { consultarPagina } from './paginacion.js';

/**
 * Busca registros de aforo según fecha, estación y modo.
 */
export function buscar(filters, page, limit) {
    const filtro = {};

    if (filters.desde || filters.hasta) {
        filtro.ts = {};
        if (filters.desde) {
            filtro.ts.$gte = filters.desde;
        }
        if (filters.hasta) {
            filtro.ts.$lte = filters.hasta;
        }
    }

    if (filters.estacion_id) {
        filtro['meta.estacion_id'] = filters.estacion_id;
    }

    if (filters.modo) {
        filtro['meta.modo'] = filters.modo;
    }

    return consultarPagina(AforoRegistro, filtro, { ts: 1, _id: 1 }, page, limit);
}

/**
 * Calcula el promedio horario de aforo.
 * Agrupa por fecha y hora, obtiene el total diario por hora y calcula su promedio.
 */
export async function buscarPromedioPorHora(filters) {
    const filtro = {};

    if (filters.desde || filters.hasta) {
        filtro.ts = {};
        if (filters.desde) {
            filtro.ts.$gte = filters.desde;
        }
        if (filters.hasta) {
            filtro.ts.$lte = filters.hasta;
        }
    }

    if (filters.estacion_id) {
        filtro['meta.estacion_id'] = filters.estacion_id;
    }

    if (filters.modo) {
        filtro['meta.modo'] = filters.modo;
    }

    // Agregacion para calcular promedio por hora
    return AforoRegistro.aggregate([
        { $match: filtro },
        {
            $project: { fecha: { $dateToString: { format: '%Y-%m-%d', date: '$ts', timezone: 'UTC',  }, },
                hora: { $hour: { date: '$ts', timezone: 'UTC' } },
                conteo: 1,
            },
        },
        {
            $group: { _id: { fecha: '$fecha', hora: '$hora' }, total: { $sum: '$conteo' }, },
        },
        {
            $group: { _id: '$_id.hora', promedio: { $avg: '$total' }, },
        },
        { $sort: { _id: 1 } },
        {
            $project: { _id: 0, hora: { $dateToString: { format: '%H:%M',
                        date: {
                            $dateFromParts: {
                                year: 2051,
                                month: 1,
                                day: 1,
                                hour: '$_id',
                                timezone: 'UTC',
                            },
                        },
                    },
                },
                promedio: { $round: ['$promedio', 2] },
            },
        },
    ]);
}

export function add(datos) {
    return AforoRegistro.create(datos);
}
