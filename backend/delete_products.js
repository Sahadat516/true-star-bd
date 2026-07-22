const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Deleting all existing products...');
  try {
    await prisma.productVariant.deleteMany({});
  } catch(e) { console.log(e); }
  
  try {
    await prisma.product.deleteMany({});
  } catch(e) { console.log(e); }
  
  try {
    await prisma.category.deleteMany({});
  } catch(e) { console.log(e); }
  
  console.log('Deleted successfully.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
