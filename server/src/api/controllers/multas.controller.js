import * as multasService from '../../service/multas.service.js';
import { getSearchOptions, getString } from '../utils/search.utils.js';

/* -----------------------
/ Multas
--------------------------*/

export const getMulta = async (req, res) => {
    const multa = await multasService.getById(req.params.id);
    if (!multa) {
        return res.status(404).json({ message: 'Multa not found' });
    }
    res.json(multa);
};

export const getMultas = async (req, res) => {
    const options = getSearchOptions(req.query);
    options.filters.calificacion = getString(req.query, 'calificacion');
    res.json(await multasService.buscar(options.filters, options.page, options.limit));
};