const express = require('express');
const http = require('http');

/**
 * Crea una app de Express para pruebas, monta las rutas y el middleware de errores.
 * @param {function} mountRoutes - Función que recibe el app y monta las rutas necesarias.
 * @param {function} [errorHandler] - Middleware de manejo de errores (opcional, por defecto usa el de la app).
 * @returns {Object} objeto con app y server para supertest
 */
function createTestApp(mountRoutes, errorHandler) {
    const app = express();
    app.use(express.json());
    
    // Montar las rutas
    mountRoutes(app);
    
    // Añadir el middleware de errores al final
    if (errorHandler) {
        app.use(errorHandler);
    } else {
        try {
            app.use(require('../../middleware/errorHandler'));
        } catch (e) {
            // Si no existe, usar un error handler básico
            app.use((err, req, res, next) => {
                console.error('Error:', err);
                res.status(500).json({ error: 'Internal server error' });
            });
        }
    }
    
    // Crear servidor HTTP para que supertest pueda conectarse
    const server = http.createServer(app);
    
    return { app, server };
}

module.exports = createTestApp;
