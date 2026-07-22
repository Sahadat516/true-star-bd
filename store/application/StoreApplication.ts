import { StoreRepository } from '../repository/StoreRepository';
import { StoreAggregate } from '../domain/StoreAggregate';
import { StoreProfile, StoreSlug } from '../domain/ValueObjects';
import { StoreValidationService } from '../domain/StoreValidationService';
import { StoreEligibilityPolicy } from '../domain/StoreEligibilityPolicy';
import { DuplicateStoreSlug } from '../domain/StoreErrors';

const generateId = () => Math.random().toString(36).substring(7);

export class CreateStore {
  constructor(
    private repo: StoreRepository,
    private validationService: StoreValidationService,
    private eligibilityPolicy: StoreEligibilityPolicy
  ) {}

  async execute(sellerId: string, slug: StoreSlug, profile: StoreProfile): Promise<string> {
    const activeStores = await this.repo.countActiveStoresBySeller(sellerId);
    this.eligibilityPolicy.evaluateStoreLimit(activeStores, 1); // Release 1 rule

    const existing = await this.repo.findBySlug(slug);
    if (existing) throw new DuplicateStoreSlug();

    const store = StoreAggregate.create(generateId(), sellerId, slug, profile, this.validationService);
    await this.repo.save(store);
    return store.id;
  }
}

export class ActivateStore {
  constructor(private repo: StoreRepository) {}
  async execute(storeId: string): Promise<void> {
    const store = await this.repo.findById(storeId);
    if (!store) throw new Error('Store not found');
    store.activate();
    await this.repo.save(store);
  }
}

export class ArchiveStore {
  constructor(private repo: StoreRepository) {}
  async execute(storeId: string): Promise<void> {
    const store = await this.repo.findById(storeId);
    if (!store) throw new Error('Store not found');
    store.archive();
    await this.repo.save(store);
  }
}
