const Map = require('../models/Map');


exports.createMap = async (req, res) => {
    const { name, coordinates, description, resources } = req.body;

    try {
        const map = new Map({ name, coordinates, description, resources });
        await map.save();
        res.status(201).json(map);
    } catch (error) {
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
