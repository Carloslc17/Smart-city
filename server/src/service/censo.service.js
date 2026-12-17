import Censo from '../models/censo.model.js';

export const getAll = () => Censo.find().sort({ _id: 1 }).lean();
export const getById = (id) => Censo.findById(id).lean();