// Historial de pedidos del cliente autenticado.
(function () {
  const usuario = getUsuario();
  if (!getToken() || !usuario) {
    window.location.href = 'login.html?redirect=mis-pedidos.html';
    return;
  }
  if (usuario.rol !== 'cliente') {
    window.location.replace('admin.html');
    return;
  }

  const lista = document.getElementById('lista-pedidos');
  const mensaje = document.getElementById('mensaje');

  function mostrar(texto, esError) {
    mensaje.textContent = texto || '';
    mensaje.className = texto ? (esError ? 'mensaje mensaje-error' : 'mensaje mensaje-ok') : 'mensaje';
  }

  function tarjeta(p) {
    const art = document.createElement('article');
    art.className = 'tarjeta-pedido';

    const cabeza = document.createElement('div');
    cabeza.className = 'pedido-cabeza';
    const h = document.createElement('h2');
    h.textContent = `Pedido del ${new Date(p.fecha).toLocaleString('es-DO')}`;
    const estado = document.createElement('span');
    estado.className = `estado estado-${p.estado}`;
    estado.textContent = p.estado;
    cabeza.append(h, estado);

    const ul = document.createElement('ul');
    p.items.forEach((it) => {
      const li = document.createElement('li');
      li.textContent = `${it.nombre} — ${it.cantidad} x ${formatearPrecio(it.precio)} = ${formatearPrecio(it.cantidad * it.precio)}`;
      ul.appendChild(li);
    });

    const total = document.createElement('strong');
    total.textContent = `Total: ${formatearPrecio(p.total)}`;

    art.append(cabeza, ul, total);
    return art;
  }

  async function cargar() {
    try {
      const pedidos = await api('/pedidos/mis-pedidos');
      lista.replaceChildren();
      if (!pedidos.length) {
        const vacio = document.createElement('div');
        vacio.className = 'estado-vacio';
        vacio.textContent = 'Aún no has realizado pedidos.';
        lista.appendChild(vacio);
        return;
      }
      pedidos.forEach((p) => lista.appendChild(tarjeta(p)));
    } catch (error) {
      mostrar(error.message || 'No se pudo cargar el historial', true);
    }
  }

  cargar();
})();
