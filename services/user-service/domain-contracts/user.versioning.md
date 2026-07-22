# User Platform Versioning Strategy

## 1. REST API Versioning
All REST APIs exposed by the User Platform must use **URI Versioning**.
- Format: \`/v{major}/users/...\` (e.g., \`/v1/users\`)
- Minor and patch versions are fully backward-compatible and will not trigger a new URI version.
- **Deprecation Policy**: An API version must be supported for at least 6 months after the release of the next major version. Clients will receive the \`Deprecation: true\` and \`Sunset: {Date}\` HTTP headers.

## 2. Event Payload Versioning
Domain events published to the message broker must include a version identifier in the payload envelope.
- Envelope structure:
  \`\`\`json
  {
    "eventId": "uuid",
    "eventType": "UserCreatedEvent",
    "version": "1.0",
    "timestamp": "2026-07-09T00:00:00Z",
    "data": { ... }
  }
  \`\`\`
- We employ **Schema Evolution**: Events must only add fields (never rename or delete fields) to remain backward-compatible within the same major version.
- If a breaking change is required, the \`eventType\` or \`version\` must be incremented (e.g., \`UserCreatedEventV2\`).

## 3. Database Schema Versioning
- Prisma migrations are immutable.
- A migration must never drop a column in the same deployment that stops writing to it (Two-Phase Deployments).
  - **Phase 1**: Add new column, dual-write to old and new.
  - **Phase 2**: Read from new column.
  - **Phase 3**: Drop old column.
