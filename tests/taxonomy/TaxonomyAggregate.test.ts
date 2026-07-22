import { TaxonomyAggregate } from '../../catalog/taxonomy/domain/TaxonomyAggregate';
import { TaxonomyDefinition } from '../../catalog/taxonomy/domain/TaxonomyDefinition';
import { CanonicalName } from '../../catalog/taxonomy/domain/CanonicalName';
import { SynonymDefinition } from '../../catalog/taxonomy/domain/SynonymDefinition';
import { ConstraintDefinition } from '../../catalog/taxonomy/domain/ConstraintDefinition';
import { TaxonomyLifecycle } from '../../catalog/taxonomy/domain/TaxonomyLifecycle';
import { TaxonomyVersion } from '../../catalog/taxonomy/domain/TaxonomyVersion';
import { TaxonomyId, CanonicalNameId, SynonymId, ConstraintId } from '../../catalog/taxonomy/domain/ValueObjects';
import { DuplicateCanonicalName, DuplicateSynonym, ConstraintConflict } from '../../catalog/taxonomy/domain/TaxonomyErrors';

describe('TaxonomyAggregate', () => {
  it('should validate duplicate canonical names', () => {
    const def = new TaxonomyDefinition(new TaxonomyId('1'), 'cat-1');
    def.canonicalNames.push(new CanonicalName(new CanonicalNameId('cn1'), 'Phone'));
    def.canonicalNames.push(new CanonicalName(new CanonicalNameId('cn2'), 'phone')); // Duplicate lowercase
    
    expect(() => {
      new TaxonomyAggregate(def, new TaxonomyLifecycle(), new TaxonomyVersion());
    }).toThrow(DuplicateCanonicalName);
  });

  it('should validate duplicate synonym targets', () => {
    const def = new TaxonomyDefinition(new TaxonomyId('1'), 'cat-1');
    def.synonyms.push(new SynonymDefinition(new SynonymId('s1'), 'Mobile', ['cell']));
    def.synonyms.push(new SynonymDefinition(new SynonymId('s2'), 'mobile', ['handset']));
    
    expect(() => {
      new TaxonomyAggregate(def, new TaxonomyLifecycle(), new TaxonomyVersion());
    }).toThrow(DuplicateSynonym);
  });

  it('should validate constraint conflicts', () => {
    const def = new TaxonomyDefinition(new TaxonomyId('1'), 'cat-1');
    def.constraints.push(new ConstraintDefinition(new ConstraintId('c1'), 'brand'));
    def.constraints.push(new ConstraintDefinition(new ConstraintId('c2'), 'brand')); // conflict
    
    expect(() => {
      new TaxonomyAggregate(def, new TaxonomyLifecycle(), new TaxonomyVersion());
    }).toThrow(ConstraintConflict);
  });
});\n