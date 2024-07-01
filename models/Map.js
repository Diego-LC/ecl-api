const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const mapSchema = new Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    coordinates: {
        type: [Number], // Esto especifica un array de números (latitud y longitud)
        required: true
    },
    resources: { type: [String] }, // Asumiendo que 'resources' es un array de strings
    image: { type: String } // Nombre del archivo de la imagen
});

const Map = mongoose.model('Map', mapSchema);

module.exports = Map;
