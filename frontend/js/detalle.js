/* producto.html: detalle de un producto */
(function () {
  // El detalle también requiere sesión (se llega desde el catálogo).
  if (!getToken() || !getUsuario()) {
    window.location.replace('login.html?redirect=index.html');
    return;
  }

  const contenedor = document.getElementById('detalle');
  // Un administrador no compra: en su lugar ve "Editar producto".
  const esAdmin = getUsuario().rol === 'admin';

  function mostrarMensaje(texto) {
    contenedor.innerHTML = `<div class="estado-vacio" style="grid-column:1/-1">${escapeHTML(texto)}<br><br><a class="btn btn-secundario" href="index.html">Volver al catálogo</a></div>`;
  }

  function dibujar(p) {
    document.title = `${p.nombre} | ${NOMBRE_TIENDA}`;
    const hayStock = p.stock > 0;

    const acciones = esAdmin
      ? `<div class="acciones-detalle">
          <a class="btn" href="admin.html?editar=${encodeURIComponent(p._id)}">Editar producto</a>
        </div>`
      : (hayStock ? `
        <div class="acciones-detalle">
          <div class="cantidad">
            <button type="button" id="menos" aria-label="Disminuir cantidad">−</button>
            <input type="number" id="cantidad" value="1" min="1" max="${p.stock}" aria-label="Cantidad">
            <button type="button" id="mas" aria-label="Aumentar cantidad">+</button>
          </div>
          <button class="btn" type="button" id="agregar">Agregar al carrito</button>
        </div>` : '');

    contenedor.innerHTML = `
      <div class="detalle-img"><img src="${escapeHTML(urlImagen(p.imagen))}" alt="${escapeHTML(p.nombre)}"></div>
      <div class="detalle-info">
        <span class="categoria">${escapeHTML(p.categoria)}</span>
        <h1>${escapeHTML(p.nombre)}</h1>
        <strong class="precio">${formatearPrecio(p.precio)}</strong>
        <p class="descripcion">${escapeHTML(p.descripcion)}</p>
        <p class="stock ${hayStock ? (p.stock <= 5 ? 'bajo' : '') : 'agotado'}">
          ${hayStock ? `Stock disponible: ${p.stock}` : 'Producto agotado'}
        </p>
        ${acciones}
      </div>`;

    if (esAdmin || !hayStock) return;

    const input = document.getElementById('cantidad');
    const ajustar = (valor) => {
      const n = Math.max(1, Math.min(p.stock, Math.floor(Number(valor)) || 1));
      input.value = n;
      return n;
    };
    document.getElementById('menos').addEventListener('click', () => ajustar(input.value - 1));
    document.getElementById('mas').addEventListener('click', () => ajustar(Number(input.value) + 1));
    input.addEventListener('change', () => ajustar(input.value));
    document.getElementById('agregar').addEventListener('click', () => agregarAlCarrito(p, ajustar(input.value)));
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const id = new URLSearchParams(location.search).get('id');
    if (!id) return mostrarMensaje('No se indicó qué producto mostrar.');
    try {
      dibujar(await api(`/productos/${encodeURIComponent(id)}`));
    } catch (err) {
      mostrarMensaje(err.status === 404 ? 'Este producto no existe o fue eliminado.' : err.message);
    }
  });
})();
