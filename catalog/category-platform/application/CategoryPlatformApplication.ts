import { CategoryPlatformAggregate } from '../domain/CategoryPlatformAggregate';
import { CategoryPlatformRepository } from '../repository/CategoryPlatformRepository';
import { CategoryGovernance } from '../domain/CategoryGovernance';
import { CategoryAdministration } from '../domain/CategoryAdministration';
import { CategoryLifecycle } from '../domain/CategoryLifecycle';
import { CategoryVersion } from '../domain/CategoryVersion';
import { CategoryPlatformId, GovernanceId, AdministrationId, ApprovalState } from '../domain/ValueObjects';
import { CategoryPlatformCreated, CategoryPublished, CategoryArchived, CategoryRestored, GovernanceUpdated } from '../domain/CategoryPlatformEvents';

export class CategoryPlatformApplication {
  constructor(private readonly repository: CategoryPlatformRepository) {}

  async createCategoryPlatform(categoryId: string, ownerId: string): Promise<CategoryPlatformAggregate> {
    const existing = await this.repository.findByCategoryId(categoryId);
    if (existing) {
      throw new Error("DuplicatePlatform: A platform configuration already exists for this category.");
    }

    const platformId = new CategoryPlatformId('catplt-' + Date.now());
    const governance = new CategoryGovernance(new GovernanceId('gov-' + Date.now()), false, false, []);
    const admin = new CategoryAdministration(new AdministrationId('adm-' + Date.now()), ownerId);
    
    const lifecycle = new CategoryLifecycle();
    // Default to approved if no approval required
    lifecycle.approvalState = ApprovalState.APPROVED;

    const aggregate = new CategoryPlatformAggregate(
      platformId, categoryId, governance, admin, lifecycle, new CategoryVersion()
    );

    await this.repository.save(aggregate);
    // emit CategoryPlatformCreated
    return aggregate;
  }

  async updateGovernance(platformId: string, governance: CategoryGovernance): Promise<void> {
    const aggregate = await this.repository.findById(platformId);
    if (!aggregate) throw new Error("Platform not found");

    aggregate.updateGovernance(governance);
    await this.repository.save(aggregate);
    // emit GovernanceUpdated
  }

  async publishCategory(platformId: string): Promise<void> {
    const aggregate = await this.repository.findById(platformId);
    if (!aggregate) throw new Error("Platform not found");

    aggregate.publish();
    await this.repository.save(aggregate);
    // emit CategoryPublished
  }

  async archiveCategory(platformId: string): Promise<void> {
    const aggregate = await this.repository.findById(platformId);
    if (!aggregate) throw new Error("Platform not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit CategoryArchived
  }

  async restoreCategory(platformId: string): Promise<void> {
    const aggregate = await this.repository.findById(platformId);
    if (!aggregate) throw new Error("Platform not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit CategoryRestored
  }

  async getCategoryPlatform(platformId: string): Promise<CategoryPlatformAggregate | null> {
    return await this.repository.findById(platformId);
  }

  async validateCategoryPlatform(platformId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(platformId);
    return aggregate !== null;
  }
}\n