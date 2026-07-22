const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const baseServices = [
  { name: 'ChatGPT Plus', icon: 'openai', cat: 'cat_ai' },
  { name: 'Claude Pro', icon: 'anthropic', cat: 'cat_ai' },
  { name: 'Midjourney', icon: 'midjourney', cat: 'cat_ai' },
  { name: 'Canva Pro', icon: 'canva', cat: 'cat_software' },
  { name: 'Adobe Creative Cloud', icon: 'adobe', cat: 'cat_software' },
  { name: 'Microsoft 365', icon: 'microsoft', cat: 'cat_software' },
  { name: 'Windows 11 Pro', icon: 'windows', cat: 'cat_software' },
  { name: 'Google Workspace', icon: 'google', cat: 'cat_software' },
  { name: 'GitHub Copilot', icon: 'github', cat: 'cat_software' },
  { name: 'JetBrains All Products', icon: 'jetbrains', cat: 'cat_software' },
  { name: 'Figma Professional', icon: 'figma', cat: 'cat_software' },
  { name: 'Notion Plus', icon: 'notion', cat: 'cat_software' },
  { name: 'Slack Pro', icon: 'slack', cat: 'cat_software' },
  { name: 'Zoom Pro', icon: 'zoom', cat: 'cat_software' },
  { name: 'Discord Nitro', icon: 'discord', cat: 'cat_subs' },
  { name: 'Grammarly Premium', icon: 'grammarly', cat: 'cat_software' },
  { name: 'ExpressVPN', icon: 'expressvpn', cat: 'cat_software' },
  { name: 'NordVPN', icon: 'nordvpn', cat: 'cat_software' },
  { name: 'Kaspersky Premium', icon: 'kaspersky', cat: 'cat_software' },
  { name: 'Bitdefender Total', icon: 'bitdefender', cat: 'cat_software' },
  { name: 'Netflix Premium', icon: 'netflix', cat: 'cat_subs' },
  { name: 'Spotify Premium', icon: 'spotify', cat: 'cat_subs' },
  { name: 'YouTube Premium', icon: 'youtube', cat: 'cat_subs' },
  { name: 'Prime Video', icon: 'amazonprime', cat: 'cat_subs' },
  { name: 'Disney+', icon: 'disney', cat: 'cat_subs' },
  { name: 'Hulu', icon: 'hulu', cat: 'cat_subs' },
  { name: 'HBO Max', icon: 'hbo', cat: 'cat_subs' },
  { name: 'Crunchyroll', icon: 'crunchyroll', cat: 'cat_subs' },
  { name: 'Xbox Game Pass', icon: 'xbox', cat: 'cat_gaming' },
  { name: 'PlayStation Plus', icon: 'playstation', cat: 'cat_gaming' },
  { name: 'Nintendo Switch Online', icon: 'nintendo', cat: 'cat_gaming' },
  { name: 'Steam Wallet', icon: 'steam', cat: 'cat_gaming' },
  { name: 'Valorant Points', icon: 'valorant', cat: 'cat_gaming' },
  { name: 'League of Legends RP', icon: 'leagueoflegends', cat: 'cat_gaming' },
  { name: 'Roblox Robux', icon: 'roblox', cat: 'cat_gaming' },
  { name: 'Fortnite V-Bucks', icon: 'epicgames', cat: 'cat_gaming' },
  { name: 'Apex Legends Coins', icon: 'ea', cat: 'cat_gaming' },
  { name: 'PUBG Mobile UC', icon: 'pubg', cat: 'cat_gaming' },
  { name: 'Free Fire Diamonds', icon: 'garena', cat: 'cat_gaming' },
  { name: 'Genshin Impact Genesis', icon: 'hoyoverse', cat: 'cat_gaming' },
  { name: 'World of Warcraft Time', icon: 'blizzardentertainment', cat: 'cat_gaming' },
  { name: 'Dropbox Plus', icon: 'dropbox', cat: 'cat_software' },
  { name: 'Google Drive One', icon: 'googledrive', cat: 'cat_software' },
  { name: 'OneDrive', icon: 'microsoftonedrive', cat: 'cat_software' },
  { name: 'iCloud+', icon: 'icloud', cat: 'cat_software' },
  { name: '1Password', icon: '1password', cat: 'cat_software' },
  { name: 'LastPass Premium', icon: 'lastpass', cat: 'cat_software' },
  { name: 'Visa Virtual Card', icon: 'visa', cat: 'cat_cards' },
  { name: 'Mastercard VCC', icon: 'mastercard', cat: 'cat_cards' },
  { name: 'Google Play Gift Card', icon: 'googleplay', cat: 'cat_giftcards' },
  { name: 'Apple iTunes Card', icon: 'apple', cat: 'cat_giftcards' },
];

