const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const processEscrowReleases = async () => {
  try {
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);

    const orders = await prisma.order.findMany({
      where: {
        status: 'COMPLETED',
        escrowReleased: false,
        resolvedAt: { lte: fifteenDaysAgo },
        vendorId: { not: null }
      },
      include: { items: true }
    });

    for (const order of orders) {
      const earnings = order.items.reduce((s, i) => s + (i.vendorEarnings || 0), 0);

      await prisma.$transaction([
        prisma.vendor.update({
          where: { id: order.vendorId },
          data: {
            pendingBalance: { decrement: earnings },
            availableBalance: { increment: earnings },
            totalEarnings: { increment: earnings }
          }
        }),
        prisma.order.update({
          where: { id: order.id },
          data: { escrowReleased: true }
        })
      ]);
    }
    
    if (orders.length > 0) {
      console.log(`Processed escrow release for ${orders.length} orders.`);
    }
  } catch (error) {
    console.error('Error processing escrow:', error);
  }
};

module.exports = { processEscrowReleases };
