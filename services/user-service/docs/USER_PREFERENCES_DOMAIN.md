# User Preferences Domain Foundation (Sprint 03.4.1)

## Architecture Decision Record (ADR)
* **Status**: Accepted
* **Context**: We need to store user preferences (language, theme, notifications). These are often unstructured and constantly evolving based on feature flags and client updates.
* **Decision**: We will use a `JSON` column in PostgreSQL (`user_preferences.preferences`) instead of strictly relational columns. This prevents expensive schema migrations every time a new frontend feature requires a setting flag.

## Definition of Done (Sprint 03.4.1)
- [x] Domain model established (`UserPreferences`, `PreferenceAudit`).
- [x] Prisma mapped and correctly cascades on `UserProfile` deletion.
- [x] Use cases constructed (Create, Get, InitializeDefaults, Lifecycle).
- [x] Event schema broadcasted.
- [x] No API endpoints generated (per requirements).

## State Diagram
```mermaid
stateDiagram-v2
    [*] --> ACTIVE : CreatePreferences
    ACTIVE --> ACTIVE : InitializeDefaults
    ACTIVE --> ARCHIVED : ArchivePreferences
    ARCHIVED --> ACTIVE : RestorePreferences
```
