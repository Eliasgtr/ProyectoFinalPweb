// =====================================================================
// [NICOLÁS] Área 4 - Panel de Administración (Frontend) | js/admin.js
// Rama: feature/nicolas-pedidos-admin
// Supone que apiFetch no fuerza Content-Type cuando el body es FormData.
// Si multer espera otro nombre de campo para la foto, cambiar 'imagen' abajo.
// =====================================================================
(function () {
  // ---------- [NICOLÁS] Protección: solo admin, redirige de inmediato ----------
  let usuario = null;
  try { usuario = JSON.parse(localStorage.getItem('usuario')); } catch { usuario = null; }
  if (!localStorage.getItem('token') || !usuario || usuario.rol !== 'admin') {
    window.location.replace('login.html');
    return;
  }

  const $ = (id) => document.getElementById(id);
  const mensaje = $('mensaje');
  const form = $('form-producto');
  const dinero = (n) => `$${Number(n).toFixed(2)}`;
  const urlImagen = (img) => (!img ? '' : /^https?:\/\//.test(img) ? img : `${API_URL}/${img}`);
  let productos = [];

  function mostrar(texto, esError) {
    mensaje.textContent = texto;
    mensaje.className = esError ? 'mensaje-error' : 'mensaje-ok';
  }
  function celda(contenido) {
    const td = document.createElement('td');
    if (contenido instanceof Node) td.appendChild(contenido);
    else td.textContent = contenido;
    return td;
  }
  function boton(texto, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = texto;
    b.addEventListener('click', fn);
    return b;
  }

  // ---------- [NICOLÁS] Tabla de productos (foto + Editar/Eliminar) ----------
  async function cargarProductos() {
    try {
      productos = await apiFetch('/productos');
      const tabla = $('tabla-productos');
      tabla.replaceChildren();
      tabla.innerHTML = '<thead><tr><th>Foto</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead>';
      const tbody = document.createElement('tbody');
      productos.forEach((p) => {
        const img = document.createElement('img');
        img.src = urlImagen(p.imagen);
        img.alt = p.nombre;
        img.width = 50;
        const tr = document.createElement('tr');
        tr.append(
          celda(img), celda(p.nombre), celda(p.categoria), celda(dinero(p.precio)), celda(p.stock),
          celda((() => {
            const d = document.createElement('div');
            d.append(boton('Editar', () => editar(p)), boton('Eliminar', () => eliminar(p)));
            return d;
          })())
        );
        tbody.appendChild(tr);
      });
      tabla.appendChild(tbody);
    } catch (e) { mostrar(e.message, true); }
  }

  // ---------- [NICOLÁS] Crear / editar producto (FormData o URL) ----------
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

    try {
      await apiFetch(id ? `/productos/${id}` : '/productos', { method: id ? 'PUT' : 'POST', body: fd });
      mostrar(id ? 'Producto actualizado' : 'Producto creado', false);
      resetForm();
      cargarProductos();
    } catch (err) { mostrar(err.message, true); }
  });

  async function eliminar(p) {
    if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
    try {
      await apiFetch(`/productos/${p._id}`, { method: 'DELETE' });
      mostrar('Producto eliminado', false);
      cargarProductos();
    } catch (err) { mostrar(err.message, true); }
  }

  // ---------- [NICOLÁS] Lista de pedidos + cambio de estado ----------
  async function cargarPedidos() {
    try {
      const pedidos = await apiFetch('/pedidos');
      const tabla = $('tabla-pedidos');
      tabla.replaceChildren();
      tabla.innerHTML = '<thead><tr><th>Fecha</th><th>Cliente</th><th>Detalle</th><th>Total</th><th>Estado</th></tr></thead>';
      const tbody = document.createElement('tbody');
      pedidos.forEach((p) => {
        const select = document.createElement('select');
        ['pendiente', 'enviado', 'entregado'].forEach((est) => {
          const o = document.createElement('option');
          o.value = est;
          o.textContent = est;
          o.selected = est === p.estado;
          select.appendChild(o);
        });
        select.addEventListener('change', async () => {
          try {
            await apiFetch(`/pedidos/${p._id}/estado`, { method: 'PUT', body: JSON.stringify({ estado: select.value }) });
            mostrar('Estado actualizado', false);
          } catch (err) { mostrar(err.message, true); select.value = p.estado; }
        });
        const detalle = p.items.map((i) => `${i.nombre} x${i.cantidad}`).join(', ');
        const cliente = p.usuario ? `${p.usuario.nombre} (${p.usuario.email})` : 'Usuario eliminado';
        const tr = document.createElement('tr');
        tr.append(celda(new Date(p.fecha).toLocaleString('es-DO')), celda(cliente), celda(detalle), celda(dinero(p.total)), celda(select));
        tbody.appendChild(tr);
      });
      tabla.appendChild(tbody);
    } catch (e) { mostrar(e.message, true); }
  }

  cargarProductos();
  cargarPedidos();
})();
