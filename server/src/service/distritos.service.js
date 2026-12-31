import Distrito from '../models/Distrito.js';

/** Devuelve todos los distritos ordenados por identificador. */
export const getAll = () => Distrito.find().sort({ _id: 1 }).lean();

/** Obtiene un distrito por identificador. */
export const getById = (id) => Distrito.findById(id).lean();

/** Crea un distrito nuevo. */
export const add = (distrito) => Distrito.create(distrito);

/** Actualiza un distrito y devuelve el documento actualizado. */
export const update = (id, distrito) => Distrito.findByIdAndUpdate(id, distrito, {new: true}).lean();

/** Elimina un distrito por identificador. */
export const remove = (id) => Distrito.findByIdAndDelete(id).lean();
