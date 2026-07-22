import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.riskPolicy.upsert({
    where: { name: 'BlockTorExitNodes' },
    update: {},
    create: {
      name: 'BlockTorExitNodes',
      condition: { isTorExitNode: true },
      action: 'DENY',
      priority: 100,
      isActive: true,
    },
  });
}
main();
