const multer = require('multer');
const MapService = require('../services/MapService');
const { UPLOADS_DIR, HTTP_STATUS, FILE_LIMITS, ALLOWED_FILE_TYPES } = require('../config/maps');

// Configuración de multer con límites y filtros
const upload = multer({
    dest: UPLOADS_DIR,
    limits: FILE_LIMITS,
    fileFilter: (req, file, cb) => {
        if (ALLOWED_FILE_TYPES.test(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Tipo de archivo no permitido. Solo se permiten imágenes (jpeg, jpg, png, gif)'), false);
        }
    }
});
exports.createMap = async (req, res) => {
    try {
        const map = await MapService.createMap(req.body, req.file);
        res.status(HTTP_STATUS.CREATED).json(map);
    } catch (error) {
        const statusCode = error.message === 'Invalid coordinates format' ?
            HTTP_STATUS.BAD_REQUEST : HTTP_STATUS.INTERNAL_ERROR;
        res.status(statusCode).json({ error: error.message });
    }
};


exports.getAllMaps = async (req, res) => {
    try {
        const maps = await MapService.getAllMaps();
        res.status(HTTP_STATUS.OK).json(maps);
    } catch (error) {
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: error.message });
    }
};

exports.getMapById = async (req, res) => {
    try {
        const map = await MapService.getMapById(req.params.id);
        res.status(HTTP_STATUS.OK).json(map);
    } catch (error) {
        const statusCode = error.message === 'Map not found' ?
            HTTP_STATUS.NOT_FOUND : HTTP_STATUS.INTERNAL_ERROR;
        res.status(statusCode).json({ error: error.message });
    }
};

exports.updateMap = async (req, res) => {
    try {
        const map = await MapService.updateMap(req.params.id, req.body);
        res.status(HTTP_STATUS.OK).json(map);
    } catch (error) {
        const statusCode = error.message === 'Map not found' ?
            HTTP_STATUS.NOT_FOUND : HTTP_STATUS.INTERNAL_ERROR;
        res.status(statusCode).json({ error: error.message });
    }
};

exports.deleteMap = async (req, res) => {
    try {
        const map = await MapService.deleteMap(req.params.id);
        res.status(HTTP_STATUS.OK).json({ message: 'Map deleted successfully' });
    } catch (error) {
        const statusCode = error.message === 'Map not found' ?
            HTTP_STATUS.NOT_FOUND : HTTP_STATUS.INTERNAL_ERROR;
        res.status(statusCode).json({ error: error.message });
    }
};
