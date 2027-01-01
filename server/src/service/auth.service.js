import AppError from '../utils/AppError.js';
import { signToken, verifyToken } from '../utils/token.js';
import * as userService from './user.service.js';

/**
 * Valida los datos básicos de autenticación.
 * Comprueba el objeto recibido y los campos obligatorios de usuario y contraseña.
 */
function validateCredentials(credentials, includeEmail = false) {
    if (!credentials || typeof credentials !== 'object' || Array.isArray(credentials)) {
        throw new AppError('Debes enviar los datos de autenticacion', 400);
    }

    const { username, email, password } = credentials;
    if (
        typeof username !== 'string' ||
        !username.trim() ||
        typeof password !== 'string' ||
        !password
    ) {
        throw new AppError('Debes indicar un nombre de usuario y una contrasena', 400);
    }

    if (includeEmail && (typeof email !== 'string' || !email.trim())) {
        throw new AppError('Debes indicar un email valido', 400);
    }
}

/**
 * Registra un usuario y genera su token.
 * Normaliza los datos, comprueba duplicados, crea el usuario y firma el token.
 */
export async function register(credentials = {}) {
    validateCredentials(credentials, true);
    let { username, email, password } = credentials;
    username = username.trim();
    email = email.trim().toLowerCase();

    if (await userService.findByUsername(username)) {
        throw new AppError("El nombre de usuario ya está registrado", 409);
    }
    if (await userService.existsByEmail(email)) {
        throw new AppError("El email ya está registrado", 409);
    }

    const user = await userService.createUser({
        username: username,
        email: email,
        password,
    });
    const token = signToken(user);
    return { user, token };
}

/**
 * Autentica un usuario por email o nombre de usuario.
 * Comprueba la contraseña y devuelve el usuario junto con su token.
 */
export async function login(credentials = {}) {
    if (!credentials || typeof credentials !== 'object' || Array.isArray(credentials)) {
        throw new AppError('Debes enviar los datos de autenticacion', 400);
    }

    const { username, email, password } = credentials;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const normalizedUsername = typeof username === 'string' ? username.trim() : '';

    if ((!normalizedEmail && !normalizedUsername) || typeof password !== 'string' || !password) {
        throw new AppError('Debes indicar un email o nombre de usuario y una contrasena', 400);
    }

    const user = normalizedEmail
        ? await userService.findByEmail(normalizedEmail)
        : await userService.findByUsername(normalizedUsername);
    if (!user || !(await user.comparePassword(password))) {
        throw new AppError('Nombre de usuario o contrasena incorrectos', 401);
    }
    const token = signToken(user);
    return { user, token };
}

/**
 * Verifica un token de autenticación.
 * Valida su firma y comprueba que el usuario asociado siga existiendo.
 */
export async function verify(token) {
    let decoded;
    try {
        decoded = verifyToken(token);
    } catch {
        throw new AppError('Token invalido o caducado', 401);
    }

    if (!decoded.sub || !/^[a-f\d]{24}$/i.test(decoded.sub)) {
        throw new AppError('Token invalido', 401);
    }

    const user = await userService.findById(decoded.sub);
    if (!user) {
        throw new AppError('La sesión ya no es valida', 401);
    }
    return user;
}
