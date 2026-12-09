# Informe — Mercadito (tienda en línea)

Programación Web — Full Stack  
Docente: Luis Soto  
Proyecto final

## Portada

**Proyecto:** Mercadito, tienda en línea con panel de administración.

**Integrantes**

| Nombre | Matrícula | Área |
| --- | --- | --- |
| Elías Ruiz | (completar matrícula) | Autenticación, usuarios, productos y catálogo |
| Nicolás Alexander Payero Rosa | (completar matrícula) | Carrito, pedidos, panel de administración y datos de prueba |

El trabajo lo realizaron estas dos personas. No hubo otros integrantes en el repositorio.

**Repositorio:** https://github.com/Eliasgtr/ProyectoFinalPweb

**Video de YouTube:** (pendiente: grabar un video de 5 a 7 minutos y pegar el enlace aquí)

## División del trabajo

- **Elías Ruiz:** modelo Usuario, registro, login con JWT, roles y middlewares; modelo Producto, CRUD con foto, búsqueda y filtro; pantallas de catálogo, detalle, registro, inicio de sesión y la barra de navegación.
- **Nicolás Alexander Payero Rosa:** modelo Pedido, creación de pedidos con descuento de stock, historial; pantallas de carrito y mis pedidos; panel de administración y script `seed.js`.

## Credenciales de prueba

| Rol | Email | Contraseña |
| --- | --- | --- |
| Administrador | admin@tienda.com | Admin123! |
| Cliente | cliente@tienda.com | Cliente123! |

Se crean al ejecutar `npm run seed` dentro de `backend`.

## Endpoints

| Método | Ruta | Acceso | Acción |
| --- | --- | --- | --- |
| POST | `/auth/registro` | Público | Registrar un cliente |
| POST | `/auth/login` | Público | Iniciar sesión y devolver el token |
| GET | `/productos` | Público | Listar con `buscar` y `categoria` |
| GET | `/productos/:id` | Público | Detalle de un producto |
| POST | `/productos` | Admin | Crear un producto con foto |
| PUT | `/productos/:id` | Admin | Actualizar un producto |
| DELETE | `/productos/:id` | Admin | Eliminar un producto |
| POST | `/pedidos` | Cliente | Crear un pedido desde el carrito |
| GET | `/pedidos/mis-pedidos` | Cliente | Historial del cliente |
| GET | `/pedidos` | Admin | Listar todos los pedidos |
| PUT | `/pedidos/:id/estado` | Admin | Cambiar el estado del pedido |

## Cómo ejecutarlo

1. `cd backend`
2. `npm install`
3. Copiar `.env.example` a `.env` y completar `MONGODB_URI`, `PORT` y `JWT_SECRET`
4. `npm run seed`
5. `npm run dev`
6. Abrir `http://localhost:3000`

## Nota para exportar el PDF

Este archivo es el contenido del informe. Antes de subirlo a la plataforma: completen las matrículas, graben el video, peguen el enlace y exporten este documento a PDF (en Word, Google Docs o el visor de Markdown: Archivo → Imprimir → Guardar como PDF). El enunciado pide un solo PDF, no este Markdown.
