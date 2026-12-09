// =====================================================================
// [NICOLÁS] Área 3 - Carrito y Pedidos (Backend) | Modelo Pedido
// Rama: feature/nicolas-pedidos-admin
// =====================================================================
const mongoose = require('mongoose');

// Cada item guarda una "foto" del producto al momento de la compra
const itemPedidoSchema = new mongoose.Schema(
  {
    producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true, min: 0 },
    cantidad: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

const pedidoSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  items: { type: [itemPedidoSchema], required: true },
  total: { type: Number, required: true, min: 0 },
  estado: {
    type: String,
    enum: ['pendiente', 'enviado', 'entregado'],
    default: 'pendiente'
  },
  fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Pedido', pedidoSchema);
