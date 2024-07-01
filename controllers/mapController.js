const Map = require('../models/Map');
const multer = require('multer');

const upload = multer({ dest: 'uploads/' }); // Directorio donde se guardarán temporalmente los archivos
exports.createMap = async (req, res) => {
    const { name, description, coordinates, resources } = req.body;

    try {
        // Crear un nuevo objeto Map con los datos recibidos
        const map = new Map({
            name,
            description,
            coordinates: JSON.parse(coordinates), // Parsear el JSON de las coordenadas
            resources,
            image: req.file ? req.file.filename : null // Guardar el nombre del archivo de la imagen en la base de datos
        });

        // Guardar el mapa en la base de datos
        await map.save();

        // Responder con el mapa creado y código de estado 201 (creado)
        res.status(201).json(map);
    } catch (error) {
        // Manejar errores y enviar una respuesta de error con el código 500 (error interno del servidor)
        res.status(500).json({ error: error.message });
    }
};


exports.getAllMaps = async (req, res) => {
    try {
        const maps = await Map.find();
        res.status(200).json(maps);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getMapById = async (req, res) => {
    try {
        const map = await Map.findById(req.params.id);
        if (!map) {
            return res.status(404).json({ message: 'Map not found' });
        }
        res.status(200).json(map);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateMap = async (req, res) => {
    try {
        const map = await Map.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!map) {
            return res.status(404).json({ message: 'Map not found' });
        }
        res.status(200).json(map);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteMap = async (req, res) => {
    try {
        const map = await Map.findByIdAndDelete(req.params.id);
        if (!map) {
            return res.status(404).json({ message: 'Map not found' });
        }
        res.status(200).json({ message: 'Map deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
