// =====================================================================
// [NICOLÁS] Área 3 - Mis Pedidos (Frontend) | js/pedidos.js
// Rama: feature/nicolas-pedidos-admin
// =====================================================================
(function () {
  // ---------- [NICOLÁS] Ruta protegida: sin sesión -> login ----------
  if (!localStorage.getItem('token')) {
    window.location.href = 'login.html';
    return;
  }

  const lista = document.getElementById('lista-pedidos');
  const mensaje = document.getElementById('mensaje');
  const dinero = (n) => `$${Number(n).toFixed(2)}`;

  // ---------- [NICOLÁS] Cargar y mostrar historial ----------
  async function cargar() {
    try {
      const pedidos = await apiFetch('/pedidos/mis-pedidos');
      lista.replaceChildren();
      if (pedidos.length === 0) {
        lista.textContent = 'Aún no has realizado pedidos.';
        return;
      }
      pedidos.forEach((p) => lista.appendChild(tarjeta(p)));
    } catch (error) {
      mensaje.textContent = error.message || 'No se pudo cargar el historial';
      mensaje.className = 'mensaje-error';
    }
  }

  function tarjeta(p) {
    const art = document.createElement('article');
    art.className = 'tarjeta-pedido';

    const h = document.createElement('h3');
    h.textContent = `Pedido del ${new Date(p.fecha).toLocaleString('es-DO')}`;

    const estado = document.createElement('span');
    estado.className = `estado estado-${p.estado}`;
    estado.textContent = p.estado;

    const ul = document.createElement('ul');
    p.items.forEach((it) => {
      const li = document.createElement('li');
      li.textContent = `${it.nombre} — ${it.cantidad} x ${dinero(it.precio)} = ${dinero(it.cantidad * it.precio)}`;
      ul.appendChild(li);
    });

    const total = document.createElement('strong');
    total.textContent = `Total: ${dinero(p.total)}`;

    art.append(h, estado, ul, total);
    return art;
  }

  cargar();
})();
