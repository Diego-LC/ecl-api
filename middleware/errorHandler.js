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

    // Contexto enriquecido para el log
    const logContext = {
        err: statusCode >= 500 ? err : { message: err.message }, // Stack solo para 500
        url: req?.originalUrl,
        method: req?.method,
        ip: req?.ip,
        userId: req?.user?._id || req?.user?.id, // Si el usuario está autenticado
        requestId: req?.id // Para correlación
    };

    if (statusCode >= 500) {
        log.error(logContext, 'Error capturado por errorHandler');
    } else {
        log.warn(logContext, 'Advertencia capturada por errorHandler');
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
