import { TaxonomyAggregate } from '../domain/TaxonomyAggregate';
import { TaxonomyRepository } from '../repository/TaxonomyRepository';
import { TaxonomyDefinition } from '../domain/TaxonomyDefinition';
import { TaxonomyLifecycle } from '../domain/TaxonomyLifecycle';
import { TaxonomyVersion } from '../domain/TaxonomyVersion';
import { TaxonomyId } from '../domain/ValueObjects';
import { TaxonomyCreated, TaxonomyUpdated, TaxonomyArchived, TaxonomyRestored } from '../domain/TaxonomyEvents';

export class TaxonomyApplication {
  constructor(private readonly repository: TaxonomyRepository) {}

  async createTaxonomy(categoryId: string): Promise<TaxonomyAggregate> {
    const existing = await this.repository.findByCategoryId(categoryId);
    if (existing) {
      throw new Error("TaxonomyAlreadyExists for this category.");
    }

    const def = new TaxonomyDefinition(new TaxonomyId('tax-' + Date.now()), categoryId);
    const aggregate = new TaxonomyAggregate(def, new TaxonomyLifecycle(), new TaxonomyVersion());
    
    await this.repository.save(aggregate);
    // emit TaxonomyCreated
    return aggregate;
  }

  async updateTaxonomy(taxonomyId: string, definition: TaxonomyDefinition): Promise<void> {
    const aggregate = await this.repository.findById(taxonomyId);
    if (!aggregate) throw new Error("Taxonomy not found");

    aggregate.updateDefinition(definition);
    await this.repository.save(aggregate);
    // emit TaxonomyUpdated
  }

  async archiveTaxonomy(taxonomyId: string): Promise<void> {
    const aggregate = await this.repository.findById(taxonomyId);
    if (!aggregate) throw new Error("Taxonomy not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit TaxonomyArchived
  }

  async restoreTaxonomy(taxonomyId: string): Promise<void> {
    const aggregate = await this.repository.findById(taxonomyId);
    if (!aggregate) throw new Error("Taxonomy not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit TaxonomyRestored
  }

  async getTaxonomy(taxonomyId: string): Promise<TaxonomyAggregate | null> {
    return await this.repository.findById(taxonomyId);
  }

  async validateTaxonomy(taxonomyId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(taxonomyId);
    return aggregate !== null;
  }
}\n