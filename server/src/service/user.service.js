import User from '../models/User.js';
import AppError from '../utils/AppError.js';

/** Obtiene un usuario por identificador. */
export const findById = (id) => User.findById(id);

/** Busca un usuario por nombre de usuario. */
export const findByUsername = (username) => User.findOne({ username });

/** Busca un usuario por email. */
export const findByEmail = (email) => User.findOne({ email });

/**
 * Crea un usuario y traduce errores de base de datos.
 * Convierte duplicados y errores de validación en errores de aplicación controlados.
 */
export const createUser = async (userData) => {
    try {
        const user = new User(userData);
        await user.save();
        return user;
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError('El nombre de usuario o el email ya están registrados', 409);
        }
        if (error.name === 'ValidationError') {
            throw new AppError(error.message, 400);
        }
        throw error;
    }
};

/** Comprueba si existe un usuario registrado con el email indicado. */
export const existsByEmail = async (email) => Boolean(await User.exists({ email }));
