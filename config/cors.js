/**
 * Configuración de CORS para la aplicación
 * Centraliza la configuración de orígenes permitidos y opciones CORS
 */

// Valores por defecto (solo URLs de desarrollo local)
const DEFAULT_ORIGINS = [
    'http://localhost:5173',  // Vite dev server (app principal)
    'http://localhost:5174',  // Vite dev server (app secundaria)
    'http://localhost:5175',  // Vite dev server (app terciaria)
    'http://localhost:4200',  // Angular dev server
    'http://localhost:4201',  // Angular dev server (app secundaria)
    'http://localhost:4202'   // Angular dev server (app terciaria)
];

// Función para crear opciones de CORS reutilizable
const createCorsOptions = () => {
    // Obtener orígenes permitidos desde variable de entorno o usar valores por defecto
    const allowedOrigins = process.env.ALLOWED_ORIGINS
        ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
        : DEFAULT_ORIGINS;

    return {
        origin: allowedOrigins,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'x-frontend-port', 'x-frontend-origin', 'x-frontend-path']
    };
};

// Exportar configuración por defecto y función creadora
module.exports = {
    createCorsOptions,
    defaultOrigins: DEFAULT_ORIGINS
};