const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const subProducts = [
  { slug: 'netflix-premium', name: 'Netflix Premium', price: 1500, category: 'Subscriptions', image: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=600&h=800&fit=crop&q=80' },
  { slug: 'spotify-premium', name: 'Spotify Premium', price: 900, category: 'Subscriptions', image: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=600&h=800&fit=crop&q=80' },
  { slug: 'youtube-premium', name: 'YouTube Premium', price: 1200, category: 'Subscriptions', image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&h=800&fit=crop&q=80' },
  { slug: 'discord-nitro', name: 'Discord Nitro', price: 1500, category: 'Subscriptions', image: 'https://images.unsplash.com/photo-1614680376408-16e3cdae7826?w=600&h=800&fit=crop&q=80' },
  { slug: 'chatgpt-plus', name: 'ChatGPT Plus', price: 2000, category: 'AI Tools', image: 'https://images.unsplash.com/photo-1676299081847-824916de030a?w=600&h=800&fit=crop&q=80' },
  { slug: 'midjourney-pro', name: 'Midjourney Pro', price: 3000, category: 'AI Tools', image: 'https://images.unsplash.com/photo-1684369175836-7c918f0cb5a9?w=600&h=800&fit=crop&q=80' },
  { slug: 'canva-pro', name: 'Canva Pro', price: 1000, category: 'Software', image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&h=800&fit=crop&q=80' },
  { slug: 'microsoft-365', name: 'Microsoft 365', price: 1800, category: 'Software', image: 'https://images.unsplash.com/photo-1633419461186-7d40a38105ec?w=600&h=800&fit=crop&q=80' },
  { slug: 'adobe-creative-cloud', name: 'Adobe Creative Cloud', price: 3500, category: 'Software', image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&h=800&fit=crop&q=80' },
  { slug: 'xbox-game-pass', name: 'Xbox Game Pass', price: 1500, category: 'Gaming Subs', image: 'https://images.unsplash.com/photo-1605901309584-818e25960b8f?w=600&h=800&fit=crop&q=80' },
  { slug: 'playstation-plus', name: 'PlayStation Plus', price: 1800, category: 'Gaming Subs', image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600&h=800&fit=crop&q=80' },
];

async function main() {
  console.log('Seeding Subscription products...');
  
  let admin = await prisma.user.findFirst({ where: { email: 'admin@truestarbd.com' } });

  const categoryNames = [...new Set(subProducts.map(g => g.category))];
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

  for (const product of subProducts) {
    const catSlug = product.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        price: product.price,
        images: JSON.stringify([product.image]),
        image: product.image
      },
      create: {
        id: `prod_${product.slug}`,
        name: product.name,
        slug: product.slug,
        description: `Premium ${product.name} subscription. Instant delivery!`,
        price: product.price,
        salePrice: product.price,
        stock: 999,
        isActive: true,
        image: product.image,
        images: JSON.stringify([product.image]),
        vendor: { connect: { id: vendor.id } },
        category: { connect: { slug: catSlug } },
        tags: JSON.stringify([catSlug]),
        variants: {
          create: [
            { name: '1 Month', price: product.price, stock: 100 },
            { name: '6 Months', price: product.price * 5, stock: 999 },
            { name: '1 Year', price: product.price * 10, stock: 50 }
          ]
        }
      }
    });
  }
  
  console.log('Subscription products seeded successfully!');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
