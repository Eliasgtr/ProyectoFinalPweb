const express = require('express');
const router = express.Router();
const controller = require('../controllers/productoController');
const { verificarToken, esAdmin } = require('../middlewares/authMiddleware');
const { subirImagen } = require('../middlewares/uploadMiddleware');

// Públicas
router.get('/', controller.listar);
router.get('/:id', controller.obtener);

// Solo admin (JWT + rol). La autenticación va ANTES de procesar la subida del archivo.
router.post('/', verificarToken, esAdmin, subirImagen, controller.crear);
router.put('/:id', verificarToken, esAdmin, subirImagen, controller.actualizar);
router.delete('/:id', verificarToken, esAdmin, controller.eliminar);

module.exports = router;
