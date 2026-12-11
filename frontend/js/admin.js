// Panel de administración: productos (con foto) y cambio de estado de pedidos.
(function () {
  const usuario = getUsuario();
  if (!getToken() || !usuario || usuario.rol !== 'admin') {
    window.location.replace('login.html?redirect=admin.html');
    return;
  }

  const $ = (id) => document.getElementById(id);
  const mensaje = $('mensaje');
  const form = $('form-producto');
  let productos = [];

  function mostrar(texto, esError) {
    mensaje.textContent = texto || '';
    mensaje.className = texto ? (esError ? 'mensaje mensaje-error' : 'mensaje mensaje-ok') : 'mensaje';
  }

  function celda(contenido) {
    const td = document.createElement('td');
    if (contenido instanceof Node) td.appendChild(contenido);
    else td.textContent = contenido;
    return td;
  }

  function boton(texto, clase, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = clase;
    b.textContent = texto;
    b.addEventListener('click', fn);
    return b;
  }

  async function cargarProductos() {
    try {
      productos = await api('/productos');
      const tabla = $('tabla-productos');
      tabla.replaceChildren();
      tabla.innerHTML = '<thead><tr><th>Foto</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead>';
      const tbody = document.createElement('tbody');
      productos.forEach((p) => {
        const img = document.createElement('img');
        img.className = 'mini';
        img.src = urlImagen(p.imagen);
        img.alt = p.nombre;
        const acciones = document.createElement('div');
        acciones.className = 'acciones-tabla';
        acciones.append(
          boton('Editar', 'btn btn-secundario', () => editar(p)),
          boton('Eliminar', 'btn btn-peligro', () => eliminar(p))
        );
        const tr = document.createElement('tr');
        tr.append(
          celda(img),
          celda(p.nombre),
          celda(p.categoria),
          celda(formatearPrecio(p.precio)),
          celda(String(p.stock)),
          celda(acciones)
        );
        tbody.appendChild(tr);
      });
      tabla.appendChild(tbody);
    } catch (e) {
      mostrar(e.message, true);
    }
  }

  function editar(p) {
    $('producto-id').value = p._id;
    $('nombre').value = p.nombre;
    $('descripcion').value = p.descripcion;
    $('precio').value = p.precio;
    $('categoria').value = p.categoria;
    $('stock').value = p.stock;
    $('imagen-url').value = /^https?:\/\//.test(p.imagen || '') ? p.imagen : '';
    $('foto').value = '';
    $('titulo-form').textContent = 'Editar producto';
    $('btn-cancelar').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    form.reset();
    $('producto-id').value = '';
    $('titulo-form').textContent = 'Nuevo producto';
    $('btn-cancelar').hidden = true;
  }

  $('btn-cancelar').addEventListener('click', resetForm);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = $('producto-id').value;
    const fd = new FormData();
    ['nombre', 'descripcion', 'precio', 'categoria', 'stock'].forEach((c) => fd.append(c, $(c).value.trim()));
    const archivo = $('foto').files[0];
    if (archivo) fd.append('imagen', archivo);
    else if ($('imagen-url').value.trim()) fd.append('imagen', $('imagen-url').value.trim());

    const boton = $('btn-guardar');
    boton.disabled = true;
    try {
      await api(id ? `/productos/${id}` : '/productos', { method: id ? 'PUT' : 'POST', body: fd });
      mostrar(id ? 'Producto actualizado.' : 'Producto creado.', false);
      resetForm();
      cargarProductos();
    } catch (err) {
      mostrar(err.message, true);
    } finally {
      boton.disabled = false;
    }
  });

  async function eliminar(p) {
    if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
    try {
      await api(`/productos/${p._id}`, { method: 'DELETE' });
      mostrar('Producto eliminado.', false);
      if ($('producto-id').value === p._id) resetForm();
      cargarProductos();
    } catch (err) {
      mostrar(err.message, true);
    }
  }

  async function cargarPedidos() {
    try {
      const pedidos = await api('/pedidos');
      const tabla = $('tabla-pedidos');
      tabla.replaceChildren();
      tabla.innerHTML = '<thead><tr><th>Fecha</th><th>Cliente</th><th>Detalle</th><th>Total</th><th>Estado</th></tr></thead>';
      const tbody = document.createElement('tbody');
      if (!pedidos.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.textContent = 'Todavía no hay pedidos.';
        tr.appendChild(td);
        tbody.appendChild(tr);
      }
      pedidos.forEach((p) => {
        const select = document.createElement('select');
        select.setAttribute('aria-label', 'Estado del pedido');
        ['pendiente', 'enviado', 'entregado'].forEach((est) => {
          const o = document.createElement('option');
          o.value = est;
          o.textContent = est.charAt(0).toUpperCase() + est.slice(1);
          o.selected = est === p.estado;
          select.appendChild(o);
        });
        select.addEventListener('change', async () => {
          const anterior = p.estado;
          try {
            await api(`/pedidos/${p._id}/estado`, { method: 'PUT', body: { estado: select.value } });
            p.estado = select.value;
            mostrar('Estado actualizado.', false);
          } catch (err) {
            mostrar(err.message, true);
            select.value = anterior;
            if (select._refrescarSelect) select._refrescarSelect();
          }
        });
        const detalle = p.items.map((i) => `${i.nombre} x${i.cantidad}`).join(', ');
        const cliente = p.usuario ? `${p.usuario.nombre} (${p.usuario.email})` : 'Usuario eliminado';
        const tr = document.createElement('tr');
        tr.append(
          celda(new Date(p.fecha).toLocaleString('es-DO')),
          celda(cliente),
          celda(detalle),
          celda(formatearPrecio(p.total)),
          celda(select)
        );
        tbody.appendChild(tr);
      });
      tabla.appendChild(tbody);
      tabla.querySelectorAll('select').forEach(mejorarSelect);
    } catch (e) {
      mostrar(e.message, true);
    }
  }

  // Si se llega desde "Editar producto" (?editar=<id>), ese producto se abre en el formulario.
  cargarProductos().then(() => {
    const id = new URLSearchParams(location.search).get('editar');
    if (!id) return;
    const producto = productos.find((p) => p._id === id);
    if (producto) editar(producto);
    else mostrar('No se encontró el producto que querías editar.', true);
  });
  cargarPedidos();
})();
