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
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;