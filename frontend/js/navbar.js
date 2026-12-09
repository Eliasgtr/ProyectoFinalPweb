/* Barra de navegación dinámica según sesión y rol.
   Se dibuja dentro de <header id="navbar"></header>. */
(function () {
  function enlace(href, texto, paginaActual) {
    const actual = paginaActual === href ? ' aria-current="page"' : '';
    return `<a class="enlace" href="${href}"${actual}>${texto}</a>`;
  }

  function dibujar() {
    const contenedor = document.getElementById('navbar');
    if (!contenedor) return;

    const usuario = getUsuario();
    const sesionActiva = Boolean(getToken() && usuario);
    const esAdminUsuario = sesionActiva && usuario.rol === 'admin';
    const pagina = (location.pathname.split('/').pop() || 'index.html');

    let enlaces = '';

    // Las páginas de la tienda solo se muestran con sesión iniciada
    // (primero se pasa por la pantalla de iniciar sesión / crear cuenta).
    if (sesionActiva) {
      enlaces += enlace('index.html', 'Catálogo', pagina);
      if (!esAdminUsuario) {
        enlaces += `<a class="enlace" href="carrito.html"${pagina === 'carrito.html' ? ' aria-current="page"' : ''}>Carrito<span class="contador" id="contador-carrito">${totalItemsCarrito()}</span></a>`;
        enlaces += enlace('mis-pedidos.html', 'Mis pedidos', pagina);
      } else {
        enlaces += enlace('admin.html', 'Panel admin', pagina);
      }
    }

    if (sesionActiva) {
      enlaces += `<span class="saludo">Hola, ${escapeHTML(usuario.nombre)}</span><button class="enlace" id="btn-salir" type="button">Cerrar sesión</button>`;
    } else {
      enlaces += enlace('login.html', 'Iniciar sesión', pagina) + enlace('registro.html', 'Crear cuenta', pagina);
    }

    contenedor.className = 'navbar';
    contenedor.innerHTML = `
      <div class="contenedor navbar-interior">
        <a class="marca" href="index.html">${escapeHTML(NOMBRE_TIENDA)}</a>
        <nav aria-label="Principal">${enlaces}</nav>
      </div>`;

    const salir = document.getElementById('btn-salir');
    if (salir) {
      salir.addEventListener('click', () => {
        cerrarSesion();
        window.location.href = 'index.html';
      });
    }
  }

  function actualizarContador() {
    const contador = document.getElementById('contador-carrito');
    if (contador) contador.textContent = totalItemsCarrito();
  }

  document.addEventListener('DOMContentLoaded', dibujar);
  window.addEventListener('carrito:cambio', actualizarContador);
  window.addEventListener('storage', actualizarContador); // otra pestaña
  window.dibujarNavbar = dibujar;
})();
