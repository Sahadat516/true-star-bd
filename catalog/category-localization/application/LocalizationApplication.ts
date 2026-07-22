import { CategoryLocalizationAggregate } from '../domain/CategoryLocalizationAggregate';
import { LocalizationRepository } from '../repository/LocalizationRepository';
import { FallbackPolicy } from '../domain/FallbackPolicy';
import { LocalizationLifecycle } from '../domain/LocalizationLifecycle';
import { LocalizationVersion } from '../domain/LocalizationVersion';
import { LocalizationId } from '../domain/ValueObjects';
import { LocalizationCreated, LocalizationUpdated, LocalizationArchived, LocalizationRestored } from '../domain/LocalizationEvents';
import { LocalizedCategory } from '../domain/LocalizedCategory';

export class LocalizationApplication {
  constructor(private readonly repository: LocalizationRepository) {}

  async createLocalization(categoryId: string, defaultLocale: string): Promise<CategoryLocalizationAggregate> {
    const existing = await this.repository.findByCategoryId(categoryId);
    if (existing) {
      throw new Error("LocalizationAlreadyExists");
    }

    const fallback = new FallbackPolicy(defaultLocale, {});
    const aggregate = new CategoryLocalizationAggregate(
      new LocalizationId('loc-' + Date.now()), categoryId, [], fallback, new LocalizationLifecycle(), new LocalizationVersion()
    );

    await this.repository.save(aggregate);
    // emit LocalizationCreated
    return aggregate;
  }

  async updateLocalization(localizationId: string, localizations: LocalizedCategory[], fallback: FallbackPolicy): Promise<void> {
    const aggregate = await this.repository.findById(localizationId);
    if (!aggregate) throw new Error("Localization not found");

    aggregate.updateLocalizations(localizations);
    aggregate.updateFallbackPolicy(fallback);
    await this.repository.save(aggregate);
    // emit LocalizationUpdated
  }

  async archiveLocalization(localizationId: string): Promise<void> {
    const aggregate = await this.repository.findById(localizationId);
    if (!aggregate) throw new Error("Localization not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit LocalizationArchived
  }

  async restoreLocalization(localizationId: string): Promise<void> {
    const aggregate = await this.repository.findById(localizationId);
    if (!aggregate) throw new Error("Localization not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit LocalizationRestored
  }

  async getLocalization(localizationId: string): Promise<CategoryLocalizationAggregate | null> {
    return await this.repository.findById(localizationId);
  }

  async validateLocalization(localizationId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(localizationId);
    return aggregate !== null;
  }
}\n