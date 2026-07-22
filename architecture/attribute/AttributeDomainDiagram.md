# Attribute Domain Diagram
```mermaid
classDiagram
  class AttributeAggregate {
    +AttributeDefinition definition
    +AttributeMetadata metadata
    +AttributeConfiguration config
    +AttributeLifecycle lifecycle
    +AttributeVersion version
    +updateConfiguration()
    +archive()
  }
  
  class AttributeDefinition {
    +AttributeId id
    +AttributeCode code
    +AttributeType type
  }

  AttributeAggregate --> AttributeDefinition
```\n