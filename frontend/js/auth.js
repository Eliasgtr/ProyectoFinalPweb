/* Lógica de login.html y registro.html */
(function () {
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function mostrarError(caja, mensaje) {
    caja.textContent = mensaje;
    caja.classList.remove('oculto');
  }

  // Solo se permite volver a páginas locales (evita redirecciones a otros sitios).
  function destinoPosterior(usuario) {
    const pedido = new URLSearchParams(location.search).get('redirect');
    if (pedido && /^[a-z0-9-]+\.html$/i.test(pedido)) return pedido;
    return usuario.rol === 'admin' ? 'admin.html' : 'index.html';
  }

  async function iniciarSesion(email, password) {
    const datos = await api('/auth/login', { method: 'POST', body: { email, password } });
    guardarSesion(datos.token, datos.usuario);
    window.location.href = destinoPosterior(datos.usuario);
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Si ya hay sesión no tiene sentido ver login/registro.
    if (getToken() && getUsuario()) {
      window.location.href = destinoPosterior(getUsuario());
      return;
    }

    const formLogin = document.getElementById('form-login');
    const formRegistro = document.getElementById('form-registro');
    const error = document.getElementById('error');

    if (formLogin) {
      formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();
        error.classList.add('oculto');
        const email = formLogin.email.value.trim();
        const password = formLogin.password.value;

        if (!EMAIL_REGEX.test(email)) return mostrarError(error, 'Escribe un email válido');
        if (!password) return mostrarError(error, 'Escribe tu contraseña');

        const boton = formLogin.querySelector('button[type="submit"]');
        boton.disabled = true;
        try {
          await iniciarSesion(email, password);
        } catch (err) {
          mostrarError(error, err.message);
          boton.disabled = false;
        }
      });
    }

    if (formRegistro) {
      formRegistro.addEventListener('submit', async (e) => {
        e.preventDefault();
        error.classList.add('oculto');
        const nombre = formRegistro.nombre.value.trim();
        const email = formRegistro.email.value.trim();
        const password = formRegistro.password.value;
        const confirmar = formRegistro.confirmar.value;

        if (!nombre) return mostrarError(error, 'Escribe tu nombre');
        if (!EMAIL_REGEX.test(email)) return mostrarError(error, 'Escribe un email válido');
        if (password.length < 6) return mostrarError(error, 'La contraseña debe tener al menos 6 caracteres');
        if (password !== confirmar) return mostrarError(error, 'Las contraseñas no coinciden');

        const boton = formRegistro.querySelector('button[type="submit"]');
        boton.disabled = true;
        try {
          await api('/auth/registro', { method: 'POST', body: { nombre, email, password } });
          await iniciarSesion(email, password); // entra directo tras registrarse
        } catch (err) {
          mostrarError(error, err.message);
          boton.disabled = false;
        }
      });
    }
  });
})();
