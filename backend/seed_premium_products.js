const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const products = [
  { slug: 'chatgpt-plus', name: 'ChatGPT Plus', price: 2000, categoryId: 'cat_ai', image: 'https://images.unsplash.com/photo-1676299081847-824916de030a?w=600&q=80', bg: 'linear-gradient(135deg, #059669, #064e3b)' },
  { slug: 'claude-pro', name: 'Claude Pro', price: 2000, categoryId: 'cat_ai', image: 'https://images.unsplash.com/photo-1684369175836-7c918f0cb5a9?w=600&q=80', bg: 'linear-gradient(135deg, #d97757, #9a3412)' },
  { slug: 'canva-pro', name: 'Canva Pro', price: 1299, categoryId: 'cat_software', image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&q=80', bg: 'linear-gradient(135deg, #0ea5e9, #4f46e5)' },
  { slug: 'gemini-advanced', name: 'Gemini Advanced', price: 1999, categoryId: 'cat_ai', image: 'https://images.unsplash.com/photo-1707746067067-17eb9c4b7b3b?w=600&q=80', bg: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' },
  { slug: 'netflix-premium', name: 'Netflix Premium', price: 2299, categoryId: 'cat_subs', image: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=600&q=80', bg: 'linear-gradient(135deg, #ef4444, #7f1d1d)' },
  { slug: 'youtube-premium', name: 'YouTube Premium', price: 1399, categoryId: 'cat_subs', image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&q=80', bg: 'linear-gradient(135deg, #ff0000, #7f0000)' },
  { slug: 'perplexity-pro', name: 'Perplexity Pro', price: 2000, categoryId: 'cat_ai', image: 'https://images.unsplash.com/photo-1674027444485-cec3da58eef4?w=600&q=80', bg: 'linear-gradient(135deg, #1e293b, #020617)' },
  { slug: 'microsoft-365', name: 'Microsoft 365', price: 999, categoryId: 'cat_software', image: 'https://images.unsplash.com/photo-1633419461186-7d40a38105ec?w=600&q=80', bg: 'linear-gradient(135deg, #f97316, #c2410c)' },
  { slug: 'grok-premium', name: 'Grok (X Premium)', price: 1600, categoryId: 'cat_ai', image: 'https://images.unsplash.com/photo-1611605698335-8b1569810432?w=600&q=80', bg: 'linear-gradient(135deg, #334155, #0f172a)' },
  { slug: 'ideogram-plus', name: 'Ideogram Plus', price: 2000, categoryId: 'cat_ai', image: 'https://images.unsplash.com/photo-1686191553073-455a2a222383?w=600&q=80', bg: 'linear-gradient(135deg, #14b8a6, #0f766e)' },
  { slug: 'adobe-photoshop', name: 'Adobe Photoshop', price: 2299, categoryId: 'cat_software', image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&q=80', bg: 'linear-gradient(135deg, #001E36, #31A8FF)' },
  { slug: 'adobe-illustrator', name: 'Adobe Illustrator', price: 2299, categoryId: 'cat_software', image: 'https://images.unsplash.com/photo-1626785774625-ddcddc3445e9?w=600&q=80', bg: 'linear-gradient(135deg, #330000, #FF9A00)' },
  { slug: 'ms-word-office-365', name: 'MS Word (Office 365)', price: 699, categoryId: 'cat_software', image: 'https://images.unsplash.com/photo-1633419461186-7d40a38105ec?w=600&q=80', bg: 'linear-gradient(135deg, #185ABD, #2B579A)' },
  { slug: 'steam-wallet-50', name: 'Steam Wallet $50', price: 5000, categoryId: 'cat_gaming', image: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=600&q=80', bg: 'linear-gradient(135deg, #171a21, #66c0f4)' },
  { slug: 'valorant-4750-vp', name: 'Valorant 4750 VP', price: 4999, categoryId: 'cat_gaming', image: 'https://images.contentstack.io/v3/assets/bltb6530b271fddd0b1/bltc04e4637dbf8c4f9/5f20c15989e7cc4428383e2a/Valorant_2022_EP5-1_PlayVALORANT_Content_article_16x9_1920x1080.jpg', bg: 'linear-gradient(135deg, #111111, #ff4655)' },
  { slug: 'pubg-mobile-1500-uc', name: 'PUBG Mobile 1500 UC', price: 2499, categoryId: 'cat_gaming', image: 'https://www.pubgmobile.com/common/images/icon_logo.jpg', bg: 'linear-gradient(135deg, #F2A900, #ffb81c)' },
  { slug: 'visa-virtual-card-100', name: 'Visa Virtual Card $100', price: 10500, categoryId: 'cat_cards', image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=600&q=80', bg: 'linear-gradient(135deg, #1434CB, #1a1f71)' },
  { slug: 'mastercard-vcc-50', name: 'Mastercard VCC $50', price: 5500, categoryId: 'cat_cards', image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=600&q=80', bg: 'linear-gradient(135deg, #eb001b, #f79e1b)' },
  { slug: 'google-play-card-25', name: 'Google Play Card $25', price: 2500, categoryId: 'cat_giftcards', image: 'https://images.unsplash.com/photo-1607252654015-f84f1b212f71?w=600&q=80', bg: 'linear-gradient(135deg, #414141, #303030)' },
  { slug: 'apple-itunes-card-50', name: 'Apple iTunes Card $50', price: 5000, categoryId: 'cat_giftcards', image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=600&q=80', bg: 'linear-gradient(135deg, #000000, #333333)' }
];

async function main() {
  console.log('Seeding premium products...');
  
  // Create superadmin first if needed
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

  // Create Categories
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

  // Seed Products
  for (const prod of products) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        price: prod.price,
        images: JSON.stringify([prod.image]), // We store the image path in images array
      },
      create: {
        id: `prod_${prod.slug}`,
        name: prod.name,
        slug: prod.slug,
        description: `Premium ${prod.name} with instant delivery and 24/7 support. Buy now at the cheapest price!`,
        price: prod.price,
        salePrice: prod.price,
        stock: 999,
        isActive: true,
        image: prod.image,
        images: JSON.stringify([prod.image]),
        vendor: { connect: { id: vendor.id } },
        category: { connect: { id: prod.categoryId } },
        tags: JSON.stringify([prod.categoryId.replace('cat_', '')]),
        variants: {
          create: [
            { name: '1 Month', price: prod.price, stock: 999 },
            { name: '1 Year', price: prod.price * 10, stock: 999 }
          ]
        }
      }
    });
  }
  
  console.log('Premium products seeded successfully!');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
