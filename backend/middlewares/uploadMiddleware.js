const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const TIPOS_PERMITIDOS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => {
    const unico = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    cb(null, unico + TIPOS_PERMITIDOS[file.mimetype]);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (!TIPOS_PERMITIDOS[file.mimetype]) {
      return cb(new Error('FORMATO'));
    }
    cb(null, true);
  }
});

// Campo del FormData: "imagen". La foto es opcional; si viene, queda en req.file.
function subirImagen(req, res, next) {
  upload.single('imagen')(req, res, (err) => {
    if (!err) return next();
    if (err.message === 'FORMATO') {
      return res.status(400).json({ mensaje: 'Formato de imagen no permitido (usa JPG, PNG, WEBP o GIF)' });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ mensaje: 'La imagen supera el máximo de 5 MB' });
    }
    return res.status(400).json({ mensaje: 'Error al subir la imagen' });
  });
}

module.exports = { subirImagen };
