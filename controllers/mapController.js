const multer = require('multer');
const asyncHandler = require('../middleware/asyncHandler');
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
exports.createMap = asyncHandler(async (req, res) => {
    const map = await MapService.createMap(req.body, req.file);
    res.status(HTTP_STATUS.CREATED).json(map);
});


exports.getAllMaps = asyncHandler(async (req, res) => {
    const maps = await MapService.getAllMaps();
    res.status(HTTP_STATUS.OK).json(maps);
});

exports.getMapById = asyncHandler(async (req, res) => {
    const map = await MapService.getMapById(req.params.id);
    res.status(HTTP_STATUS.OK).json(map);
});

exports.updateMap = asyncHandler(async (req, res) => {
    const map = await MapService.updateMap(req.params.id, req.body);
    res.status(HTTP_STATUS.OK).json(map);
});

exports.deleteMap = asyncHandler(async (req, res) => {
    const map = await MapService.deleteMap(req.params.id);
    res.status(HTTP_STATUS.OK).json({ message: 'Map deleted successfully' });
});
