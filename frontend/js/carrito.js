// =====================================================================
// [NICOLÁS] Área 3 - Carrito (Frontend) | js/carrito.js
// Rama: feature/nicolas-pedidos-admin
// Supone que api.js define API_URL y apiFetch(ruta, opciones) que devuelve JSON
// y lanza Error(mensaje) si la respuesta no es ok.
// =====================================================================
(function () {
  const contenido = document.getElementById('carrito-contenido');
  const resumen = document.getElementById('carrito-resumen');
  const mensaje = document.getElementById('mensaje');

  // ---------- [NICOLÁS] Persistencia en localStorage (clave 'carrito') ----------
  function leerCarrito() {
    try { return JSON.parse(localStorage.getItem('carrito')) || []; }
    catch { return []; }
  }
  function guardarCarrito(c) {
    localStorage.setItem('carrito', JSON.stringify(c));
    if (typeof actualizarContadorCarrito === 'function') actualizarContadorCarrito();
  }
  function urlImagen(img) {
    if (!img) return '';
    return /^https?:\/\//.test(img) ? img : `${API_URL}/${img}`;
  }
  const dinero = (n) => `$${Number(n).toFixed(2)}`;
  function mostrar(texto, esError) {
    mensaje.textContent = texto;
    mensaje.className = esError ? 'mensaje-error' : 'mensaje-ok';
  }

  // ---------- [NICOLÁS] Render del carrito ----------
  function render() {
    const carrito = leerCarrito();
    contenido.replaceChildren();
    resumen.replaceChildren();

    if (carrito.length === 0) {
      const p = document.createElement('p');
      p.textContent = 'Tu carrito está vacío.';
      const a = document.createElement('a');
      a.href = 'index.html';
      a.textContent = 'Ver catálogo';
      contenido.append(p, a);
      return;
    }

    const tabla = document.createElement('table');
    tabla.className = 'tabla';
    tabla.innerHTML = '<thead><tr><th>Foto</th><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr></thead>';
    const tbody = document.createElement('tbody');
    let total = 0;

    carrito.forEach((item, i) => {
      total += item.precio * item.cantidad;
      const tr = document.createElement('tr');

      const tdImg = document.createElement('td');
      const img = document.createElement('img');
      img.src = urlImagen(item.imagen);
      img.alt = item.nombre;
      img.width = 60;
      tdImg.appendChild(img);

      const tdNombre = document.createElement('td');
      tdNombre.textContent = item.nombre;

      const tdPrecio = document.createElement('td');
      tdPrecio.textContent = dinero(item.precio);

      const tdCant = document.createElement('td');
      const menos = document.createElement('button');
      menos.textContent = '−';
      menos.addEventListener('click', () => cambiarCantidad(i, item.cantidad - 1));
      const input = document.createElement('input');
      input.type = 'number';
      input.min = 1;
      input.max = item.stock;
      input.value = item.cantidad;
      input.addEventListener('change', () => cambiarCantidad(i, parseInt(input.value, 10)));
      const mas = document.createElement('button');
      mas.textContent = '+';
      mas.addEventListener('click', () => cambiarCantidad(i, item.cantidad + 1));
      tdCant.append(menos, input, mas);

      const tdSub = document.createElement('td');
      tdSub.textContent = dinero(item.precio * item.cantidad);

      const tdQuitar = document.createElement('td');
      const quitar = document.createElement('button');
      quitar.textContent = 'Quitar';
      quitar.addEventListener('click', () => quitarItem(i));
      tdQuitar.appendChild(quitar);

      tr.append(tdImg, tdNombre, tdPrecio, tdCant, tdSub, tdQuitar);
      tbody.appendChild(tr);
    });
    tabla.appendChild(tbody);
    contenido.appendChild(tabla);

    const totalEl = document.createElement('h2');
    totalEl.textContent = `Total: ${dinero(total)}`;
    const btn = document.createElement('button');
    btn.id = 'btn-pedido';
    btn.textContent = 'Realizar pedido';
    btn.addEventListener('click', realizarPedido);
    resumen.append(totalEl, btn);
  }

  // ---------- [NICOLÁS] Editar cantidad / quitar producto ----------
  function cambiarCantidad(indice, nueva) {
    const carrito = leerCarrito();
    const item = carrito[indice];
    if (!item) return;
    if (!Number.isInteger(nueva) || nueva < 1) nueva = 1;
    if (item.stock && nueva > item.stock) {
      nueva = item.stock;
      mostrar(`Solo hay ${item.stock} unidades disponibles de "${item.nombre}"`, true);
    } else {
      mostrar('', false);
    }
    item.cantidad = nueva;
    guardarCarrito(carrito);
    render();
  }
  function quitarItem(indice) {
    const carrito = leerCarrito();
    carrito.splice(indice, 1);
    guardarCarrito(carrito);
    render();
  }

  // ---------- [NICOLÁS] Realizar pedido (POST /pedidos) ----------
  async function realizarPedido() {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = 'login.html';
      return;
    }
    const btn = document.getElementById('btn-pedido');
    btn.disabled = true;
    try {
      const items = leerCarrito().map((i) => ({ producto: i.productoId, cantidad: i.cantidad }));
      await apiFetch('/pedidos', { method: 'POST', body: JSON.stringify({ items }) });
      guardarCarrito([]);
      render();
      mostrar('¡Pedido realizado con éxito! Puedes verlo en "Mis pedidos".', false);
    } catch (error) {
      mostrar(error.message || 'No se pudo realizar el pedido', true);
      btn.disabled = false;
    }
  }

  render();
})();
