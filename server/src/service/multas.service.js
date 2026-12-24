import Multa from '../models/Multa.js';

export const getAll = () => Multa.find().sort({ _id: 1 }).lean();
export const getById = (id) => Multa.findById(id).lean();
