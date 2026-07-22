const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const g2gGames = [
  { slug: 'world-of-warcraft', name: 'World of Warcraft', price: 1500, category: 'MMORPG', image: 'https://static-cdn.jtvnw.net/ttv-boxart/18122-285x380.jpg' },
  { slug: 'league-of-legends', name: 'League of Legends', price: 1000, category: 'MOBA', image: 'https://static-cdn.jtvnw.net/ttv-boxart/21779-285x380.jpg' },
  { slug: 'valorant', name: 'Valorant', price: 1200, category: 'Shooter', image: 'https://static-cdn.jtvnw.net/ttv-boxart/516575-285x380.jpg' },
  { slug: 'cs2', name: 'Counter-Strike 2', price: 2500, category: 'Shooter', image: 'https://steamcdn-a.akamaihd.net/steam/apps/730/library_600x900.jpg' },
  { slug: 'pubg-mobile', name: 'PUBG Mobile', price: 900, category: 'Mobile', image: 'https://static-cdn.jtvnw.net/ttv-boxart/510344-285x380.jpg' },
  { slug: 'osrs', name: 'Old School RuneScape', price: 500, category: 'MMORPG', image: 'https://static-cdn.jtvnw.net/ttv-boxart/11832_IGDB-285x380.jpg' },
  { slug: 'genshin-impact', name: 'Genshin Impact', price: 1500, category: 'RPG', image: 'https://static-cdn.jtvnw.net/ttv-boxart/514908_IGDB-285x380.jpg' },
  { slug: 'ea-sports-fc-24', name: 'EA Sports FC 24', price: 3500, category: 'Sports', image: 'https://steamcdn-a.akamaihd.net/steam/apps/2195250/library_600x900.jpg' },
  { slug: 'path-of-exile', name: 'Path of Exile', price: 100, category: 'RPG', image: 'https://steamcdn-a.akamaihd.net/steam/apps/238960/library_600x900.jpg' },
  { slug: 'diablo-iv', name: 'Diablo IV', price: 4000, category: 'RPG', image: 'https://static-cdn.jtvnw.net/ttv-boxart/515024-285x380.jpg' },
  { slug: 'fortnite', name: 'Fortnite', price: 800, category: 'Shooter', image: 'https://static-cdn.jtvnw.net/ttv-boxart/33214-285x380.jpg' },
  { slug: 'apex-legends', name: 'Apex Legends', price: 1100, category: 'Shooter', image: 'https://steamcdn-a.akamaihd.net/steam/apps/1172470/library_600x900.jpg' },
  { slug: 'gta-v', name: 'Grand Theft Auto V', price: 2000, category: 'RPG', image: 'https://steamcdn-a.akamaihd.net/steam/apps/271590/library_600x900.jpg' },
  { slug: 'roblox', name: 'Roblox', price: 400, category: 'MMORPG', image: 'https://static-cdn.jtvnw.net/ttv-boxart/11801_IGDB-285x380.jpg' },
  { slug: 'minecraft', name: 'Minecraft', price: 1800, category: 'Survival', image: 'https://static-cdn.jtvnw.net/ttv-boxart/27471_IGDB-285x380.jpg' },
  { slug: 'rust', name: 'Rust', price: 2200, category: 'Survival', image: 'https://steamcdn-a.akamaihd.net/steam/apps/252490/library_600x900.jpg' },
  { slug: 'rocket-league', name: 'Rocket League', price: 1000, category: 'Sports', image: 'https://static-cdn.jtvnw.net/ttv-boxart/30921-285x380.jpg' },
  { slug: 'free-fire', name: 'Free Fire', price: 500, category: 'Mobile', image: 'https://static-cdn.jtvnw.net/ttv-boxart/502732_IGDB-285x380.jpg' },
  { slug: 'mobile-legends', name: 'Mobile Legends', price: 750, category: 'Mobile', image: 'https://static-cdn.jtvnw.net/ttv-boxart/495064_IGDB-285x380.jpg' },
  { slug: 'dota-2', name: 'Dota 2', price: 1500, category: 'MOBA', image: 'https://steamcdn-a.akamaihd.net/steam/apps/570/library_600x900.jpg' },
];

async function main() {
  console.log('Seeding G2G games...');
  
  let admin = await prisma.user.findFirst({ where: { email: 'admin@truestarbd.com' } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        id: 'admin_1',
        email: 'admin@truestarbd.com',
        firstName: 'System',
        lastName: 'Admin',
        role: 'ADMIN',
        emailVerified: true,
        password: 'hashed_password'
      }
    });
  }

  const categoryNames = [...new Set(g2gGames.map(g => g.category))];
  for (const catName of categoryNames) {
    const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await prisma.category.upsert({
      where: { slug: slug },
      update: { name: catName },
      create: {
        id: `cat_${slug}`,
        name: catName,
        slug: slug,
        isActive: true
      }
    });
  }

  let vendor = await prisma.vendor.findFirst({ where: { userId: admin.id } });
  if (!vendor) {
    vendor = await prisma.vendor.create({
      data: {
        businessName: 'G2G Games Vendor',
        userId: admin.id
      }
    });
  }

  for (const game of g2gGames) {
    const catSlug = game.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await prisma.product.upsert({
      where: { slug: game.slug },
      update: {
        price: game.price,
        images: JSON.stringify([game.image]),
        image: game.image
      },
      create: {
        id: `prod_${game.slug}`,
        name: game.name,
        slug: game.slug,
        description: `Buy items, accounts, and gold for ${game.name}. Safe and fast delivery just like G2G!`,
        price: game.price,
        salePrice: game.price,
        stock: 9999,
        isActive: true,
        image: game.image,
        images: JSON.stringify([game.image]),
        vendor: { connect: { id: vendor.id } },
        category: { connect: { slug: catSlug } },
        tags: JSON.stringify([catSlug]),
        variants: {
          create: [
            { name: 'Accounts', price: game.price * 2, stock: 100 },
            { name: 'Gold/Coins', price: game.price, stock: 9999 },
            { name: 'Boosting', price: game.price * 5, stock: 50 }
          ]
        }
      }
    });
  }
  
  console.log('G2G Games seeded successfully!');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
