import Patinete from '../models/Patinete.js';

export async function getTotalsByProvider() {
    return Patinete.aggregate([
        { $unwind: '$proveedores' },
        {
            $group: {
                _id: '$proveedores.nombre',
                total: { $sum: '$proveedores.patinetes' },
            },
        },
        { $sort: { total: -1, _id: 1 } },
        {
            $project: {
                _id: 0,
                proveedor: '$_id',
                total: 1,
            },
        },
    ]);
}
