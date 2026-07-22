import { PaymentAggregate, Money } from '../../domain/PaymentAggregate';
import { EscrowService } from './EscrowService';

export class PaymentService {
  constructor(private readonly escrowService: EscrowService) {}

  /**
   * Processes a successful payment, takes the platform commission, and sends the rest to Escrow.
   */
  async processPaymentAndSplit(paymentId: string, orderId: string, totalAmount: number, sellerId: string) {
    const payment = PaymentAggregate.initiate(paymentId, orderId, new Money(totalAmount, 'USD'));
    
    // Simulate Gateway Capture
    payment.capture();

    // Business Logic: 10% Platform Fee
    const platformFee = totalAmount * 0.10;
    const sellerRevenue = totalAmount - platformFee;

    // Send Seller's portion to secure Escrow
    await this.escrowService.holdInEscrow(sellerId, orderId, sellerRevenue, 'USD');

    return {
      paymentId: payment.id,
      status: payment.status,
      breakdown: {
        totalCharged: totalAmount,
        platformFee: platformFee,
        escrowedForSeller: sellerRevenue
      }
    };
  }
}
