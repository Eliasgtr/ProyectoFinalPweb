// =====================================================================
// [NICOLÁS] Área 4 - Seed (Backend) | Script de siembra
// Rama: feature/nicolas-pedidos-admin
// Uso: npm run seed
// =====================================================================
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Usuario = require('./models/Usuario');
const Producto = require('./models/Producto');
const Pedido = require('./models/Pedido');

// Opción B (URLs públicas). Si el equipo usa Opción A (multer), cambiar cada imagen
// por 'uploads/archivo.jpg' y copiar las fotos reales a backend/uploads/.
const img = (semilla) => `https://picsum.photos/seed/${semilla}/600/400`;

const productos = [
  { nombre: 'Laptop Pro 14"', descripcion: 'Laptop de 14 pulgadas, 16 GB RAM y 512 GB SSD.', precio: 899.99, categoria: 'Tecnología', stock: 10, imagen: img('laptop') },
  { nombre: 'Audífonos Bluetooth', descripcion: 'Audífonos inalámbricos con cancelación de ruido.', precio: 59.5, categoria: 'Tecnología', stock: 25, imagen: img('audifonos') },
  { nombre: 'Teclado Mecánico', descripcion: 'Teclado mecánico retroiluminado, switches rojos.', precio: 45, categoria: 'Tecnología', stock: 15, imagen: img('teclado') },
  { nombre: 'Camiseta Algodón', descripcion: 'Camiseta 100% algodón, corte regular.', precio: 15.99, categoria: 'Ropa', stock: 40, imagen: img('camiseta') },
  { nombre: 'Zapatos Deportivos', descripcion: 'Zapatos livianos para correr y uso diario.', precio: 70, categoria: 'Ropa', stock: 20, imagen: img('zapatos') },
  { nombre: 'Mochila Urbana', descripcion: 'Mochila resistente al agua con compartimento para laptop.', precio: 32.75, categoria: 'Accesorios', stock: 30, imagen: img('mochila') }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB');

    await Pedido.deleteMany({});
    await Producto.deleteMany({});
    await Usuario.deleteMany({});

    await Producto.insertMany(productos);

    await Usuario.create([
      { nombre: 'Administrador', email: 'admin@tienda.com', password: await bcrypt.hash('Admin123!', 10), rol: 'admin' },
      { nombre: 'Cliente Demo', email: 'cliente@tienda.com', password: await bcrypt.hash('Cliente123!', 10), rol: 'cliente' }
    ]);

    console.log('Seed completado: 6 productos, 1 admin y 1 cliente');
    console.log('Admin:   admin@tienda.com / Admin123!');
    console.log('Cliente: cliente@tienda.com / Cliente123!');
  } catch (error) {
    console.error('Error en el seed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
