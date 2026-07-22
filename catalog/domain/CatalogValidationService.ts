import { CatalogPolicy } from './CatalogPolicy';
import { CatalogConfiguration } from './CatalogConfiguration';

export class CatalogValidationService {
  static validate(config: CatalogConfiguration) {
    CatalogPolicy.validateConfiguration(config);
  }
}\n