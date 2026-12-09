require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const { MONGODB_URI, JWT_SECRET } = process.env;
const PORT = process.env.PORT || 3000;

if (!MONGODB_URI || !JWT_SECRET) {
  console.error('Faltan variables en .env: MONGODB_URI y JWT_SECRET son obligatorias (ver .env.example).');
  process.exit(1);
}

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Archivos estáticos: fotos de productos y frontend
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas de la API
app.use('/auth', require('./routes/authRoutes'));
app.use('/productos', require('./routes/productoRoutes'));
// Las rutas de pedidos las agrega Nicolás; se montan solo si el archivo ya existe en la rama.
if (fs.existsSync(path.join(__dirname, 'routes', 'pedidoRoutes.js'))) {
  app.use('/pedidos', require('./routes/pedidoRoutes'));
}

// Frontend servido desde el mismo servidor (http://localhost:PORT)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Ruta de API inexistente
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Manejador global de errores (JSON mal formado, errores inesperados)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'JSON inválido en el cuerpo de la petición' });
  }
  console.error(err);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Conectado a MongoDB');
    app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('No se pudo conectar a MongoDB:', err.message);
    process.exit(1);
  });
