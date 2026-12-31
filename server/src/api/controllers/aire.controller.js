import * as aireService from '../../service/aire.service.js';
import { getSearchOptions, getString, getOptionalInteger } from '../utils/search.utils.js';

/* -----------------------
/ Calidad del aire
--------------------------*/

export const getCalidadAire = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.estacion_id = getString(req.query, 'estacion_id');
    options.filters.magnitud = getString(req.query, 'magnitud');
    options.filters.magnitud_cod = getOptionalInteger(req.query, 'magnitud_cod');
    res.json(await aireService.buscar(options.filters, options.page, options.limit));
};