import { DuplicateCanonicalName, DuplicateSynonym, InvalidClassificationRule, ConstraintConflict } from './TaxonomyErrors';
import { TaxonomyDefinition } from './TaxonomyDefinition';
import { CanonicalName } from './CanonicalName';
import { SynonymDefinition } from './SynonymDefinition';
import { ClassificationRule } from './ClassificationRule';
import { ConstraintDefinition } from './ConstraintDefinition';

export class TaxonomyPolicy {
  static validateCanonicalNames(names: CanonicalName[]) {
    const set = new Set();
    for (const cn of names) {
      if (set.has(cn.name.toLowerCase())) {
        throw new DuplicateCanonicalName(`Canonical name ${cn.name} is duplicated.`);
      }
      set.add(cn.name.toLowerCase());
    }
  }

  static validateSynonyms(synonyms: SynonymDefinition[]) {
    const set = new Set();
    for (const syn of synonyms) {
      if (set.has(syn.targetName.toLowerCase())) {
        throw new DuplicateSynonym(`Synonym target ${syn.targetName} is duplicated.`);
      }
      set.add(syn.targetName.toLowerCase());
    }
  }

  static validateClassificationRule(rule: ClassificationRule) {
    if (!rule.condition || !rule.action) {
      throw new InvalidClassificationRule('Rule must have both condition and action.');
    }
  }

  static validateConstraints(constraints: ConstraintDefinition[]) {
    const set = new Set();
    for (const c of constraints) {
      if (set.has(c.attributeCode)) {
        throw new ConstraintConflict(`Constraint conflict detected for attribute ${c.attributeCode}.`);
      }
      set.add(c.attributeCode);
    }
  }
}\n