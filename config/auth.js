// Configuración de autenticación centralizada

// Puertos válidos para aplicaciones frontend
const VALID_FRONTEND_PORTS = ['4200', '4201', '4202', '80', '443'];

// Tiempo de expiración del token JWT (1 hora)
const JWT_EXPIRATION = '1h';

// Tiempo de expiración del token de restablecimiento de contraseña (1 hora en milisegundos)
const PASSWORD_RESET_EXPIRATION = 3600000; // 1 hora = 60 * 60 * 1000

// Salt rounds para bcrypt (por defecto 10)
const BCRYPT_SALT_ROUNDS = 10;

// Longitud del token de restablecimiento en bytes
const RESET_TOKEN_BYTES = 20;

module.exports = {
    VALID_FRONTEND_PORTS,
    JWT_EXPIRATION,
    PASSWORD_RESET_EXPIRATION,
    BCRYPT_SALT_ROUNDS,
    RESET_TOKEN_BYTES
};