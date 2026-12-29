import * as patinetesService from '../../service/patinetes.service.js';

/* -----------------------
/ Patinetes
--------------------------*/

export const getPatinetesByProvider = async (_req, res) => {
    res.json(await patinetesService.getTotalsByProvider());
};
