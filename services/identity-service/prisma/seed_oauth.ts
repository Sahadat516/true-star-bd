import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.providerConfiguration.upsert({
    where: { provider: 'GOOGLE' },
    update: {},
    create: {
      provider: 'GOOGLE',
      clientId: 'mock_client_id',
      discoveryUrl: 'https://accounts.google.com/.well-known/openid-configuration',
      scopes: ['openid', 'email', 'profile'],
    },
  });
}
main();
