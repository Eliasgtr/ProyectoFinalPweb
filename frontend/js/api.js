/* Utilidades compartidas por todas las páginas (Elías y Nicolás las usan igual).
   Sesión en sessionStorage (token, usuario): se pierde al cerrar la app, así que
   siempre se pasa por la pantalla de iniciar sesión. Carrito en localStorage. */

const NOMBRE_TIENDA = 'Mercadito';
// El backend sirve el frontend en el mismo origen, por eso usamos rutas relativas.
const API_BASE = '';

/* ---------- Sesión (sessionStorage: no sobrevive al cierre de la app) ---------- */
function getToken() { return sessionStorage.getItem('token'); }

function getUsuario() {
  try { return JSON.parse(sessionStorage.getItem('usuario')); } catch (e) { return null; }
}

function guardarSesion(token, usuario) {
  sessionStorage.setItem('token', token);
  sessionStorage.setItem('usuario', JSON.stringify(usuario));
}

function cerrarSesion() {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('usuario');
}

/* ---------- Fetch centralizado ----------
   api('/productos')                         -> GET
   api('/auth/login', { method:'POST', body:{...} })
   Si body es FormData se envía tal cual (subida de fotos).
   Lanza Error con .message (mensaje del backend) y .status. */
async function api(ruta, { method = 'GET', body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const opciones = { method, headers };
  if (body instanceof FormData) {
    opciones.body = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(body);
  }

  let respuesta;
  try {
    respuesta = await fetch(API_BASE + ruta, opciones);
  } catch (e) {
    throw new Error('No se pudo conectar con el servidor');
  }

  let datos = null;
  try { datos = await respuesta.json(); } catch (e) { /* sin cuerpo */ }

  if (!respuesta.ok) {
    // Token vencido o inválido: se cierra la sesión y se pide iniciar de nuevo.
    if (respuesta.status === 401 && token) {
      cerrarSesion();
      window.location.href = 'login.html';
    }
    const error = new Error((datos && datos.mensaje) || 'Ocurrió un error inesperado');
    error.status = respuesta.status;
    throw error;
  }
  return datos;
}

/* ---------- Helpers de presentación ---------- */
function escapeHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function formatearPrecio(n) {
  return 'RD$ ' + Number(n).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const IMAGEN_VACIA = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e4e9e8"/><text x="200" y="158" font-family="sans-serif" font-size="20" fill="#5a6778" text-anchor="middle">Sin foto</text></svg>'
);

// 'uploads/x.jpg' -> http://localhost:3000/uploads/x.jpg ; URL pública se deja igual.
function urlImagen(ruta) {
  if (!ruta) return IMAGEN_VACIA;
  if (/^https?:\/\//i.test(ruta)) return ruta;
  return `${API_BASE}/${String(ruta).replace(/^\/+/, '')}`;
}

function mostrarToast(mensaje, tipo = 'ok') {
  let zona = document.getElementById('toast-zona');
  if (!zona) {
    zona = document.createElement('div');
    zona.id = 'toast-zona';
    zona.className = 'toast-zona';
    zona.setAttribute('role', 'status');
    zona.setAttribute('aria-live', 'polite');
    document.body.appendChild(zona);
  }
  const toast = document.createElement('div');
  toast.className = 'toast' + (tipo === 'error' ? ' error' : '');
  toast.textContent = mensaje;
  zona.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

/* ---------- Carrito (localStorage "carrito") ----------
   Item: { productoId, nombre, precio, imagen, cantidad, stock } */
function obtenerCarrito() {
  try {
    const carrito = JSON.parse(localStorage.getItem('carrito'));
    return Array.isArray(carrito) ? carrito : [];
  } catch (e) { return []; }
}

function guardarCarrito(carrito) {
  localStorage.setItem('carrito', JSON.stringify(carrito));
  window.dispatchEvent(new Event('carrito:cambio'));
}

function totalItemsCarrito() {
  return obtenerCarrito().reduce((suma, item) => suma + item.cantidad, 0);
}

// Devuelve true si se agregó algo. Respeta el stock disponible.
function agregarAlCarrito(producto, cantidad = 1) {
  const stock = Number(producto.stock);
  if (!(stock > 0)) {
    mostrarToast('Este producto está agotado', 'error');
    return false;
  }
  const carrito = obtenerCarrito();
  const existente = carrito.find((i) => i.productoId === producto._id);
  const enCarrito = existente ? existente.cantidad : 0;
  const permitido = Math.min(cantidad, stock - enCarrito);

  if (permitido <= 0) {
    mostrarToast(`Ya tienes las ${stock} unidades disponibles en el carrito`, 'error');
    return false;
  }

  if (existente) {
    existente.cantidad += permitido;
    existente.stock = stock;
    existente.precio = producto.precio;
  } else {
    carrito.push({
      productoId: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen || '',
      cantidad: permitido,
      stock
    });
  }
  guardarCarrito(carrito);

  if (permitido < cantidad) mostrarToast(`Solo se pudieron agregar ${permitido} (límite de stock)`);
  else mostrarToast(`"${producto.nombre}" agregado al carrito`);
  return true;
}

/* ---------- Desplegable moderno (reemplaza el popup nativo del <select>) ----------
   Convierte un <select> en un menú con estética propia. El <select> original se
   oculta pero sigue en el DOM, así que el resto del código sigue leyendo .value
   y escuchando el evento 'change' igual que antes. El menú se añade al <body>
   para que no lo recorte ningún contenedor con scroll (por ejemplo, las tablas). */
function mejorarSelect(select) {
  if (!select || select.dataset.mejorado === 'si') return;
  select.dataset.mejorado = 'si';

  const envoltura = document.createElement('div');
  envoltura.className = 'select-moderno';

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'select-boton';
  boton.setAttribute('aria-haspopup', 'listbox');
  boton.setAttribute('aria-expanded', 'false');

  const etiqueta = document.createElement('span');
  etiqueta.className = 'select-etiqueta';
  boton.appendChild(etiqueta);

  const menu = document.createElement('ul');
  menu.className = 'select-menu';
  menu.setAttribute('role', 'listbox');
  menu.hidden = true;

  envoltura.appendChild(boton);
  select.classList.add('select-nativo');
  select.after(envoltura);
  document.body.appendChild(menu);

  let abierto = false;

  const pintarEtiqueta = () => {
    const op = select.selectedOptions[0] || select.options[select.selectedIndex];
    etiqueta.textContent = op ? op.textContent : '';
  };

  function pintarOpciones() {
    menu.replaceChildren();
    Array.from(select.options).forEach((op) => {
      const li = document.createElement('li');
      li.className = 'select-opcion';
      li.setAttribute('role', 'option');
      li.textContent = op.textContent;
      if (op.value === select.value) li.setAttribute('aria-selected', 'true');
      li.addEventListener('click', () => elegir(op.value));
      menu.appendChild(li);
    });
  }

  function posicionar() {
    const r = boton.getBoundingClientRect();
    menu.style.left = `${r.left}px`;
    menu.style.width = `${r.width}px`;
    const alto = menu.offsetHeight;
    const cabeAbajo = r.bottom + 6 + alto <= window.innerHeight - 8;
    menu.style.top = cabeAbajo ? `${r.bottom + 6}px` : `${Math.max(8, r.top - 6 - alto)}px`;
  }

  function abrir() {
    pintarOpciones();
    menu.hidden = false;
    abierto = true;
    envoltura.classList.add('abierto');
    boton.setAttribute('aria-expanded', 'true');
    posicionar();
  }

  function cerrar() {
    if (!abierto) return;
    abierto = false;
    menu.hidden = true;
    envoltura.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
  }

  function elegir(valor) {
    select.value = valor;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    pintarEtiqueta();
    cerrar();
    boton.focus();
  }

  boton.addEventListener('click', (e) => { e.stopPropagation(); abierto ? cerrar() : abrir(); });
  document.addEventListener('click', (e) => {
    if (abierto && !menu.contains(e.target) && !envoltura.contains(e.target)) cerrar();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  window.addEventListener('resize', cerrar);
  window.addEventListener('scroll', cerrar, true);

  select.addEventListener('change', pintarEtiqueta);
  select._refrescarSelect = pintarEtiqueta;
  pintarEtiqueta();
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('select').forEach(mejorarSelect);
});
