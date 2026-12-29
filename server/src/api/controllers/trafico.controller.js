import * as traficoService from '../../service/trafico.service.js';
import { getSearchOptions, getString, getOptionalInteger } from '../utils/search.utils.js';

// Filtros de trafico: id y carretera
export const getTrafico = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.idelem = getOptionalInteger(req.query, 'idelem');
    options.filters.tipo_elem = getString(req.query, 'tipo_elem');
    res.json(await traficoService.buscar(options.filters, options.page, options.limit));
};