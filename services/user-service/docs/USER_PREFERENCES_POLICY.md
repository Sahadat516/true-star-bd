# User Preferences Validation & Policy Engine (Sprint 03.4.4)

## Architecture Decision Record (ADR)
* **Status**: Accepted
* **Context**: We need a highly robust and extensible validation engine for preferences to ensure dynamic JSON fields do not compromise data integrity.
* **Decision**: We extract all validation logic out of the Application Use Cases and Controllers into a `PreferencePolicyEngine` powered by an in-memory `PreferenceRuleRegistry`.

## Rule Priority Diagram
```mermaid
flowchart TD
    A[Incoming Update Request] --> B{Is key reserved?}
    B -- Yes --> C[Throw ReservedPreferenceException]
    B -- No --> D{Does Rule Exist?}
    D -- Yes --> E{Is Immutable?}
    E -- Yes --> F[Throw ImmutablePreferenceException]
    E -- No --> G[Validate Type / Bounds]
    G --> H[Persist]
    D -- No --> I{Is Strict Category?}
    I -- Yes --> J[Throw PolicyViolation]
    I -- No --> H
```
