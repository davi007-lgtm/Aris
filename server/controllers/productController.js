const { PrismaClient } = require('@prisma/client');
const multer = require('multer');
const path = require('path');
const prisma = new PrismaClient();

// Configuración de Multer para imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

const getProducts = async (req, res) => {
  try {
    const products = await prisma.producto.findMany({
      include: { categoria: true }
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Error al obtener productos" });
  }
};

const getProductByBarcode = async (req, res) => {
  const { code } = req.params;
  try {
    const product = await prisma.producto.findUnique({
      where: { codigo_barras: code },
      include: { categoria: true }
    });
    if (!product) return res.status(404).json({ message: "Producto no encontrado" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Error al buscar producto" });
  }
};

const createProduct = async (req, res) => {
  const { nombre, codigo_barras, precio_compra, precio_venta, stock, stock_minimo, categoria_id } = req.body;
  const imagen = req.file ? req.file.path : null;

  try {
    const newProduct = await prisma.producto.create({
      data: {
        nombre,
        codigo_barras,
        precio_compra: parseFloat(precio_compra),
        precio_venta: parseFloat(precio_venta),
        stock: parseInt(stock),
        stock_minimo: parseInt(stock_minimo),
        categoria_id: parseInt(categoria_id),
        imagen
      }
    });
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ message: "Error al crear producto", error: err.message });
  }
};

const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { nombre, codigo_barras, precio_compra, precio_venta, stock, stock_minimo, categoria_id, estado } = req.body;
  const imagen = req.file ? req.file.path : null;

  try {
    const data = {
      nombre,
      codigo_barras,
      precio_compra: parseFloat(precio_compra),
      precio_venta: parseFloat(precio_venta),
      stock: parseInt(stock),
      stock_minimo: parseInt(stock_minimo),
      categoria_id: parseInt(categoria_id),
      estado
    };
    if (imagen) data.imagen = imagen;

    const updated = await prisma.producto.update({
      where: { id: parseInt(id) },
      data
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: "Error al actualizar producto" });
  }
};

const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.producto.delete({ where: { id: parseInt(id) } });
    res.json({ message: "Producto eliminado" });
  } catch (err) {
    res.status(400).json({ message: "Error al eliminar producto" });
  }
};

module.exports = { getProducts, getProductByBarcode, createProduct, updateProduct, deleteProduct, upload };
