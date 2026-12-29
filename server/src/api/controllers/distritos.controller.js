import * as distritosService from '../../service/distritos.service.js';

/* -----------------------
/ Distritos
--------------------------*/

export const getDistritos = async (_req, res) => {
    res.json(await distritosService.getAll());
};

export const getDistrito = async (req, res) => {
    const distrito = await distritosService.getById(req.params.id);
    if (!distrito) {
        return res.status(404).json({ message: 'Distrito not found' });
    }
    res.json(distrito);
};