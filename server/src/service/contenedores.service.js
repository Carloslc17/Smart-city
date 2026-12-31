import Contenedor from '../models/Contenedor.js';
import Distrito from '../models/Distrito.js';
import { consultarPagina } from './paginacion.js';

/**
 * Escapa caracteres especiales de una expresión regular.
 */
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Construye el filtro de contenedores a partir de los parámetros presentes.
 * Resuelve nombres de distrito y convierte texto en búsquedas parciales.
 * Filtros por tipo, distrito y calle.
 */
async function buildFilter(filters = {}) {
    const filtro = {};

    if (filters.tipo) {
        filtro['contenedores.tipo'] = filters.tipo;
    }
    if (filters.distrito) {
        const distritos = await Distrito.find({
            nombre: new RegExp(escapeRegex(filters.distrito), 'i'),
        })
            .select('_id')
            .lean();
        filtro.distrito_cod = { $in: distritos.map(({ _id }) => _id) };
    }
    if (filters.calle) {
        filtro['via.nombre'] = new RegExp(escapeRegex(filters.calle), 'i');
    }

    return filtro;
}

/**
 * Añade el nombre legible del distrito a cada resultado.
 * Consulta los códigos presentes en la página y los convierte en nombres.
 */
async function addDistrictNames(result) {
    const codes = [...new Set(
        result.data
            .map(({ distrito_cod }) => distrito_cod)
            .filter((code) => code !== undefined && code !== null),
    )];

    if (codes.length === 0) return result;

    const distritos = await Distrito.find({ _id: { $in: codes } })
        .select('_id nombre')
        .lean();
    const names = new Map(distritos.map(({ _id, nombre }) => [_id, nombre]));

    return {
        ...result,
        data: result.data.map((row) => ({
            ...row,
            distrito: names.get(row.distrito_cod),
        })),
    };
}

/**
 * Obtiene contenedores paginados con sus filtros.
 * Aplica el filtro construido y enriquece el resultado con nombres de distrito.
 */
export async function getAll(filters, page, limit) {
    const result = await consultarPagina(
        Contenedor,
        await buildFilter(filters),
        { _id: 1 },
        page,
        limit,
    );
    return addDistrictNames(result);
}

/** Obtiene un contenedor por identificador. */
export const getById = (id) => Contenedor.findById(id).lean();

/** Crea un contenedor nuevo. */
export const add = (contenedor) => Contenedor.create(contenedor);

/** Actualiza un contenedor y devuelve su versión final. */
export const update = (id, contenedor) => Contenedor.findByIdAndUpdate(id, contenedor, { new: true }).lean();

/** Elimina un contenedor por identificador. */
export const remove = (id) => Contenedor.findByIdAndDelete(id).lean();

/**
 * Obtiene un resumen agregado de contenedores.
 * Cuenta ubicaciones y contenedores, y agrupa cantidades por tipo.
 */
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
        { $match: await buildFilter(filters) },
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

/**
 * Obtiene las opciones disponibles para filtrar contenedores.
 * Devuelve los tipos distintos ordenados alfabéticamente.
 */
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