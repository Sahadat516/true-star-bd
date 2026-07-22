# Taxonomy Domain Diagram
```mermaid
classDiagram
  class TaxonomyAggregate {
    +TaxonomyDefinition definition
    +TaxonomyLifecycle lifecycle
    +TaxonomyVersion version
    +updateDefinition()
    +archive()
  }
  
  class TaxonomyDefinition {
    +TaxonomyId id
    +String categoryId
    +CanonicalName[] canonicalNames
    +SynonymDefinition[] synonyms
    +AttributeTemplate[] templates
    +ConstraintDefinition[] constraints
    +ClassificationRule[] rules
    +LocalizationProfile localization
  }

  TaxonomyAggregate --> TaxonomyDefinition
```\n