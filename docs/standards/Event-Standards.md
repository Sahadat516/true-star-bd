# Event Standards

- **Naming**: `Domain.Entity.Action` (e.g., `identity.user.created`)
- **Metadata**: Every event MUST include `correlationId` and `timestamp`.

## Schema
```json
{
  "id": "uuid",
  "type": "identity.user.created",
  "source": "identity-service",
  "time": "2026-07-07T00:00:00Z",
  "data": { "userId": "123" },
  "metadata": { "correlationId": "abc" }
}
```
