import { SellerRepository } from '../repository/SellerRepository';
import { SellerStatusCode } from '../domain/ValueObjects';
import { SellerTransitionHistory } from '../domain/SellerTransitionHistory';

// Mock ID generator for scaffolding (use a robust UUID library in production)
const generateId = () => Math.random().toString(36).substring(7);

export class ActivateSeller {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string, actor: string, reason: string, correlationId: string): Promise<void> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    seller.transitionState(SellerStatusCode.Active, actor, reason, correlationId, generateId());
    await this.repository.update(seller);
  }
}

export class SuspendSeller {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string, actor: string, reason: string, correlationId: string): Promise<void> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    seller.transitionState(SellerStatusCode.Suspended, actor, reason, correlationId, generateId());
    await this.repository.update(seller);
  }
}

export class RestrictSeller {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string, actor: string, reason: string, correlationId: string): Promise<void> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    seller.transitionState(SellerStatusCode.Restricted, actor, reason, correlationId, generateId());
    await this.repository.update(seller);
  }
}

export class CloseSeller {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string, actor: string, reason: string, correlationId: string): Promise<void> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    seller.transitionState(SellerStatusCode.Closed, actor, reason, correlationId, generateId());
    await this.repository.update(seller);
  }
}

export class ArchiveSeller {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string, actor: string, reason: string, correlationId: string): Promise<void> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    seller.transitionState(SellerStatusCode.Archived, actor, reason, correlationId, generateId());
    await this.repository.archive(sellerId);
  }
}

export class RestoreSeller {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string, actor: string, reason: string, correlationId: string): Promise<void> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    seller.restore(actor, reason, correlationId, generateId());
    await this.repository.restore(sellerId);
  }
}

export class GetLifecycleHistory {
  constructor(private repository: SellerRepository) {} 
  async execute(sellerId: string): Promise<SellerTransitionHistory[]> {
    const seller = await this.repository.findById(sellerId);
    if (!seller) throw new Error('Seller not found');
    return seller.transitionHistory;
  }
}
