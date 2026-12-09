const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Producto = require('../models/Producto');

const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');
const esURL = (s) => /^https?:\/\//i.test(s || '');
const escaparRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Borra una foto local (ruta tipo 'uploads/archivo.jpg'); ignora URLs públicas.
function borrarImagen(ruta) {
  if (!ruta || esURL(ruta)) return;
  const absoluta = path.resolve(__dirname, '..', ruta);
  if (absoluta.startsWith(UPLOADS_DIR + path.sep)) fs.unlink(absoluta, () => {});
}

const descartarSubida = (req) => {
  if (req.file) borrarImagen(`uploads/${req.file.filename}`);
};

// Valida los campos presentes en el body. Devuelve un mensaje de error o null.
function validar(datos) {
  if (datos.precio !== undefined && !(Number.isFinite(datos.precio) && datos.precio > 0)) {
    return 'El precio debe ser un número mayor que 0';
  }
  if (datos.stock !== undefined && !(Number.isInteger(datos.stock) && datos.stock >= 0)) {
    return 'El stock debe ser un número entero mayor o igual a 0';
  }
  for (const campo of ['nombre', 'descripcion', 'categoria']) {
    if (datos[campo] !== undefined && datos[campo] === '') return `El campo ${campo} no puede estar vacío`;
  }
  if (datos.imagenURL && !esURL(datos.imagenURL)) return 'La URL de la imagen debe empezar con http:// o https://';
  return null;
}

// Convierte req.body (JSON o multipart/form-data, todo llega como string) a datos tipados.
function leerBody(body) {
  const datos = {};
  for (const campo of ['nombre', 'descripcion', 'categoria']) {
    if (body[campo] !== undefined) datos[campo] = String(body[campo]).trim();
  }
  if (body.precio !== undefined && body.precio !== '') datos.precio = Number(body.precio);
  if (body.stock !== undefined && body.stock !== '') datos.stock = Number(body.stock);
  if (body.imagen) datos.imagenURL = String(body.imagen).trim();
  return datos;
}

const idValido = (id) => mongoose.Types.ObjectId.isValid(id);

function responderError(res, error) {
  if (error.name === 'ValidationError') {
    const primero = Object.values(error.errors)[0];
    return res.status(400).json({ mensaje: primero.message });
  }
  console.error(error);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
}

// GET /productos?buscar=&categoria=
exports.listar = async (req, res) => {
  try {
    const filtro = {};
    const buscar = (req.query.buscar || '').trim();
    const categoria = (req.query.categoria || '').trim();

    if (buscar) filtro.nombre = { $regex: escaparRegex(buscar), $options: 'i' };
    if (categoria) filtro.categoria = { $regex: `^${escaparRegex(categoria)}$`, $options: 'i' };

    const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 });
    res.status(200).json(productos);
  } catch (error) {
    responderError(res, error);
  }
};

// GET /productos/:id
exports.obtener = async (req, res) => {
  try {
    if (!idValido(req.params.id)) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    res.status(200).json(producto);
  } catch (error) {
    responderError(res, error);
  }
};

// POST /productos  (admin) - multipart/form-data con campo "imagen" o JSON con "imagen": URL
exports.crear = async (req, res) => {
  try {
    const datos = leerBody(req.body);
    const faltan = ['nombre', 'descripcion', 'precio', 'categoria', 'stock'].filter((c) => datos[c] === undefined || datos[c] === '');
    const error = faltan.length
      ? `Faltan campos obligatorios: ${faltan.join(', ')}`
      : validar(datos);
    if (error) {
      descartarSubida(req);
      return res.status(400).json({ mensaje: error });
    }

    const { imagenURL, ...resto } = datos;
    const producto = await Producto.create({
      ...resto,
      imagen: req.file ? `uploads/${req.file.filename}` : imagenURL || ''
    });
    res.status(201).json(producto);
  } catch (error) {
    descartarSubida(req);
    responderError(res, error);
  }
};

// PUT /productos/:id  (admin) - solo actualiza los campos que lleguen
exports.actualizar = async (req, res) => {
  try {
    if (!idValido(req.params.id)) {
      descartarSubida(req);
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      descartarSubida(req);
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    const datos = leerBody(req.body);
    const error = validar(datos);
    if (error) {
      descartarSubida(req);
      return res.status(400).json({ mensaje: error });
    }

    const { imagenURL, ...resto } = datos;
    Object.assign(producto, resto);

    const imagenAnterior = producto.imagen;
    if (req.file) producto.imagen = `uploads/${req.file.filename}`;
    else if (imagenURL) producto.imagen = imagenURL;

    await producto.save();
    if (producto.imagen !== imagenAnterior) borrarImagen(imagenAnterior);

    res.status(200).json(producto);
  } catch (error) {
    descartarSubida(req);
    responderError(res, error);
  }
};

// DELETE /productos/:id  (admin)
exports.eliminar = async (req, res) => {
  try {
    if (!idValido(req.params.id)) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    borrarImagen(producto.imagen);
    res.status(200).json({ mensaje: 'Producto eliminado correctamente' });
  } catch (error) {
    responderError(res, error);
  }
};
