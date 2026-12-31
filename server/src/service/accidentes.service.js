import Accidente from '../models/Accidente.js';
import { consultarPagina } from './paginacion.js';

/**
 * Obtiene coordenadas válidas para el mapa de calor.
 * Consulta accidentes en el intervalo indicado y convierte sus puntos geográficos a [latitud, longitud].
 */
export async function buscarPuntosCalor(desde, hasta) {
    const accidentes = await Accidente.find({
        fecha: { $gte: desde, $lte: hasta },
        'location.type': 'Point',
    }).select({ _id: 0, 'location.coordinates': 1 }).lean();

    return accidentes.flatMap(({ location }) => {
        if (!Array.isArray(location?.coordinates)) return [];
        const [longitude, latitude] = location.coordinates;
        if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return [];
        if (Math.abs(longitude) > 180 || Math.abs(latitude) > 90) return [];
        if (longitude === 0 && latitude === 0) return [];
        return [[latitude, longitude]];
    });
}

/**
 * Busca accidentes aplicando filtros de fecha y datos del accidente.
 * Devuelve una página paginada mediante la consulta compartida.
 */
export function buscar(filters, page, limit) {
    const filtro = {};

    if (filters.desde || filters.hasta) {
        filtro.fecha = {};
        if (filters.desde) {
            filtro.fecha.$gte = filters.desde;
        }
        if (filters.hasta) {
            filtro.fecha.$lte = filters.hasta;
        }
    }

    if (filters.distrito) {
        filtro.distrito = filters.distrito;
    }

    if (filters.distrito_cod !== undefined) {
        filtro.distrito_cod = filters.distrito_cod;
    }

    if (filters.tipo_accidente) {
        filtro.tipo_accidente = filters.tipo_accidente;
    }
    if (filters.gravedad_max) {
        filtro.gravedad_max = filters.gravedad_max;
    }
    
    return consultarPagina(Accidente, filtro, { fecha: 1, _id: 1 }, page, limit);
}
