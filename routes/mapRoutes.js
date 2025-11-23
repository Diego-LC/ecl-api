const express = require('express');
const router = express.Router();
const { createMap, getAllMaps, getMapsCount, getMapById, updateMap, deleteMap } = require('../controllers/mapController');
const { validateMapData } = require('../middleware/validation');
const { UPLOADS_DIR, FILE_LIMITS, ALLOWED_FILE_TYPES } = require('../config/maps');
const multer = require('multer');

// Configuración de multer para gestionar la carga de archivos
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, UPLOADS_DIR);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: FILE_LIMITS,
    fileFilter: (req, file, cb) => {
        if (ALLOWED_FILE_TYPES.test(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Tipo de archivo no permitido. Solo se permiten imágenes (jpeg, jpg, png, gif)'), false);
        }
    }
});

// Rutas para gestionar los mapas con validación
router.post('/', upload.single('image'), validateMapData, createMap);
router.get('/', getAllMaps);
router.get('/points/count', getMapsCount);
router.get('/:id', getMapById);
router.put('/:id', validateMapData, updateMap);
router.delete('/:id', deleteMap);

module.exports = router;
