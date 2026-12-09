const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
  descripcion: { type: String, required: [true, 'La descripción es obligatoria'], trim: true },
  precio: {
    type: Number,
    required: [true, 'El precio es obligatorio'],
    min: [0.01, 'El precio debe ser mayor que 0']
  },
  categoria: { type: String, required: [true, 'La categoría es obligatoria'], trim: true },
  stock: {
    type: Number,
    required: [true, 'El stock es obligatorio'],
    min: [0, 'El stock no puede ser negativo'],
    validate: { validator: Number.isInteger, message: 'El stock debe ser un número entero' }
  },
  // Opción A: 'uploads/archivo.jpg'. Opción B: URL pública completa.
  imagen: { type: String, default: '' },
  fechaCreacion: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Producto', productoSchema);
