/**
 * Middleware para validación y sanitización de datos de entrada
 *
 * Este middleware proporciona funciones para validar y sanitizar
 * los datos recibidos en las peticiones HTTP, mejorando la seguridad
 * y consistencia de los datos procesados.
 */

// Validaciones comunes usando expresiones regulares
const VALIDATION_PATTERNS = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    // Al menos 8 caracteres, mayúscula, minúscula (incluye ñ/Ñ), número y permite símbolos comunes (. , _ - @ $ ! % * ? &)
    password: /^(?=.*[a-zñ])(?=.*[A-ZÑ])(?=.*\d)[A-Za-zÑñ\d@$!%*?&._-]{8,}$/,
    name: /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s]{2,50}$/,
    coordinates: /^\[?\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*\]?$/,
    role: /^(admin|creador|voluntario)$/,
    description: /^.{0,500}$/,
    // Elementos de recurso: texto corto con letras/números/espacios y separadores comunes
    resourceItem: /^[a-zA-ZÀ-ÿ\u00f1\u00d10-9\s._-]{1,50}$/
};

// Mensajes de error de validación
const VALIDATION_MESSAGES = {
    required: 'Este campo es requerido',
    invalidEmail: 'Formato de email inválido',
    invalidPassword: 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número',
    invalidName: 'El nombre debe tener entre 2 y 50 caracteres y solo contener letras y espacios',
    invalidCoordinates: 'Formato de coordenadas inválido',
    invalidRole: 'Rol inválido (debe ser admin, creador o voluntario)',
    invalidDescription: 'La descripción no puede exceder 500 caracteres',
    invalidResources: 'Los recursos deben ser texto separados por comas o un arreglo de textos'
};

/**
 * Sanitiza texto eliminando espacios en blanco y caracteres peligrosos
 * @param {string} text - Texto a sanitizar
 * @returns {string} Texto sanitizado
 */
const sanitizeText = (text) => {
    if (typeof text !== 'string') return '';
    return text.trim().replace(/[<>]/g, '');
};

/**
 * Valida formato de email
 * @param {string} email - Email a validar
 * @returns {boolean} True si es válido
 */
const isValidEmail = (email) => {
    return VALIDATION_PATTERNS.email.test(email);
};

/**
 * Valida formato de contraseña
 * @param {string} password - Contraseña a validar
 * @returns {boolean} True si es válida
 */
const isValidPassword = (password) => {
    return VALIDATION_PATTERNS.password.test(password);
};

/**
 * Valida formato de nombre
 * @param {string} name - Nombre a validar
 * @returns {boolean} True si es válido
 */
const isValidName = (name) => {
    return VALIDATION_PATTERNS.name.test(name);
};

/**
 * Valida formato de coordenadas
 * @param {string} coordinates - Coordenadas a validar
 * @returns {boolean} True si son válidas
 */
const isValidCoordinates = (coordinates) => {
    return VALIDATION_PATTERNS.coordinates.test(coordinates);
};

/**
 * Valida rol de usuario
 * @param {string} role - Rol a validar
 * @returns {boolean} True si es válido
 */
const isValidRole = (role) => {
    return VALIDATION_PATTERNS.role.test(role);
};

/**
 * Valida lista de recursos (array o string separado por comas)
 * @param {string|string[]} resources - Recursos a validar
 * @returns {boolean} True si es válido
 */
const isValidResources = (resources) => {
    if (resources === undefined || resources === null || resources === '') return true;
    const items = Array.isArray(resources) ? resources : String(resources).split(',');
    return items
        .map(item => item.trim())
        .filter(Boolean)
        .every(item => VALIDATION_PATTERNS.resourceItem.test(item));
};

/**
 * Normaliza recursos a un array de strings sanitizados
 * @param {string|string[]} resources - Recursos a normalizar
 * @returns {string[]} Lista de recursos
 */
const normalizeResources = (resources) => {
    if (resources === undefined || resources === null) return [];
    const items = Array.isArray(resources) ? resources : String(resources).split(',');
    return items
        .map(item => sanitizeText(item))
        .map(item => item.trim())
        .filter(Boolean);
};

/**
 * Middleware para validar datos de registro de usuario
 */
