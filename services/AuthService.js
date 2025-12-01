const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const logger = require('../utils/logger');
const {
    JWT_EXPIRATION,
    BCRYPT_SALT_ROUNDS,
    RESET_TOKEN_BYTES,
    PASSWORD_RESET_EXPIRATION
} = require('../config/auth');

const maskEmail = (email = '') => {
    const [user, domain] = email.split('@');
    if (!domain) return email ? '***' : '';
    const visible = user ? user.slice(0, 2) : '';
    return `${visible}***@${domain}`;
};

class AuthService {
    /**
     * Genera un token JWT para un usuario
     * @param {Object} user - Usuario para generar el token
     * @returns {string} Token JWT
     */
    static generateToken(user) {
        return jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: JWT_EXPIRATION }
        );
    }

    /**
     * Valida las credenciales de un usuario
     * @param {string} email - Email del usuario
     * @param {string} password - Contraseña del usuario
     * @returns {Object} Usuario si las credenciales son válidas
     * @throws {Error} Si las credenciales son inválidas
     */
    static async validateCredentials(email, password) {
        const user = await User.findOne({ email });
        if (!user) {
            logger.warn({ email: maskEmail(email) }, 'Login failed: user not found');
            throw new Error('Invalid credentials');
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            logger.warn({ email: maskEmail(email) }, 'Login failed: invalid password');
            throw new Error('Invalid credentials');
        }

        logger.debug({ userId: user._id, role: user.role }, 'Login validated');
        return user;
    }

    /**
     * Genera un token de reseteo de contraseña
     * @returns {string} Token de reseteo
     */
    static generateResetToken() {
        return crypto.randomBytes(RESET_TOKEN_BYTES).toString('hex');
    }

    /**
     * Actualiza el token de reseteo de contraseña para un usuario
     * @param {Object} user - Usuario a actualizar
     * @param {string} token - Token de reseteo
     * @returns {Object} Usuario actualizado
     */
    static async updateResetToken(user, token) {
        user.resetPasswordToken = token;
        user.resetPasswordExpires = Date.now() + PASSWORD_RESET_EXPIRATION;
        const saved = await user.save();
        logger.info({ userId: user._id }, 'Reset token updated for user');
        return saved;
    }

    /**
     * Verifica si un token de reseteo es válido
     * @param {string} token - Token de reseteo
     * @returns {Object} Usuario si el token es válido
     * @throws {Error} Si el token es inválido o expirado
     */
    static async verifyResetToken(token) {
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            throw new Error('Token is invalid or has expired');
        }

        return user;
    }

    /**
     * Registra un nuevo usuario
     * @param {Object} userData - Datos del usuario { name, email, password, role }
     * @returns {Object} Usuario creado
     */
    static async registerUser(userData) {
        const { name, email, password, role } = userData;

        // Verificar si el usuario ya existe
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            const error = new Error('User already exists');
            error.statusCode = 409;
            throw error;
        }

        // Hashear la contraseña
        const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

        // Crear nuevo usuario
        const user = new User({
            name,
            email,
            password: hashedPassword,
            role
        });

        // Guardar usuario
        return await user.save();
    }

    /**
     * Actualiza la contraseña de un usuario
     * @param {Object} user - Usuario a actualizar
     * @param {string} newPassword - Nueva contraseña
     * @returns {Object} Usuario actualizado
     */
    static async updatePassword(user, newPassword) {
        user.password = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        return await user.save();
    }
}

module.exports = AuthService;
