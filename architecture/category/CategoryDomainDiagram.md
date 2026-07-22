# Category Domain Diagram
```mermaid
classDiagram
  class CategoryAggregate {
    +CategoryNode node
    +CategoryMetadata metadata
    +CategoryConfiguration config
    +CategoryLifecycle lifecycle
    +CategoryVersion version
    +move()
    +archive()
  }
  
  class CategoryNode {
    +CategoryId id
    +ParentCategoryId parentId
    +CategorySlug slug
    +CategoryPath path
    +boolean isRoot
    +boolean isLeaf
  }

  CategoryAggregate --> CategoryNode
```\n