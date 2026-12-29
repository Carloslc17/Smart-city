import * as aforosService from '../../service/aforos.service.js';
import { getSearchOptions, getString } from '../utils/search.utils.js';

// Filtros de aforo: estacion y modo de conteo (personas o bicicletas)
export const getAforos = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.estacion_id = getString(req.query, 'estacion_id');
    options.filters.modo = getString(req.query, 'modo');
    res.json(await aforosService.buscar(options.filters, options.page, options.limit));
};

export const getAforosPorHora = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.estacion_id = getString(req.query, 'estacion_id');
    options.filters.modo = getString(req.query, 'modo');
    res.json(await aforosService.buscarPromedioPorHora(options.filters));
};