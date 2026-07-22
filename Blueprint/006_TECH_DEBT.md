# 006: Technical Debt Register

| ID | Module | Title | Description | Severity | Target Sprint |
|---|---|---|---|---|---|
| TD-001 | Seller | ID Generation | The `crypto.randomUUID()` / `Math.random()` mocks used in Application services need to be replaced with a robust ID generator (e.g. ULID) to prevent sequential insert bottlenecks in PostgreSQL. | Medium | 04.2.X |
| TD-002 | Seller | History Pagination | `SellerTransitionHistory`, `SellerStatusHistory`, and preference histories are stored entirely in memory on the aggregate. This could cause memory bloat for sellers with >10,000 transitions. | Low | Future (Event Sourcing) |
| TD-003 | Global | Event Outbox | Domain Events are collected on the aggregate (`get domainEvents()`), but the Outbox Publisher daemon is not yet written to pick these up and broadcast them to RabbitMQ/Kafka. | High | Phase 5 |
