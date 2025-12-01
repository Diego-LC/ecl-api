// Configuración de mapas centralizada
const fs = require('fs');
const path = require('path');

// Directorio donde se guardan los archivos subidos
const rawUploadsDir = process.env.UPLOADS_DIR || 'uploads/';
const UPLOADS_DIR = path.resolve(__dirname, '..', rawUploadsDir);

// Asegura que el directorio de uploads exista para evitar errores ENOENT
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Mensajes de error comunes
const ERROR_MESSAGES = {
    MAP_NOT_FOUND: 'Map not found',
    INTERNAL_ERROR: 'Internal server error',
    INVALID_COORDINATES: 'Invalid coordinates format'
};

// Códigos de estado HTTP comunes
const HTTP_STATUS = {
    CREATED: 201,
    OK: 200,
    NOT_FOUND: 404,
    INTERNAL_ERROR: 500,
    BAD_REQUEST: 400
};

// Límites de archivos para multer
const FILE_LIMITS = {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1 // Solo un archivo por vez
};

// Tipos de archivos permitidos
const ALLOWED_FILE_TYPES = /jpeg|jpg|png|gif/;

module.exports = {
    UPLOADS_DIR,
    ERROR_MESSAGES,
    HTTP_STATUS,
    FILE_LIMITS,
    ALLOWED_FILE_TYPES
};
