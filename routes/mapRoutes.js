const express = require('express');
const router = express.Router();
const { createMap, getAllMaps, getMapById, updateMap, deleteMap } = require('../controllers/mapController');
const multer = require('multer');

// Configuración de multer para gestionar la carga de archivos
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Directorio donde se guardarán temporalmente los archivos
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname); // Nombre del archivo en el directorio
    }
});
const upload = multer({ storage: storage });

// Rutas para gestionar los mapas
router.post('/', upload.single('image'), createMap); // Middleware para gestionar la carga de una sola imagen llamada 'image'
router.get('/', getAllMaps);
router.get('/:id', getMapById);
router.put('/:id', updateMap);
router.delete('/:id', deleteMap);

module.exports = router;
