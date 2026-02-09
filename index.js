/**
 * server.js
 * API para recibir notificaciones de nuevas órdenes desde WooCommerce
 */

const express = require('express');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.json({ limit: '2mb' })); // para recibir JSON
app.use(morgan('dev')); // logging HTTP

/**
 * POST /nuevaOrden
 * Recibe una notificación de venta desde WooCommerce
 */
app.post('/nuevaOrden', (req, res) => {
  console.log("🚀 ~ req:", req.body)
  try {
    const {
      provider_id,
      external_product_id,
      order_id,
      quantity,
      price,
      currency,
      customer,
      metadata
    } = req.body;

    // Validaciones mínimas
    if (!provider_id || !external_product_id || !order_id || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos obligatorios',
        required: [
          'provider_id',
          'external_product_id',
          'order_id',
          'quantity'
        ]
      });
    }

    // Log estructurado (ideal para producción)
    console.log('📦 Nueva orden recibida:', {
      provider_id,
      external_product_id,
      order_id,
      quantity,
      price,
      currency,
      customer
    });

    /**
     * Aquí iría tu lógica real:
     * - Descontar stock
     * - Guardar orden en DB
     * - Disparar ERP
     * - Enviar correo / webhook interno
     */

    return res.status(200).json({
      success: true,
      message: 'Orden recibida correctamente',
      received_at: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error en /nuevaOrden:', error);

    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Generador base de productos
let products = Array.from({ length: 21 }, (_, i) => {
  const id = 40 + i;

  return {
    id,
    title: `Producto Proveedor ${id}`,
    price: 1,
    description: `Descripción del producto ${id}`,
    category: id % 2 === 0 ? 'electronics' : "men's clothing",
    image: 'https://via.placeholder.com/600x600.png?text=Producto+' + id,
    rating: {
      rate: Number((Math.random() * 5).toFixed(1)),
      count: Math.floor(Math.random() * 500)
    },
    stock: Math.floor(Math.random() * 50) + 1,
    sku: `PROV-1-${id}`
  };
});

// 🔁 Ruta de productos
app.get('/products', (req, res) => {
  // Simular cambios de stock en cada request
  products = products.map(p => {
    const variation = Math.floor(Math.random() * 5); // 0–4
    const decrease = Math.random() > 0.5;

    let newStock = decrease
      ? p.stock - variation
      : p.stock + variation;

    if (newStock < 0) newStock = 0;

    return {
      ...p,
      stock: newStock
    };
  });

  res.json({
    provider_id: 1,
    updated_at: new Date().toISOString(),
    products
  });
});


// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 API escuchando en http://localhost:${PORT}`);
});
