# Mercadito — Tienda en línea

Proyecto final de Programación Web (Full Stack). Tienda con catálogo, carrito, pedidos y panel de administración.

## Integrantes

| Nombre | Área |
| --- | --- |
| Elías Ruiz | Autenticación y usuarios (registro, login, JWT, roles y middlewares) y productos y catálogo (modelo, CRUD con foto, búsqueda, filtro, pantallas de catálogo y detalle). |
| Nicolás Alexander Payero Rosa | Carrito y pedidos (modelo, stock, historial) y panel de administración (productos, estado de pedidos y script de siembra). |

El grupo entregó el trabajo entre estas dos personas.

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior
- MongoDB en la computadora o una base en MongoDB Atlas

## Instalación

Desde la carpeta `backend`:

```bash
cd backend
npm install
```

Copia el ejemplo de variables y completa los valores (el archivo `.env` no se sube al repositorio):

```bash
copy .env.example .env
```

En Windows PowerShell también sirve `Copy-Item .env.example .env`.

Variables:

| Variable | Para qué sirve |
| --- | --- |
| `MONGODB_URI` | Cadena de conexión. En local: `mongodb://127.0.0.1:27017/tienda` |
| `PORT` | Puerto del servidor. Ejemplo: `3000` |
| `JWT_SECRET` | Clave secreta para firmar los tokens. Usa un texto largo y aleatorio. |

Cargar datos de prueba (borra productos, usuarios y pedidos anteriores y vuelve a crearlos):

```bash
npm run seed
```

Arrancar en desarrollo:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). El mismo servidor entrega la API y el frontend. `npm start` hace lo mismo sin recarga automática.

## Credenciales de prueba

Después de `npm run seed`:

| Rol | Email | Contraseña |
| --- | --- | --- |
| Administrador | admin@tienda.com | Admin123! |
| Cliente | cliente@tienda.com | Cliente123! |

## Qué se puede probar

- Catálogo con foto, búsqueda por nombre y filtro por categoría.
- Detalle del producto y carrito (se conserva al recargar; queda en `localStorage`).
- Registro e inicio de sesión. El token se envía en las peticiones protegidas.
- Un cliente arma un pedido. El servidor recalcula el total y descuenta el stock.
- Historial en Mis pedidos.
- El administrador crea, edita y elimina productos (archivo de foto o URL) y cambia el estado de los pedidos (`pendiente`, `enviado`, `entregado`).

Las fotos del seed son URLs públicas. Si creas un producto subiendo un archivo, se guarda en `backend/uploads/` y se sirve en `/uploads`.

## Endpoints

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/auth/registro` | Público |
| POST | `/auth/login` | Público |
| GET | `/productos?buscar=&categoria=` | Público |
| GET | `/productos/:id` | Público |
| POST | `/productos` | Admin |
| PUT | `/productos/:id` | Admin |
| DELETE | `/productos/:id` | Admin |
| POST | `/pedidos` | Cliente |
| GET | `/pedidos/mis-pedidos` | Cliente |
| GET | `/pedidos` | Admin |
| PUT | `/pedidos/:id/estado` | Admin |

## Estructura

```
README.md
backend/
  app.js
  package.json
  .env.example
  seed.js
  models/  controllers/  routes/  middlewares/
  uploads/
frontend/
  index.html
  ...
```

El `.zip` de entrega no debe incluir `node_modules` ni `.env`.
