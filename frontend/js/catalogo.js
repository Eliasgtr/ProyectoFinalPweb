/* index.html: catálogo con buscador y filtro por categoría */
(function () {
  // La tienda pide iniciar sesión antes de mostrar el catálogo.
  if (!getToken() || !getUsuario()) {
    window.location.replace('login.html?redirect=index.html');
    return;
  }

  const rejilla = document.getElementById('rejilla');
  const buscador = document.getElementById('buscador');
  const selectCategoria = document.getElementById('filtro-categoria');
  const contador = document.getElementById('resumen');
  // Un administrador no compra: sus tarjetas muestran "Editar producto".
  const esAdmin = getUsuario().rol === 'admin';

  let productos = [];
  let categoriasListas = false;
  let temporizador;
  let peticion = 0; // descarta respuestas viejas si el usuario sigue escribiendo

  function etiquetaStock(stock) {
    if (stock <= 0) return '<span class="stock agotado">Agotado</span>';
    if (stock <= 5) return `<span class="stock bajo">Quedan ${stock}</span>`;
    return `<span class="stock">${stock} disponibles</span>`;
  }

  function tarjeta(p) {
    const enlace = `producto.html?id=${encodeURIComponent(p._id)}`;
    const accion = esAdmin
      ? `<a class="btn btn-secundario btn-bloque" href="admin.html?editar=${encodeURIComponent(p._id)}">Editar producto</a>`
      : `<button class="btn btn-bloque" type="button" data-agregar="${escapeHTML(p._id)}" ${p.stock <= 0 ? 'disabled' : ''}>
            ${p.stock <= 0 ? 'Agotado' : 'Agregar al carrito'}
          </button>`;
    return `
      <article class="tarjeta">
        <a class="tarjeta-img" href="${enlace}" tabindex="-1" aria-hidden="true">
          <img src="${escapeHTML(urlImagen(p.imagen))}" alt="" loading="lazy">
        </a>
        <div class="tarjeta-cuerpo">
          <span class="categoria">${escapeHTML(p.categoria)}</span>
          <h3><a href="${enlace}">${escapeHTML(p.nombre)}</a></h3>
          <div class="tarjeta-pie">
            <strong class="precio">${formatearPrecio(p.precio)}</strong>
            ${etiquetaStock(p.stock)}
          </div>
          ${accion}
        </div>
      </article>`;
  }

  function llenarCategorias(lista) {
    const categorias = [...new Set(lista.map((p) => p.categoria))].sort((a, b) => a.localeCompare(b, 'es'));
    selectCategoria.innerHTML = '<option value="">Todas las categorías</option>' +
      categorias.map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join('');
    categoriasListas = true;
  }

  async function cargar() {
    const params = new URLSearchParams();
    const texto = buscador.value.trim();
    if (texto) params.set('buscar', texto);
    if (selectCategoria.value) params.set('categoria', selectCategoria.value);

    const miPeticion = ++peticion;
    rejilla.setAttribute('aria-busy', 'true');
    try {
      const lista = await api('/productos' + (params.toString() ? `?${params}` : ''));
      if (miPeticion !== peticion) return;
      productos = lista;
      if (!categoriasListas) llenarCategorias(lista);

      if (!lista.length) {
        const filtrando = texto || selectCategoria.value;
        rejilla.innerHTML = `<div class="estado-vacio">${filtrando
          ? 'No hay productos que coincidan. Prueba con otra búsqueda o quita el filtro.'
          : 'Todavía no hay productos en el catálogo.'}</div>`;
      } else {
        rejilla.innerHTML = lista.map(tarjeta).join('');
      }
      contador.textContent = `${lista.length} ${lista.length === 1 ? 'producto' : 'productos'}`;
    } catch (err) {
      if (miPeticion !== peticion) return;
      rejilla.innerHTML = `<div class="estado-vacio">${escapeHTML(err.message)}</div>`;
      contador.textContent = '';
    } finally {
      rejilla.removeAttribute('aria-busy');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    buscador.addEventListener('input', () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(cargar, 300);
    });
    selectCategoria.addEventListener('change', cargar);

    rejilla.addEventListener('click', (e) => {
      const boton = e.target.closest('[data-agregar]');
      if (!boton) return;
      const producto = productos.find((p) => p._id === boton.dataset.agregar);
      if (producto) agregarAlCarrito(producto, 1);
    });

    cargar();
  });
})();
