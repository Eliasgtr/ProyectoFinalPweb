const jwt = require('jsonwebtoken');

// Verifica el JWT del header "Authorization: Bearer <token>" -> 401 si falta o es inválido.
// Deja en req.usuario = { id, rol }.
function verificarToken(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Acceso denegado: falta el token de autenticación' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // El token queda atado al arranque del servidor: si el server se reinició,
    // la sesión anterior ya no sirve y se pide iniciar sesión de nuevo.
    if (payload.arranque !== req.app.get('bootId')) {
      return res.status(401).json({ mensaje: 'La sesión expiró: inicia sesión de nuevo' });
    }
    req.usuario = { id: payload.id, rol: payload.rol };
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }
}

// Usar SIEMPRE después de verificarToken -> 403 si el rol no corresponde.
function esAdmin(req, res, next) {
  if (!req.usuario || req.usuario.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'Acceso prohibido: se requiere rol admin' });
  }
  next();
}

function esCliente(req, res, next) {
  if (!req.usuario || req.usuario.rol !== 'cliente') {
    return res.status(403).json({ mensaje: 'Acceso prohibido: solo disponible para clientes' });
  }
  next();
}

module.exports = { verificarToken, esAdmin, esCliente };
