# Import/Export Domain Diagram
```mermaid
classDiagram
  class ImportExportAggregate {
    +JobId id
    +JobType type
    +ImportJob | ExportJob details
    +ValidationReport validationReport
    +JobLifecycle lifecycle
    +JobVersion version
    +start()
    +cancel()
    +validateJob()
  }
  
  class MappingProfile {
    +FieldMapping[] fields
  }
  
  class ValidationReport {
    +Boolean isValid
    +ConflictReport[] conflicts
  }

  ImportExportAggregate --> MappingProfile
  ImportExportAggregate --> ValidationReport
```\n