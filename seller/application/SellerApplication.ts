import { SellerRepository } from '../repository/SellerRepository';
import { SellerIdentityService } from '../domain/SellerIdentityServices';
import { SellerAggregate } from '../domain/SellerAggregate';
import { DuplicateSellerRegistration } from '../domain/SellerErrors';
import { DomainEvent } from '../domain/SellerEvents';
import { SellerTypeCode, SellerSlug, SellerDisplayName } from '../domain/ValueObjects';

// Domain Events for this Sprint
export class SellerRegistrationStarted implements DomainEvent {
  public readonly eventName = 'SellerRegistrationStarted';
  public readonly occurredOn = new Date();
  constructor(public readonly userId: string) {}
}

export class SellerRegistrationCompleted implements DomainEvent {
  public readonly eventName = 'SellerRegistrationCompleted';
  public readonly occurredOn = new Date();
  constructor(public readonly sellerId: string, public readonly userId: string) {}
}

export class SellerOwnershipValidated implements DomainEvent {
  public readonly eventName = 'SellerOwnershipValidated';
  public readonly occurredOn = new Date();
  constructor(public readonly sellerId: string, public readonly userId: string) {}
}

export class RegisterSeller {
  constructor(
    private repository: SellerRepository,
    private identityService: SellerIdentityService
  ) {}

  async execute(id: string, userId: string, slug: SellerSlug, displayName: SellerDisplayName, type: SellerTypeCode): Promise<void> {
    // 1. Uniqueness check
    const existing = await this.repository.findByUserId(userId);
    if (existing) throw new DuplicateSellerRegistration();

    // 2. Resolve & Validate Identity via Contracts (No direct DB coupling)
    const identity = await this.identityService.verifyIdentityAndEligibility(userId);
    
    // 3. Create aggregate
    const seller = SellerAggregate.create(id, identity.userId, slug, displayName, type);
    
    // 4. Persist
    await this.repository.create(seller);
  }
}

export class GetSellerByUser {
  constructor(private repository: SellerRepository) {}
  async execute(userId: string): Promise<SellerAggregate | null> {
    return this.repository.findByUserId(userId);
  }
}

export class ValidateSellerOwner {
  constructor(private repository: SellerRepository) {}
  async execute(sellerId: string, userId: string): Promise<boolean> {
    const seller = await this.repository.findById(sellerId);
    return seller?.userId === userId;
  }
}

export class ResolveSellerIdentity {
  constructor(private identityService: SellerIdentityService) {}
  async execute(userId: string) {
    return this.identityService.verifyIdentityAndEligibility(userId);
  }
}

export class SellerRegistrationCoordinator {
  constructor(private registerSellerUseCase: RegisterSeller) {}
  // Coordinator for managing multi-step orchestrations, compensating transactions, or Outbox dispatches.
  async register(id: string, userId: string, slug: string, name: string, type: SellerTypeCode) {
    await this.registerSellerUseCase.execute(id, userId, slug, name, type);
  }
}
