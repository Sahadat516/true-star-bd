const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const baseServices = [
  { name: 'ChatGPT Plus', icon: 'openai', cat: 'cat_ai_text' },
  { name: 'Claude Pro', icon: 'anthropic', cat: 'cat_ai_text' },
  { name: 'Gemini Advanced', icon: 'google', cat: 'cat_ai_text' },
  { name: 'Midjourney', icon: 'midjourney', cat: 'cat_ai_image' },
  { name: 'Perplexity Pro', icon: 'perplexity', cat: 'cat_ai_text' },
  { name: 'Jasper AI', icon: 'jasper', cat: 'cat_ai_text' },
  { name: 'Copy.ai', icon: 'copyai', cat: 'cat_ai_text' },
  { name: 'Writesonic', icon: 'writesonic', cat: 'cat_ai_text' },
  { name: 'Synthesia', icon: 'synthesia', cat: 'cat_ai_video' },
  { name: 'Runway', icon: 'runway', cat: 'cat_ai_video' },
  { name: 'HeyGen', icon: 'heygen', cat: 'cat_ai_video' },
  { name: 'Leonardo AI', icon: 'leonardoai', cat: 'cat_ai_image' },
  { name: 'Ideogram', icon: 'ideogram', cat: 'cat_ai_image' },
  { name: 'Canva Pro', icon: 'canva', cat: 'cat_web_design' },
  { name: 'Figma Professional', icon: 'figma', cat: 'cat_web_design' },
  { name: 'Notion AI', icon: 'notion', cat: 'cat_ai_text' },
  { name: 'GitHub Copilot', icon: 'github', cat: 'cat_coding' },
  { name: 'Cursor Pro', icon: 'cursor', cat: 'cat_coding' },
  { name: 'Vercel Pro', icon: 'vercel', cat: 'cat_coding' },
  { name: 'Adobe Firefly', icon: 'adobe', cat: 'cat_ai_image' },
  { name: 'ElevenLabs', icon: 'elevenlabs', cat: 'cat_ai_audio' },
  { name: 'Murf AI', icon: 'murf', cat: 'cat_ai_audio' },
  { name: 'Descript', icon: 'descript', cat: 'cat_ai_video' },
  { name: 'Hugging Face', icon: 'huggingface', cat: 'cat_coding' },
  { name: 'Replicate', icon: 'replicate', cat: 'cat_coding' },
  { name: 'Mistral AI', icon: 'mistral', cat: 'cat_ai_text' },
  { name: 'Stability AI', icon: 'stabilityai', cat: 'cat_ai_image' },
  { name: 'Cohere', icon: 'cohere', cat: 'cat_ai_text' },
  { name: 'Llama (Meta)', icon: 'meta', cat: 'cat_ai_text' },
  { name: 'LangChain', icon: 'langchain', cat: 'cat_coding' },
  { name: 'Pinecone', icon: 'pinecone', cat: 'cat_coding' },
  { name: 'Weights & Biases', icon: 'weightsandbiases', cat: 'cat_coding' },
  { name: 'Replika', icon: 'replika', cat: 'cat_ai_text' },
  { name: 'Character.ai', icon: 'characterai', cat: 'cat_ai_text' },
  { name: 'Phind', icon: 'phind', cat: 'cat_coding' },
  { name: 'You.com', icon: 'you', cat: 'cat_ai_text' },
  { name: 'Grammarly Premium', icon: 'grammarly', cat: 'cat_ai_text' },
  { name: 'QuillBot Premium', icon: 'quillbot', cat: 'cat_ai_text' },
  { name: 'Rytr', icon: 'rytr', cat: 'cat_ai_text' },
  { name: 'Surfer SEO', icon: 'surferseo', cat: 'cat_seo' },
  { name: 'Semrush', icon: 'semrush', cat: 'cat_seo' },
  { name: 'Ahrefs', icon: 'ahrefs', cat: 'cat_seo' },
  { name: 'Webflow', icon: 'webflow', cat: 'cat_web_design' },
  { name: 'Framer', icon: 'framer', cat: 'cat_web_design' },
  { name: 'Wix Premium', icon: 'wix', cat: 'cat_web_design' },
  { name: 'Shopify Advanced', icon: 'shopify', cat: 'cat_web_design' },
  { name: 'Tome', icon: 'tome', cat: 'cat_ai_text' },
  { name: 'Gamma', icon: 'gamma', cat: 'cat_ai_text' },
  { name: 'Grok (xAI)', icon: 'x', cat: 'cat_ai_text' },
  { name: 'OpenAI API', icon: 'openai', cat: 'cat_coding' },
];

