const express = require('express');
const { getAllUsers, getUsersCount, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const router = express.Router();
router.get('/', getAllUsers);
// Debe ir antes de la ruta con parámetro :id para evitar colisión
router.get('/count', getUsersCount);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
module.exports = router;
