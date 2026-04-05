const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createSale = async (req, res) => {
  const { usuario_id, items } = req.body; // items: [{ producto_id, cantidad, precio_unitario }]

  try {
    // Calcular total
    const total = items.reduce((acc, item) => acc + (item.cantidad * item.precio_unitario), 0);

    // Iniciar Transacción
    const result = await prisma.$transaction(async (tx) => {
      // 1. Crear la venta
      const venta = await tx.venta.create({
        data: {
          usuario_id,
          total
        }
      });

      // 2. Procesar cada item
      for (const item of items) {
        // Verificar stock actual
        const producto = await tx.producto.findUnique({ where: { id: item.producto_id } });
        if (!producto || producto.stock < item.cantidad) {
          throw new Error(`Stock insuficiente para el producto: ${producto ? producto.nombre : 'ID ' + item.producto_id}`);
        }

        // Crear detalle de venta
        await tx.detalleVenta.create({
          data: {
            venta_id: venta.id,
            producto_id: item.producto_id,
            cantidad: item.cantidad,
            precio_unitario: item.precio_unitario,
            subtotal: item.cantidad * item.precio_unitario
          }
        });

        // Descontar stock
        await tx.producto.update({
          where: { id: item.producto_id },
          data: { stock: { decrement: item.cantidad } }
        });

        // Registrar movimiento de salida
        await tx.movimientoInventario.create({
          data: {
            producto_id: item.producto_id,
            usuario_id,
            tipo_movimiento: 'SALIDA',
            cantidad: item.cantidad
          }
        });
      }

      return venta;
    });

    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ message: "Error al procesar venta", error: err.message });
  }
};

const getSalesByDay = async (req, res) => {
  const { date } = req.query; // Formato YYYY-MM-DD
  try {
    const sales = await prisma.venta.findMany({
      where: {
        fecha: {
          gte: new Date(date + "T00:00:00Z"),
          lte: new Date(date + "T23:59:59Z")
        }
      },
      include: { usuario: true, detalles: { include: { producto: true } } }
    });
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: "Error al obtener ventas" });
  }
};

module.exports = { createSale, getSalesByDay };