const validateUserRegistration = (req, res, next) => {
    const { name, email, password, role } = req.body;
    const errors = [];

    // Validar campos requeridos
    if (!name) errors.push({ field: 'name', message: VALIDATION_MESSAGES.required });
    if (!email) errors.push({ field: 'email', message: VALIDATION_MESSAGES.required });
    if (!password) errors.push({ field: 'password', message: VALIDATION_MESSAGES.required });
    if (!role) errors.push({ field: 'role', message: VALIDATION_MESSAGES.required });

    // Validar formatos
    if (name && !isValidName(name)) {
        errors.push({ field: 'name', message: VALIDATION_MESSAGES.invalidName });
    }
    if (email && !isValidEmail(email)) {
        errors.push({ field: 'email', message: VALIDATION_MESSAGES.invalidEmail });
    }
    if (password && !isValidPassword(password)) {
        errors.push({ field: 'password', message: VALIDATION_MESSAGES.invalidPassword });
    }
    if (role && !isValidRole(role)) {
        errors.push({ field: 'role', message: VALIDATION_MESSAGES.invalidRole });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Datos de validación inválidos',
            details: errors
        });
    }

    // Sanitizar datos
    req.body.name = sanitizeText(name);
    req.body.email = email.toLowerCase().trim();
    req.body.role = role.toLowerCase();

    next();
};

/**
 * Middleware para validar datos de login
 */
const validateUserLogin = (req, res, next) => {
    const { email, password } = req.body;
    const errors = [];

    if (!email) errors.push({ field: 'email', message: VALIDATION_MESSAGES.required });
    if (!password) errors.push({ field: 'password', message: VALIDATION_MESSAGES.required });

    if (email && !isValidEmail(email)) {
        errors.push({ field: 'email', message: VALIDATION_MESSAGES.invalidEmail });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Datos de login inválidos',
            details: errors
        });
    }

    // Sanitizar email
    req.body.email = email.toLowerCase().trim();

    next();
};

/**
 * Middleware para validar datos de mapa
 */
const validateMapData = (req, res, next) => {
    const { name, description, coordinates, resources } = req.body;
    const errors = [];

    if (!name) errors.push({ field: 'name', message: VALIDATION_MESSAGES.required });
    if (!coordinates) errors.push({ field: 'coordinates', message: VALIDATION_MESSAGES.required });

    if (name && (name.length < 2 || name.length > 100)) {
        errors.push({ field: 'name', message: 'El nombre debe tener entre 2 y 100 caracteres' });
    }
    if (description && !VALIDATION_PATTERNS.description.test(description)) {
        errors.push({ field: 'description', message: VALIDATION_MESSAGES.invalidDescription });
    }
    if (coordinates && !isValidCoordinates(coordinates)) {
        errors.push({ field: 'coordinates', message: VALIDATION_MESSAGES.invalidCoordinates });
    }
    if (!isValidResources(resources)) {
        errors.push({ field: 'resources', message: VALIDATION_MESSAGES.invalidResources });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Datos de mapa inválidos',
            details: errors
        });
    }

    // Sanitizar datos
    req.body.name = sanitizeText(name);
    if (description) req.body.description = sanitizeText(description);
    req.body.resources = normalizeResources(resources);

    next();
};

/**
 * Middleware para validar recuperación de contraseña
 */
const validatePasswordRecovery = (req, res, next) => {
    const { email } = req.body;
    const errors = [];

    if (!email) {
        errors.push({ field: 'email', message: VALIDATION_MESSAGES.required });
    } else if (!isValidEmail(email)) {
        errors.push({ field: 'email', message: VALIDATION_MESSAGES.invalidEmail });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Datos de recuperación inválidos',
            details: errors
        });
    }

    // Sanitizar email
    req.body.email = email.toLowerCase().trim();

    next();
};

/**
 * Middleware para validar restablecimiento de contraseña
 */
const validatePasswordReset = (req, res, next) => {
    const { password } = req.body;
    const { token } = req.params;
    const errors = [];

    if (!token) {
        errors.push({ field: 'token', message: 'Token es requerido' });
    }
    if (!password) {
        errors.push({ field: 'password', message: VALIDATION_MESSAGES.required });
    } else if (!isValidPassword(password)) {
        errors.push({ field: 'password', message: VALIDATION_MESSAGES.invalidPassword });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Datos de restablecimiento inválidos',
            details: errors
        });
    }

    next();
};

module.exports = {
    sanitizeText,
    isValidEmail,
    isValidPassword,
    isValidName,
    isValidCoordinates,
    isValidRole,
    validateUserRegistration,
    validateUserLogin,
    validateMapData,
    validatePasswordRecovery,
    validatePasswordReset,
    VALIDATION_PATTERNS,
    VALIDATION_MESSAGES
};
