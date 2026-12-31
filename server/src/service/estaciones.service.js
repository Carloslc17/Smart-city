import Estacion from '../models/Estacion.js';

/** Devuelve todas las estaciones ordenadas por identificador. */
export const getAll = () => Estacion.find().sort({ _id: 1 }).lean();

/** Obtiene una estación por identificador. */
export const getById = (id) => Estacion.findById(id).lean();
