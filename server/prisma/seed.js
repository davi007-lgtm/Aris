const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  // Crear Admin
  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      nombre: 'Administrador Boss',
      email: 'admin@test.com',
      password: hashedPassword,
      rol: 'ADMIN'
    }
  });

  // Crear Categorías iniciales
  await prisma.categoria.createMany({
    data: [
      { nombre: 'Bebidas', descripcion: 'Refrescos, jugos, agua' },
      { nombre: 'Snacks', descripcion: 'Papas, galletas, dulces' },
      { nombre: 'Limpieza', descripcion: 'Detergentes, jabones' }
    ],
    skipDuplicates: true
  });

  console.log('Seeding exitoso. Admin:', admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
