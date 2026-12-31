import * as estacionesService from '../../service/estaciones.service.js';

/* -----------------------
/ Estaciones
--------------------------*/

export const getEstaciones = async (_req, res) => {
    res.json(await estacionesService.getAll());
};

export const getEstacion = async (req, res) => {
    const estacion = await estacionesService.getById(req.params.id);
    if (!estacion) {
        return res.status(404).json({ message: 'Estacion not found' });
    }
    res.json(estacion);
};