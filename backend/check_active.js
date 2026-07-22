const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const count = await prisma.product.count({where:{isActive:true,isApproved:true}});
  console.log('Active and Approved products:', count);
}
main().catch(console.error).finally(() => prisma.$disconnect());
