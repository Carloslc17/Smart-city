import mongoose from 'mongoose';
const { Schema } = mongoose;

const proveedorSchema = new Schema({
    nombre : {type : String},
    patinetes : {type : Number},
}, {
    _id : false
})

const patineteSchema = new Schema({
    _id : {type : String},
    distrito_cod : {type : Number},
    barrio_cod : {type : Number},
    total : {type : Number},
    proveedores : {type : [proveedorSchema]},
}, {
    collection : 'patinetes_asignacion',
    versionKey : false,
    autoCreate : false,
    autoIndex : false,
})

export default mongoose.model('Patinete', patineteSchema);