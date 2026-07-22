# Enterprise User Platform: Architecture Handbook (Sprint 03.0)

## 1. Executive Summary
The User Platform is the foundational domain responsible for managing the lifecycle, preferences, privacy, and presentation of user profiles across the enterprise ecosystem. Crucially, the User Platform is entirely decoupled from the Identity Platform. While Identity owns authentication (Who is this?), the User Platform owns personalization and profiling (What do we know about them?). This separation ensures strict compliance with PII regulations, granular data governance, and high cohesion.

## 2. Business Goals & Capabilities
### Personas
- **Buyer Persona**: Browses the catalog, maintains shipping addresses, and manages privacy settings.
- **Seller Persona**: Maintains a public-facing profile, contact information, and business identity.
- **Administrator Persona**: Manages platform moderation, resolves disputes, and audits profiles.
- **Support Persona**: Interacts with user timelines to provide customer service.

### Business Capabilities
- **Profile Management**: CRUD operations on public and private profile data.
- **Privacy & Consent**: Granular control over data visibility (e.g., hiding phone numbers from public profiles).
- **Address Book**: Multi-address management (Billing, Shipping, Operational).
- **Preference Engine**: Localization, notification channels, and UI settings.
- **Media & Avatars**: Profile picture and banner abstractions.

## 3. Bounded Context & Integration Map
### Responsibilities
- **In-Scope**: Profile data, contact info, preferences, addresses, avatars, activity timelines.
- **Out-of-Scope**: Authentication, Authorization, Risk Scoring, Billing, Orders.

### Anti-Corruption Layer (ACL)
The User Platform will never query the Identity Platform database directly. It will subscribe to Identity domain events (e.g., `UserRegisteredEvent`) and translate them into its own Domain (e.g., creating a `UserProfile` aggregate). All synchronous integration will be handled via API Gateways/gRPC using DTOs, preventing external domain models from bleeding into the User Platform.

## 4. Ubiquitous Language (Domain Glossary)
- **Profile**: The core aggregate representing the user's demographic and visual data.
- **Public Profile**: A materialized, sanitized view of the Profile exposed to unauthenticated or external actors.
- **Preference**: A configurable setting dictating system behavior for the user (e.g., `CurrencyPreference`, `ThemePreference`).
- **Privacy Context**: A rule-set attached to data fields defining visibility (e.g., `ONLY_ME`, `CONNECTIONS`, `PUBLIC`).
- **Address**: A physical or virtual location attached to a profile.
- **Media Asset**: An abstracted reference to an uploaded file (Avatar, Cover Image).

## 5. Domain Model Draft
### Aggregates & Entities
- **Aggregate Root**: `UserProfile`
- **Entities**: `Address`, `ContactMethod`, `PrivacySetting`, `NotificationPreference`, `MediaAsset`
- **Value Objects**: `AddressLine`, `PhoneNumber`, `TimeZone`, `Locale`, `GeoCoordinate`

### Data Ownership Clarification
| Entity | Owned By | Reason |
|--------|----------|--------|
| Credentials (Passwords) | Identity Platform | Security boundary |
| MFA & Sessions | Identity Platform | Auth boundary |
| Avatar / Bio | User Platform | Personalization |
| Shipping Address | User Platform | E-commerce profiling |
| Email / Phone | User Platform (Profile) & Identity (Auth) | Identity owns the verified claim; User owns the display preference. |

## 6. Module Map & Repository Structure
The service will follow Clean Architecture, divided into strict layers:

```text
services/user-service/
├── docs/                             # Architecture, ADRs, RFCs
├── src/
│   ├── core/                         # Domain Entities, Value Objects, Domain Events
│   ├── modules/
│   │   ├── profile/                  # Core profile lifecycle
│   │   ├── preferences/              # User settings and localization
│   │   ├── privacy/                  # Visibility rules and data masking
│   │   ├── addresses/                # Address book management
│   │   ├── media/                    # Avatar and banner orchestration
│   │   └── activity/                 # User timeline and history
│   ├── application/                  # Use Cases, CQRS Handlers, Event Listeners
│   ├── infrastructure/               # Prisma, Redis, S3 Adapters, gRPC Clients
│   └── presentation/                 # REST Controllers, GraphQL Resolvers
└── package.json
```

