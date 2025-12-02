const logger = require('../utils/logger');

/**
 * Middleware para manejo centralizado de errores
 *
 * Este middleware captura errores lanzados por asyncHandler
 * y otros middlewares, formateándolos apropiadamente para
 * la respuesta HTTP.
 *
 * @param {Error} err - Error capturado
 * @param {Object} req - Objeto de solicitud Express
 * @param {Object} res - Objeto de respuesta Express
 * @param {Function} next - Función next de Express
 */
const errorHandler = (err, req, res, next) => {
    // Log del error con el logger centralizado
    const log = (req && req.log) || logger;

    // Si el error tiene un código de estado específico, usarlo
    const statusCode = err.statusCode || err.status || 500;

    if (statusCode >= 500) {
        log.error({ err, url: req?.originalUrl, method: req?.method }, 'Error capturado por errorHandler');
    } else {
        // Para advertencias (4xx), evitamos el stack trace ruidoso
        log.warn({ err: { message: err.message }, url: req?.originalUrl, method: req?.method }, 'Advertencia capturada por errorHandler');
    }

    // Formatear respuesta de error
    const errorResponse = {
        error: err.message || 'Error interno del servidor',
        requestId: req.id, // ID único de la petición para trazabilidad
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    };

    res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;
