import { TaxonomyPolicy } from './TaxonomyPolicy';
import { TaxonomyDefinition } from './TaxonomyDefinition';

export class TaxonomyValidationService {
  static validate(def: TaxonomyDefinition) {
    TaxonomyPolicy.validateCanonicalNames(def.canonicalNames);
    TaxonomyPolicy.validateSynonyms(def.synonyms);
    TaxonomyPolicy.validateConstraints(def.constraints);
    for (const rule of def.rules) {
      TaxonomyPolicy.validateClassificationRule(rule);
    }
  }
}\n