## 7. API Contract Draft
All APIs will be OpenAPI-first and REST-compliant.
- **REST Strategy**: Nouns for resources (`/users`, `/users/{id}/addresses`), HTTP verbs for actions.
- **Versioning**: URI versioning (`/v1/users`).
- **Envelope**:
  ```json
  {
    "data": { ... },
    "meta": { "pagination": { "cursor": "xyz", "hasNext": true } },
    "error": null
  }
  ```
- **Internal APIs**: Bypasses public AuthZ, protected by network policies and internal API keys (e.g., `/internal/users/{id}`).
- **Pagination**: Keyset (Cursor-based) pagination mandatory for lists. No Offset pagination.

## 8. Event Catalog
### Published Events
- `UserProfileCreatedEvent (v1)`
- `UserProfileUpdatedEvent (v1)`
- `UserAddressAddedEvent (v1)`
- `UserPrivacySettingsChangedEvent (v1)`

### Consumed Events
- `IdentityRegisteredEvent` (Trigger: Seed empty profile)
- `IdentityDeletedEvent` (Trigger: Cascade GDPR hard delete or soft-delete archival)

### Idempotency Strategy
All event handlers must implement idempotent receivers. Events will be tracked via an `Inbox` pattern in the database to prevent duplicate processing of `EventId`.

## 9. Database & Storage Strategy
- **Schema Ownership**: `user-service` exclusively owns the `user_profiles` schema.
- **PII Boundaries**: First Name, Last Name, Phone, and Address are classified as PII.
- **Encryption Strategy**: PII fields must be encrypted at rest using Envelope Encryption (AES-256-GCM) at the application layer before reaching PostgreSQL.
- **Archival & Soft Delete**: Deleted profiles are flagged `isDeleted = true`. Background cron jobs strip PII after a 30-day retention policy (GDPR Right to be Forgotten).
- **File Storage**: Avatars are stored in an abstracted `MediaStorageProvider`. The DB only stores the `assetId` and `mimeType`. No S3 URLs hardcoded in the DB.

## 10. Caching & Search Strategies
- **Caching (Redis)**: Profiles are heavily read. `GET /v1/users/{id}` will utilize a Read-Through cache pattern. Cache TTL is 1 hour. Any `UserProfileUpdatedEvent` triggers immediate cache invalidation.
- **Search (Future)**: The User Platform will sync public profile data to an external Elasticsearch/OpenSearch cluster via Outbox pattern events. The User Platform DB is not meant for fuzzy search operations.

## 11. Security Standards
- **OWASP ASVS**: Target Level 2 compliance.
- **Privacy Model**: All fields default to `PRIVATE`. Users must explicitly opt-in to `PUBLIC` visibility.
- **Secrets**: DB credentials and encryption keys injected via Vault/Secrets Manager. No secrets in `.env` committed to source.

## 12. Performance & Observability
- **Latency Budget**: < 50ms for cached profile reads. < 200ms for profile writes.
- **SLO/SLA**: 99.99% Availability.
- **Logging**: Structured JSON logging. PII must be masked in logs.
- **Tracing**: W3C Trace Context propagated across all API and event boundaries.

## 13. Engineering & Test Strategy
- **Unit Testing**: 85%+ coverage on Domain Entities and Use Cases. Mock all infrastructure.
- **Integration Testing**: Testcontainers for PostgreSQL and Redis to validate Repositories.
- **Contract Testing**: Pact for validating integration against the Identity Platform.
- **Quality Gates**: SonarQube enforcement on PRs. No critical/major technical debt allowed.

## 14. Architecture Decision Records (ADRs)
* **ADR 03.01**: Decoupling Identity and User Domains via Event-Driven Architecture to enforce bounded contexts.
* **ADR 03.02**: Application-level Envelope Encryption for PII to guarantee data-at-rest security independent of DB-level encryption.
* **ADR 03.03**: Outbox/Inbox pattern for Eventual Consistency to guarantee zero message loss during distributed transactions.

## 15. Technical Debt Policy
No technical debt can be merged without a Jira ticket tracking the remediation. Debt exceeding 1 sprint must be approved by the Staff Engineer. Test coverage regressions will block CI/CD pipelines.

## 16. Go / No-Go Checklist (Sprint 03.0 Conclusion)
- [x] Personas and capabilities defined.
- [x] Bounded context isolated from Identity.
- [x] Domain glossary established.
- [x] Repository and module map codified.
- [x] API, Event, and Database strategies approved.
- [x] Security and PII models defined.

**Status**: Baseline Complete. Ready for Sprint 03.1 (User Domain Implementation).
