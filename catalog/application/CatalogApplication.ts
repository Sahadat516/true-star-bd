import { CatalogAggregate } from '../domain/CatalogAggregate';
import { CatalogRepository } from '../repository/CatalogRepository';
import { CatalogProfile } from '../domain/CatalogProfile';
import { CatalogMetadata } from '../domain/CatalogMetadata';
import { CatalogConfiguration } from '../domain/CatalogConfiguration';
import { CatalogLifecycle } from '../domain/CatalogLifecycle';
import { CatalogVersion } from '../domain/CatalogVersion';
import { CatalogPolicy } from '../domain/CatalogPolicy';
import { CatalogId, CatalogReference, CatalogType } from '../domain/ValueObjects';

export class CatalogApplication {
  constructor(private readonly repository: CatalogRepository) {}

  async createCatalog(reference: string, type: CatalogType, name: string, description: string): Promise<CatalogAggregate> {
    const existing = await this.repository.countByReference(reference);
    CatalogPolicy.preventDuplicateReference(existing);

    const profile = new CatalogProfile(new CatalogId('cat-' + Date.now()), new CatalogReference(reference), type, name, description);
    const metadata = new CatalogMetadata();
    const config = new CatalogConfiguration();
    
    const aggregate = new CatalogAggregate(
      profile, metadata, config, new CatalogLifecycle(), new CatalogVersion()
    );

    await this.repository.save(aggregate);
    // emit CatalogCreated
    return aggregate;
  }

  async updateCatalog(catalogId: string, config: CatalogConfiguration): Promise<void> {
    const aggregate = await this.repository.findById(catalogId);
    if (!aggregate) throw new Error("Catalog not found");

    aggregate.updateConfiguration(config);
    await this.repository.save(aggregate);
    // emit CatalogUpdated
    // emit CatalogVersionCreated
  }

  async archiveCatalog(catalogId: string): Promise<void> {
    const aggregate = await this.repository.findById(catalogId);
    if (!aggregate) throw new Error("Catalog not found");

    aggregate.archive();
    await this.repository.save(aggregate);
    // emit CatalogArchived
  }

  async restoreCatalog(catalogId: string): Promise<void> {
    const aggregate = await this.repository.findById(catalogId);
    if (!aggregate) throw new Error("Catalog not found");

    aggregate.restore();
    await this.repository.save(aggregate);
    // emit CatalogRestored
  }

  async getCatalog(catalogId: string): Promise<CatalogAggregate | null> {
    return await this.repository.findById(catalogId);
  }

  async validateCatalog(catalogId: string): Promise<boolean> {
    const aggregate = await this.repository.findById(catalogId);
    if (!aggregate) return false;
    try {
      CatalogPolicy.validateConfiguration(aggregate.config);
      return true;
    } catch {
      return false;
    }
  }
}\n