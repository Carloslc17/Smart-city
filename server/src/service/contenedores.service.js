import Contenedor from '../models/Contenedor.js';
import { consultarPagina } from './paginacion.js';

// Escapa caracteres especiales para buscar texto literal dentro de una expresión regular.
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Construye el filtro de MongoDB únicamente con los parámetros presentes.
function buildFilter(filters) {
    const filtro = {};

    // Filtrar por tipo
    if (filters.tipo) {
        filtro['contenedores.tipo'] = filters.tipo;
    }
    // Filtrar por código de distrito
    if (filters.distrito_cod !== undefined) {
        filtro.distrito_cod = filters.distrito_cod;
    }
    // Filtrar por calle
    if (filters.calle) {
        filtro['via.nombre'] = new RegExp(escapeRegex(filters.calle), 'i');
    }

    return filtro;
}

export const getAll = (filters, page, limit) =>
    consultarPagina(Contenedor, buildFilter(filters), { _id: 1 }, page, limit);

export const getById = (id) => Contenedor.findById(id).lean();
export const add = (contenedor) => Contenedor.create(contenedor);
export const update = (id, contenedor) => Contenedor.findByIdAndUpdate(id, contenedor, { new: true }).lean();
export const remove = (id) => Contenedor.findByIdAndDelete(id).lean();

// Aplicar filtros y devolver resumen de cantidad de ubicaciones, contenedores y tipos.
export async function getSummary(filters) {
    const cantidad = {
        $convert: {
            input: '$contenedores.cantidad',
            to: 'double',
            onError: 0,
            onNull: 0,
        },
    };
    const pipeline = [
        { $match: buildFilter(filters) },
        { $unwind: '$contenedores' },
    ];

    if (filters.tipo) {
        pipeline.push({ $match: { 'contenedores.tipo': filters.tipo } });
    }

    pipeline.push({
        $facet: {
            ubicaciones: [
                { $group: { _id: '$_id' } },
                { $count: 'total' },
            ],
            contenedores: [
                { $group: { _id: null, total: { $sum: cantidad } } },
            ],
            tipos: [
                {
                    $group: {
                        _id: '$contenedores.tipo',
                        cantidad: { $sum: cantidad },
                    },
                },
                { $sort: { cantidad: -1, _id: 1 } },
            ],
        },
    });

    const [result] = await Contenedor.aggregate(pipeline);
    return {
        ubicaciones: result?.ubicaciones[0]?.total ?? 0,
        contenedores: result?.contenedores[0]?.total ?? 0,
        tipos: (result?.tipos ?? []).map(({ _id, cantidad: total }) => ({
            tipo: _id,
            cantidad: total,
        })),
    };
}

// Devuelve los valores distintos de tipo de contenedor.
export async function getFilterOptions() {
    const tipos = await Contenedor.distinct('contenedores.tipo');

    const sortValues = (a, b) => {
        if (a === null) return 1;
        if (b === null) return -1;
        return String(a).localeCompare(String(b), 'es', { sensitivity: 'base' });
    };

    return {
        tipos_contenedor: tipos.sort(sortValues),
    };
}