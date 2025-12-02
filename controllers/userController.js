const User = require('../models/User');
const ResponseBuilder = require('../utils/ResponseBuilder');

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).json(ResponseBuilder.success(users, 'Usuarios obtenidos exitosamente'));
    } catch (error) {
        res.status(500).json(ResponseBuilder.internalError(error.message));
    }
};

exports.getUsersCount = async (req, res) => {
    try {
        const count = await User.countDocuments();
        res.status(200).json(ResponseBuilder.success({ count }, 'Conteo de usuarios obtenido'));
    } catch (error) {
        res.status(500).json(ResponseBuilder.internalError(error.message));
    }
};

exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json(ResponseBuilder.notFound('Usuario'));
        }
        res.status(200).json(ResponseBuilder.success(user, 'Usuario encontrado'));
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json(ResponseBuilder.error('Invalid user ID format', 400));
        }
        res.status(500).json(ResponseBuilder.internalError(error.message));
    }
};

exports.updateUser = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!user) {
            return res.status(404).json(ResponseBuilder.notFound('Usuario'));
        }
        res.status(200).json(ResponseBuilder.success(user, 'Usuario actualizado exitosamente'));
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json(ResponseBuilder.error('Invalid user ID format', 400));
        }
        res.status(500).json(ResponseBuilder.internalError(error.message));
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json(ResponseBuilder.notFound('Usuario'));
        }
        res.status(200).json(ResponseBuilder.success(null, 'Usuario eliminado exitosamente'));
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json(ResponseBuilder.error('Invalid user ID format', 400));
        }
        res.status(500).json(ResponseBuilder.internalError(error.message));
    }
};
