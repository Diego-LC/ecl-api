const express = require('express');

/**
 * Crea una app de Express para pruebas, monta las rutas y el middleware de errores.
 * @param {function} mountRoutes - Función que recibe el app y monta las rutas necesarias.
 * @param {function} [errorHandler] - Middleware de manejo de errores (opcional, por defecto usa el de la app).
 * @returns {Express.Application} app lista para supertest
 */
function createTestApp(mountRoutes, errorHandler) {
    const app = express();
    app.use(express.json());
    mountRoutes(app);
    // Añadir el middleware de errores al final
    if (errorHandler) {
        app.use(errorHandler);
    } else {
        try {
            app.use(require('../../middleware/errorHandler'));
        } catch (e) {
            // Si no existe, no hacer nada
        }
    }
    return app;
}

module.exports = createTestApp;
