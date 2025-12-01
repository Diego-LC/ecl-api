const ResponseBuilder = require('../utils/ResponseBuilder');
/**
 * Middleware para manejo automático de errores en funciones asíncronas
 *
 * Este middleware elimina la necesidad de usar try-catch en cada controlador,
 * capturando automáticamente los errores y pasándolos al siguiente middleware
 * de manejo de errores en la cadena de Express.
 *
 * @param {Function} fn - Función asíncrona del controlador
 * @returns {Function} Middleware function que maneja errores automáticamente
 *
 * @example
 * // ❌ ANTES (con try-catch manual)
 * exports.getUser = async (req, res) => {
 *     try {
 *         const user = await User.findById(req.params.id);
 *         res.json(user);
 *     } catch (error) {
 *         res.status(500).json({ error: error.message });
 *     }
 * };
 *
 * // ✅ DESPUÉS (con asyncHandler)
 * exports.getUser = asyncHandler(async (req, res) => {
 *     const user = await User.findById(req.params.id);
 *     res.json(user);
 * });
 */
const asyncHandler = (fn) => (req, res, next) => {
    return Promise.resolve(fn(req, res, next)).catch((err) => {
        // Si existe next (middleware Express), delegar el manejo al siguiente
        if (typeof next === 'function') return next(err);

        // Si no hay next (p. ej. tests que llaman directamente al handler),
        // intentar devolver una respuesta con el mismo formato que el
        // middleware de errores centralizado.
        try {
            const statusCode = err.statusCode || err.status || 500;
            if (res && typeof res.status === 'function' && typeof res.json === 'function') {
                // Usar ResponseBuilder para mantener consistencia
                return res.status(statusCode).json(ResponseBuilder.serverError(err.message));
            }
        } catch (e) {
            // Si no se puede retornar una respuesta, relanzar el error
        }

        // Si todo falla, relanzar el error para que el proceso lo capture
        throw err;
    });
};

module.exports = asyncHandler;