const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const datosSeguros = (u) => ({ id: u._id, nombre: u.nombre, email: u.email, rol: u.rol });

// POST /auth/registro  (siempre crea rol "cliente"; el rol del body se ignora)
exports.registro = async (req, res) => {
  try {
    const nombre = (req.body.nombre || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, email y contraseña son obligatorios' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ mensaje: 'El email no tiene un formato válido' });
    }
    if (password.length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' });
    }

    if (await Usuario.findOne({ email })) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' });
    }

    const hash = await bcrypt.hash(password, 10);
    const usuario = await Usuario.create({ nombre, email, password: hash, rol: 'cliente' });

    res.status(201).json({ mensaje: 'Cuenta creada correctamente', usuario: datosSeguros(usuario) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' });
    }
    console.error(error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};

// POST /auth/login
exports.login = async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' });
    }

    const usuario = await Usuario.findOne({ email }).select('+password');
    const coincide = usuario ? await bcrypt.compare(password, usuario.password) : false;
    if (!coincide) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
    }

    const token = jwt.sign(
      { id: usuario._id, rol: usuario.rol, arranque: req.app.get('bootId') },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({ token, usuario: datosSeguros(usuario) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
};
