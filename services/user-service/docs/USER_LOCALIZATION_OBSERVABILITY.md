# Localization Events & Observability (Sprint 03.5.5)

## Architecture
The Localization Operational layer wraps the application Use Cases to provide seamless caching and metrics telemetry without polluting business or persistence logic.

### 1. Caching (Read-Through, Write-Around)
* `GetLocale`: Injects `ILocalizationCache`. Automatically sets cache upon DB miss.
* `UpdateLocale` / `ResetLocale`: Synchronously invalidates the cache after a successful `IlocalizationRepository` transaction block, preventing dirty edge-reads.
* Provider agnostic: Currently mapped to `MemoryLocalizationCache`. Can easily be hot-swapped for Redis.

### 2. Event Sourcing & CQRS Foundation
* All writes (`create`, `update`, `reset`) publish versioned integration events to the `EventEmitter2` bus (`integration.localization.*`).
* Payloads include standard UUID `eventId`, `aggregateId`, `aggregateVersion`, and `correlationId` tracing.

### 3. Observability
* `LocalizationMetricsService` emits highly structured JSON logs for Datadog/Prometheus (e.g. `LOCALIZATION_POLICY_FAILURE`, `LOCALIZATION_READ`, `LOCALIZATION_WRITE`).
* `LocalizationHealthIndicator` executes a 0-byte ping against the Postgres aggregate index.
