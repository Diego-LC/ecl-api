class ResponseBuilder {
    /**
     * Construye una respuesta de éxito estándar
     * @param {Object} data - Datos a incluir en la respuesta
     * @param {string} message - Mensaje opcional
     * @param {number} statusCode - Código de estado HTTP (por defecto 200)
     * @returns {Object} Respuesta formateada
     */
    static success(data = null, message = 'Success', statusCode = 200) {
        return {
            success: true,
            message,
            data,
            timestamp: new Date().toISOString(),
            statusCode
        };
    }

    /**
     * Construye una respuesta de error estándar
     * @param {string} message - Mensaje de error
     * @param {number} statusCode - Código de estado HTTP (por defecto 400)
     * @param {Object} errors - Errores adicionales opcionales
     * @returns {Object} Respuesta de error formateada
     */
    static error(message = 'Error', statusCode = 400, errors = null) {
        return {
            success: false,
            message,
            errors,
            timestamp: new Date().toISOString(),
            statusCode
        };
    }

    /**
     * Construye una respuesta de autenticación exitosa
     * @param {string} token - Token JWT
     * @param {Object} user - Información del usuario (role, name, etc.)
     * @returns {Object} Respuesta formateada
     */
    static authSuccess(token, user) {
        return this.success(
            { token, role: user.role, name: user.name },
            'Login successful',
            200
        );
    }

    /**
     * Construye una respuesta de registro exitoso
     * @returns {Object} Respuesta formateada
     */
    static registerSuccess() {
        return this.success(null, 'Usuario registrado exitosamente', 201);
    }

    /**
     * Construye una respuesta de recuperación de contraseña exitosa
     * @returns {Object} Respuesta formateada
     */
    static passwordResetEmailSent() {
        return this.success(null, 'Correo de recuperacion enviado', 200);
    }

    /**
     * Construye una respuesta de cambio de contraseña exitoso
     * @returns {Object} Respuesta formateada
     */
    static passwordResetSuccess() {
        return this.success(null, 'Se ha cambiado la contraseña', 200);
    }

    /**
     * Construye una respuesta de credenciales inválidas
     * @returns {Object} Respuesta de error formateada
     */
    static invalidCredentials() {
        return this.error('Email o contraseña inválidos', 401);
    }

    /**
     * Construye una respuesta de usuario no encontrado
     * @returns {Object} Respuesta de error formateada
     */
    static userNotFound() {
        return this.error('Usuario no encontrado', 404);
    }

    /**
     * Construye una respuesta de token inválido o expirado
     * @returns {Object} Respuesta de error formateada
     */
    static invalidToken() {
        return this.error('Token inválido o ha expirado', 401);
    }

    /**
     * Construye una respuesta de puerto de frontend inválido
     * @returns {Object} Respuesta de error formateada
     */
    static invalidFrontendPort() {
        return this.error('Puerto de frontend inválido', 400);
    }

    /**
     * Construye una respuesta para usuario ya existente
     * @returns {Object} Respuesta de error formateada
     */
    static userAlreadyExists() {
        return this.error('Usuario ya existe', 409);
    }

    /**
     * Construye una respuesta de validación fallida
     * @param {Object} validationErrors - Errores de validación específicos
     * @returns {Object} Respuesta de error formateada
     */
    static validationError(validationErrors) {
        return this.error('Datos de entrada inválidos', 400, validationErrors);
    }

    /**
     * Construye una respuesta de acceso denegado
     * @returns {Object} Respuesta de error formateada
     */
    static unauthorized() {
        return this.error('No tienes permisos para acceder a este recurso', 403);
    }

    /**
     * Construye una respuesta de recurso no encontrado
     * @param {string} resourceName - Nombre del recurso no encontrado
     * @returns {Object} Respuesta de error formateada
     */
    static notFound(resourceName = 'Recurso') {
        return this.error(`${resourceName} no encontrado`, 404);
    }

    /**
     * Construye una respuesta de error del servidor
     * @param {string} message - Mensaje de error interno
     * @returns {Object} Respuesta de error formateada
     */
    static internalError(message = 'Error interno del servidor') {
        return this.error(message, 500);
    }
}

module.exports = ResponseBuilder;
