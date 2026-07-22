import { InvalidCatalogConfiguration, DuplicateCatalog } from './CatalogErrors';
import { CatalogConfiguration } from './CatalogConfiguration';

export class CatalogPolicy {
  static validateConfiguration(config: CatalogConfiguration) {
    if (config.strictTaxonomy === undefined) {
      throw new InvalidCatalogConfiguration('Strict taxonomy flag must be defined.');
    }
  }

  static preventDuplicateReference(existingCount: number) {
    if (existingCount > 0) {
      throw new DuplicateCatalog('A catalog with this reference already exists.');
    }
  }
}\n