# Validation Engine Diagram
```mermaid
classDiagram
  class ValidationAggregate {
    +ValidationId id
    +String targetId
    +RuleSet ruleSet
    +ValidationReport latestReport
    +Boolean isPublishReady
  }
  
  class RuleSet {
    +RuleSetId id
    +ValidationRule[] rules
  }
  
  class ValidationReport {
    +ValidationResult[] results
    +Summary summary
  }
  
  class ValidationPipeline {
    <<Service>>
    +execute(context, ruleSet) ValidationResult[]
  }

  ValidationAggregate --> RuleSet
  ValidationAggregate --> ValidationReport
  ValidationPipeline ..> ValidationReport : generates
```\n