const variations = [
  { suffix: '1 Month', multiplier: 1 },
  { suffix: '3 Months', multiplier: 2.8 },
  { suffix: '6 Months', multiplier: 5.5 },
  { suffix: '1 Year', multiplier: 10 },
  { suffix: 'Lifetime', multiplier: 25 },
  { suffix: 'Family Plan (1 Month)', multiplier: 1.5 },
  { suffix: 'Family Plan (1 Year)', multiplier: 15 },
  { suffix: 'Shared Account', multiplier: 0.5 },
  { suffix: 'Private Account', multiplier: 1.2 },
  { suffix: 'Student Edition', multiplier: 0.7 },
  { suffix: 'Enterprise License', multiplier: 5 },
  { suffix: 'Pro Tier', multiplier: 1.3 },
  { suffix: 'Starter Pack', multiplier: 0.8 },
  { suffix: 'Business Edition', multiplier: 4 },
  { suffix: 'Upgrade Key', multiplier: 1.1 },
  { suffix: 'Gift Card $10', multiplier: 1 },
  { suffix: 'Gift Card $25', multiplier: 2.5 },
  { suffix: 'Gift Card $50', multiplier: 5 },
  { suffix: 'Gift Card $100', multiplier: 10 },
  { suffix: 'Gift Card $200', multiplier: 20 },
];

async function main() {
  console.log('Seeding 1000+ premium products...');
  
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

  const categories = [
    { id: 'cat_ai', name: 'AI Tools', slug: 'ai-tools' },
    { id: 'cat_software', name: 'Software', slug: 'software' },
    { id: 'cat_subs', name: 'Subscriptions', slug: 'subscriptions' },
    { id: 'cat_gaming', name: 'Gaming', slug: 'gaming' },
    { id: 'cat_cards', name: 'Payment Cards', slug: 'payment-cards' },
    { id: 'cat_giftcards', name: 'Gift Cards', slug: 'gift-cards' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { id: cat.id, name: cat.name },
      create: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        isActive: true
      }
    });
  }

  let vendor = await prisma.vendor.findFirst({ where: { userId: admin.id } });
  if (!vendor) {
    vendor = await prisma.vendor.create({
      data: {
        businessName: 'True Star BD Official',
        userId: admin.id
      }
    });
  }

  // Create 1000+ products
  let count = 0;
  
  // We do it in chunks to avoid overwhelming Prisma or the SQLite/PG DB
  const productsToCreate = [];

  for (const service of baseServices) {
    const basePrice = Math.floor(Math.random() * 500) + 100; // Base price between 100 and 600

    for (const v of variations) {
      count++;
      const name = `${service.name} - ${v.suffix}`;
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const price = Math.floor(basePrice * v.multiplier);
      const image = `https://cdn.simpleicons.org/${service.icon}/white`;
      
      productsToCreate.push({
        slug,
        name,
        price,
        image,
        categoryId: service.cat,
      });
    }
  }

  console.log(`Prepared ${productsToCreate.length} products. Inserting...`);
  
  for (let i = 0; i < productsToCreate.length; i++) {
    const p = productsToCreate[i];
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        price: p.price,
        images: JSON.stringify([p.image]),
        stock: 999
      },
      create: {
        id: `prod_bulk_${i}`,
        name: p.name,
        slug: p.slug,
        description: `Premium ${p.name} with instant delivery and 24/7 support. Official and verified!`,
        price: p.price,
        salePrice: p.price,
        stock: 999,
        isActive: true,
        image: p.image,
        images: JSON.stringify([p.image]),
        vendor: { connect: { id: vendor.id } },
        category: { connect: { id: p.categoryId } },
        tags: JSON.stringify([p.categoryId.replace('cat_', '')]),
      }
    });
    if (i % 100 === 0 && i > 0) console.log(`Inserted ${i} products...`);
  }

  console.log('1000+ Premium products seeded successfully!');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
