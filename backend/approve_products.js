const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  await prisma.product.updateMany({
    data: { isApproved: true }
  });
  console.log('All products set to approved!');
}
main().catch(console.error).finally(() => prisma.$disconnect());
