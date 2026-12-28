import * as patinetesService from '../../service/patinetes.service.js';

export const getPatinetesByProvider = async (_req, res) => {
    res.json(await patinetesService.getTotalsByProvider());
};