const variations = [
  { suffix: '1 Month (Private)', multiplier: 1 },
  { suffix: '3 Months (Private)', multiplier: 2.8 },
  { suffix: '6 Months (Private)', multiplier: 5.5 },
  { suffix: '1 Year (Private)', multiplier: 10 },
  { suffix: 'Lifetime Access', multiplier: 25 },
  { suffix: '1 Month (Shared Account)', multiplier: 0.4 },
  { suffix: '3 Months (Shared Account)', multiplier: 1.1 },
  { suffix: '6 Months (Shared Account)', multiplier: 2.0 },
  { suffix: '1 Year (Shared Account)', multiplier: 3.5 },
  { suffix: 'Pro Plan Upgrade (Own Email)', multiplier: 1.2 },
  { suffix: 'Team Plan (5 Users)', multiplier: 4.5 },
  { suffix: 'Enterprise Plan', multiplier: 9.0 },
  { suffix: 'API Key ($50 Credit)', multiplier: 1.0 },
  { suffix: 'API Key ($100 Credit)', multiplier: 1.9 },
  { suffix: 'Student License', multiplier: 0.6 },
  { suffix: 'Educational License', multiplier: 0.5 },
  { suffix: 'Business Edition', multiplier: 2.5 },
  { suffix: 'Developer Edition', multiplier: 2.0 },
  { suffix: 'Agency License', multiplier: 8.0 },
  { suffix: 'Reseller Panel', multiplier: 15.0 },
];

async function main() {
  console.log('Cleaning up existing products...');
  try { await prisma.review.deleteMany({}); } catch(e){}
  try { await prisma.orderItem.deleteMany({}); } catch(e){}
  try { await prisma.productVariant.deleteMany({}); } catch(e){}
  try { await prisma.product.deleteMany({}); } catch(e){}
  try { await prisma.category.deleteMany({}); } catch(e){}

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

  let vendor = await prisma.vendor.findFirst({ where: { userId: admin.id } });
  if (!vendor) {
    vendor = await prisma.vendor.create({
      data: {
        businessName: 'True Star BD Official',
        userId: admin.id
      }
    });
  }

  const categories = [
    { id: 'cat_ai_text', name: 'AI Text Generators', slug: 'ai-text' },
    { id: 'cat_ai_image', name: 'AI Image Generators', slug: 'ai-image' },
    { id: 'cat_ai_video', name: 'AI Video & Audio', slug: 'ai-video' },
    { id: 'cat_ai_audio', name: 'AI Audio & Voice', slug: 'ai-audio' },
    { id: 'cat_coding', name: 'AI Coding Tools', slug: 'ai-coding' },
    { id: 'cat_seo', name: 'SEO & Marketing', slug: 'seo-marketing' },
    { id: 'cat_web_design', name: 'Web Design & Creative', slug: 'web-design' },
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

  console.log('Seeding 1000 AI/Web tools...');
  
  const productsToCreate = [];
  let count = 0;

  for (const service of baseServices) {
    const basePrice = Math.floor(Math.random() * 500) + 100; // Base price BDT 100-600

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

  for (let i = 0; i < productsToCreate.length; i++) {
    const p = productsToCreate[i];
    await prisma.product.create({
      data: {
        id: `prod_ai_${i}`,
        name: p.name,
        slug: p.slug,
        description: `Premium ${p.name} with instant delivery and 24/7 support. 100% genuine and official access.`,
        price: p.price,
        salePrice: p.price,
        stock: 999,
        isActive: true,
        isApproved: true,
        image: p.image,
        images: JSON.stringify([p.image]),
        vendorId: vendor.id,
        categoryId: p.categoryId,
        tags: JSON.stringify([p.categoryId.replace('cat_', ''), 'ai']),
      }
    });
    if (i % 100 === 0 && i > 0) console.log(`Inserted ${i} AI products...`);
  }

  console.log('1000 AI & Web tools seeded successfully!');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
