# Architecture Decision Records (ADRs)

## ADR-001: Architecture Style
- **Decision**: Adopted a Microservices/Modular Monolith architecture with a dedicated Platform SDK.
- **Rationale**: To enforce strict boundaries, prevent vendor lock-in, and allow independent scaling of domains.

## ADR-002: Communication Pattern
- **Decision**: Mandated an Event-Driven Architecture (EDA) utilizing Outbox/Inbox patterns.
- **Rationale**: Guarantees at-least-once delivery and strict eventual consistency across domains without two-phase commits.
