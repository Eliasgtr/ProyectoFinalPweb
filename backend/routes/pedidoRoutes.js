// =====================================================================
// [NICOLÁS] Área 3 - Carrito y Pedidos (Backend) | Rutas de pedidos
// Rama: feature/nicolas-pedidos-admin
// Supone que authMiddleware.js exporta { verificarToken, esAdmin } (ajustar nombres si Elías usó otros)
// En app.js (Elías) debe montarse: app.use('/pedidos', require('./routes/pedidoRoutes'));
// =====================================================================
const express = require('express');
const router = express.Router();
const { verificarToken, esAdmin } = require('../middlewares/authMiddleware');
const pedidoController = require('../controllers/pedidoController');

// IMPORTANTE: '/mis-pedidos' va antes de rutas con parámetros
router.get('/mis-pedidos', verificarToken, pedidoController.misPedidos);
router.post('/', verificarToken, pedidoController.crearPedido);
router.get('/', verificarToken, esAdmin, pedidoController.listarPedidos);
router.put('/:id/estado', verificarToken, esAdmin, pedidoController.actualizarEstado);

module.exports = router;
