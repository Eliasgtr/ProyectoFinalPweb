// Carrito: cantidades editables, total y pedido. Persistencia en localStorage ("carrito").
(function () {
  const contenido = document.getElementById('carrito-contenido');
  const resumen = document.getElementById('carrito-resumen');
  const mensaje = document.getElementById('mensaje');

  function mostrar(texto, esError) {
    mensaje.textContent = texto || '';
    mensaje.className = texto ? (esError ? 'mensaje mensaje-error' : 'mensaje mensaje-ok') : 'mensaje';
  }

  function render() {
    const carrito = obtenerCarrito();
    contenido.replaceChildren();
    resumen.replaceChildren();

    if (carrito.length === 0) {
      const vacio = document.createElement('div');
      vacio.className = 'estado-vacio';
      vacio.textContent = 'Tu carrito está vacío.';
      const enlace = document.createElement('a');
      enlace.className = 'btn btn-secundario';
      enlace.href = 'index.html';
      enlace.textContent = 'Ver catálogo';
      const acciones = document.createElement('p');
      acciones.appendChild(enlace);
      contenido.append(vacio, acciones);
      return;
    }

    const envoltura = document.createElement('div');
    envoltura.className = 'tabla-envoltura';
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
      img.className = 'mini';
      img.src = urlImagen(item.imagen);
      img.alt = item.nombre;
      tdImg.appendChild(img);

      const tdNombre = document.createElement('td');
      tdNombre.textContent = item.nombre;

      const tdPrecio = document.createElement('td');
      tdPrecio.textContent = formatearPrecio(item.precio);

      const tdCant = document.createElement('td');
      const grupo = document.createElement('div');
      grupo.className = 'cantidad';
      const menos = document.createElement('button');
      menos.type = 'button';
      menos.textContent = '−';
      menos.setAttribute('aria-label', 'Disminuir cantidad');
      menos.addEventListener('click', () => cambiarCantidad(i, item.cantidad - 1));
      const input = document.createElement('input');
      input.type = 'number';
      input.min = 1;
      input.max = item.stock || '';
      input.value = item.cantidad;
      input.setAttribute('aria-label', 'Cantidad');
      input.addEventListener('change', () => cambiarCantidad(i, parseInt(input.value, 10)));
      const mas = document.createElement('button');
      mas.type = 'button';
      mas.textContent = '+';
      mas.setAttribute('aria-label', 'Aumentar cantidad');
      mas.addEventListener('click', () => cambiarCantidad(i, item.cantidad + 1));
      grupo.append(menos, input, mas);
      tdCant.appendChild(grupo);

      const tdSub = document.createElement('td');
      tdSub.textContent = formatearPrecio(item.precio * item.cantidad);

      const tdQuitar = document.createElement('td');
      const quitar = document.createElement('button');
      quitar.type = 'button';
      quitar.className = 'btn btn-peligro';
      quitar.textContent = 'Quitar';
      quitar.addEventListener('click', () => quitarItem(i));
      tdQuitar.appendChild(quitar);

      tr.append(tdImg, tdNombre, tdPrecio, tdCant, tdSub, tdQuitar);
      tbody.appendChild(tr);
    });

    tabla.appendChild(tbody);
    envoltura.appendChild(tabla);
    contenido.appendChild(envoltura);

    const totalEl = document.createElement('h2');
    totalEl.textContent = `Total: ${formatearPrecio(total)}`;
    const btn = document.createElement('button');
    btn.id = 'btn-pedido';
    btn.className = 'btn';
    btn.type = 'button';
    btn.textContent = 'Realizar pedido';
    btn.addEventListener('click', realizarPedido);
    resumen.append(totalEl, btn);
  }

  function cambiarCantidad(indice, nueva) {
    const carrito = obtenerCarrito();
    const item = carrito[indice];
    if (!item) return;
    if (!Number.isInteger(nueva) || nueva < 1) nueva = 1;
    if (item.stock && nueva > item.stock) {
      nueva = item.stock;
      mostrar(`Solo hay ${item.stock} unidades disponibles de "${item.nombre}".`, true);
    } else {
      mostrar('', false);
    }
    item.cantidad = nueva;
    guardarCarrito(carrito);
    render();
  }

  function quitarItem(indice) {
    const carrito = obtenerCarrito();
    carrito.splice(indice, 1);
    guardarCarrito(carrito);
    mostrar('', false);
    render();
  }

  async function realizarPedido() {
    const usuario = getUsuario();
    if (!getToken() || !usuario) {
      window.location.href = 'login.html?redirect=carrito.html';
      return;
    }
    if (usuario.rol !== 'cliente') {
      mostrar('Solo una cuenta de cliente puede realizar pedidos.', true);
      return;
    }

    const btn = document.getElementById('btn-pedido');
    btn.disabled = true;
    try {
      const items = obtenerCarrito().map((i) => ({ producto: i.productoId, cantidad: i.cantidad }));
      await api('/pedidos', { method: 'POST', body: { items } });
      guardarCarrito([]);
      render();
      mostrar('Pedido realizado. Puedes verlo en Mis pedidos.', false);
    } catch (error) {
      mostrar(error.message || 'No se pudo realizar el pedido', true);
      if (btn.isConnected) btn.disabled = false;
    }
  }

  render();
})();
