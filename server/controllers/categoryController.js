const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getCategories = async (req, res) => {
  try {
    const categories = await prisma.categoria.findMany();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: "Error al obtener categorías" });
  }
};

const createCategory = async (req, res) => {
  const { nombre, descripcion } = req.body;
  try {
    const newCategory = await prisma.categoria.create({
      data: { nombre, descripcion }
    });
    res.status(201).json(newCategory);
  } catch (err) {
    res.status(400).json({ message: "Error al crear categoría", error: err.message });
  }
};

const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;
  try {
    const updated = await prisma.categoria.update({
      where: { id: parseInt(id) },
      data: { nombre, descripcion }
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: "Error al actualizar categoría" });
  }
};

const deleteCategory = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.categoria.delete({ where: { id: parseInt(id) } });
    res.json({ message: "Categoría eliminada" });
  } catch (err) {
    res.status(400).json({ message: "Error al eliminar categoría. Verifique que no tenga productos asociados." });
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
