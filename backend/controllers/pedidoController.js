// =====================================================================
// [NICOLÁS] Área 3 - Carrito y Pedidos (Backend) | Controlador de pedidos
// Rama: feature/nicolas-pedidos-admin
// Supone que authMiddleware deja el token decodificado en req.usuario = { id, rol }
// =====================================================================
const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

const ESTADOS = ['pendiente', 'enviado', 'entregado'];

// Devuelve el stock a los productos ya descontados (compensación si algo falla)
async function devolverStock(items) {
  for (const it of items) {
    await Producto.updateOne({ _id: it.producto }, { $inc: { stock: it.cantidad } });
  }
}

// ---------------------------------------------------------------------
// [NICOLÁS] POST /pedidos (solo cliente): recalcula total y descuenta stock
// ---------------------------------------------------------------------
exports.crearPedido = async (req, res) => {
  try {
    if (req.usuario.rol !== 'cliente') {
      return res.status(403).json({ mensaje: 'Solo los clientes pueden realizar pedidos' });
    }

    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El pedido debe incluir al menos un producto' });
    }

    // Validar y agrupar items repetidos
    const agrupados = new Map();
    for (const it of items) {
      const cantidad = Number(it.cantidad);
      if (!mongoose.isValidObjectId(it.producto) || !Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'Producto o cantidad inválidos en el pedido' });
      }
      const id = String(it.producto);
      agrupados.set(id, (agrupados.get(id) || 0) + cantidad);
    }

    // Consultar productos en BD (nunca confiar en precios del navegador)
    const productos = await Producto.find({ _id: { $in: [...agrupados.keys()] } });
    if (productos.length !== agrupados.size) {
      return res.status(404).json({ mensaje: 'Uno o más productos ya no existen' });
    }

    // Validar stock y recalcular total en el backend
    const itemsPedido = [];
    let total = 0;
    for (const p of productos) {
      const cantidad = agrupados.get(String(p._id));
      if (p.stock < cantidad) {
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${p.nombre}". Disponible: ${p.stock}`
        });
      }
      itemsPedido.push({ producto: p._id, nombre: p.nombre, precio: p.precio, cantidad });
      total += p.precio * cantidad;
    }
    total = Math.round(total * 100) / 100;

    // Descontar stock de forma atómica (condición stock >= cantidad evita sobreventa)
    const descontados = [];
    for (const it of itemsPedido) {
      const r = await Producto.updateOne(
        { _id: it.producto, stock: { $gte: it.cantidad } },
        { $inc: { stock: -it.cantidad } }
      );
      if (r.modifiedCount === 0) {
        await devolverStock(descontados);
        return res.status(400).json({ mensaje: `Stock insuficiente para "${it.nombre}"` });
      }
      descontados.push(it);
    }

    try {
      const pedido = await Pedido.create({ usuario: req.usuario.id, items: itemsPedido, total });
      return res.status(201).json(pedido);
    } catch (err) {
      await devolverStock(descontados);
      throw err;
    }
  } catch (error) {
    console.error('Error al crear pedido:', error.message);
    res.status(500).json({ mensaje: 'Error al crear el pedido' });
  }
};

// ---------------------------------------------------------------------
// [NICOLÁS] GET /pedidos/mis-pedidos (solo cliente): historial propio
// ---------------------------------------------------------------------
exports.misPedidos = async (req, res) => {
  try {
    if (req.usuario.rol !== 'cliente') {
      return res.status(403).json({ mensaje: 'Solo los clientes tienen historial de pedidos' });
    }
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 });
    res.status(200).json(pedidos);
  } catch (error) {
    console.error('Error en mis pedidos:', error.message);
    res.status(500).json({ mensaje: 'Error al obtener tus pedidos' });
  }
};

// ---------------------------------------------------------------------
// [NICOLÁS] GET /pedidos (solo admin): todos los pedidos con datos del cliente
// ---------------------------------------------------------------------
exports.listarPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', '-password')
      .sort({ fecha: -1 });
    res.status(200).json(pedidos);
  } catch (error) {
    console.error('Error al listar pedidos:', error.message);
    res.status(500).json({ mensaje: 'Error al listar los pedidos' });
  }
};

// ---------------------------------------------------------------------
// [NICOLÁS] PUT /pedidos/:id/estado (solo admin): cambia el estado
// ---------------------------------------------------------------------
exports.actualizarEstado = async (req, res) => {
  try {
    const { estado } = req.body;
    if (!ESTADOS.includes(estado)) {
      return res.status(400).json({ mensaje: "Estado inválido. Use 'pendiente', 'enviado' o 'entregado'" });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    }
    const pedido = await Pedido.findByIdAndUpdate(req.params.id, { estado }, { new: true })
      .populate('usuario', '-password');
    if (!pedido) return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    res.status(200).json(pedido);
  } catch (error) {
    console.error('Error al actualizar estado:', error.message);
    res.status(500).json({ mensaje: 'Error al actualizar el estado' });
  }
};
