const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Ventas del día
    const todaySales = await prisma.venta.aggregate({
      where: { fecha: { gte: today } },
      _sum: { total: true }
    });

    // Productos bajo stock
    const lowStockCount = await prisma.producto.count({
      where: { stock: { lte: prisma.producto.stock_minimo } }
    });

    // Total de productos
    const totalProducts = await prisma.producto.count();

    // Actividad reciente (últimas 5 ventas)
    const recentSales = await prisma.venta.findMany({
      take: 5,
      orderBy: { fecha: 'desc' },
      include: { usuario: true }
    });

    res.json({
      todaySales: todaySales._sum.total || 0,
      lowStockCount,
      totalProducts,
      recentSales
    });
  } catch (err) {
    res.status(500).json({ message: "Error al obtener estadísticas", error: err.message });
  }
};

module.exports = { getStats };
