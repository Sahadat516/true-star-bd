# Attribute Validation Flow
```mermaid
flowchart TD
    Request[Update Configuration] --> TypeCheck[Check Attribute Type vs Flags]
    TypeCheck -- "Variant && Rich Text" --> Error[AttributeValidationFailed]
    TypeCheck -- Valid --> Update[Update & Increment Version]
```\n