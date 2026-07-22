import { SellerRepository } from '../repository/SellerRepository';
import { SellerOperationalStatus, SellerVisibility } from '../domain/ValueObjects';
import { SellerStatusHistory, SellerAvailabilityService } from '../domain/SellerStatus';

// Mock ID generator
const generateId = () => Math.random().toString(36).substring(7);

export class UpdateSellerStatus {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string, status: SellerOperationalStatus, actor: string, reason: string, correlationId: string): Promise<void> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    seller.updateOperationalStatus(status, actor, reason, correlationId, generateId());
    await this.repository.update(seller);
  }
}

export class UpdateVisibility {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string, visibility: SellerVisibility, actor: string, reason: string, correlationId: string): Promise<void> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    seller.updateVisibility(visibility, actor, reason, correlationId, generateId());
    await this.repository.update(seller);
  }
}

export class GetSellerStatus {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string) {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    return {
      lifecycle: seller.status,
      operationalStatus: seller.operationalStatus,
      visibility: seller.visibility,
      flags: Array.from(seller.flags.getAll())
    };
  }
}

export class ResolveAvailability {
  constructor(private repository: SellerRepository, private availabilityService: SellerAvailabilityService) {}
  async execute(sellerId: string): Promise<boolean> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) return false;
    return this.availabilityService.resolveAvailability(seller.operationalStatus, seller.visibility, seller.status);
  }
}

export class GetStatusHistory {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string): Promise<SellerStatusHistory[]> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    return seller.statusHistory;
  }
}
