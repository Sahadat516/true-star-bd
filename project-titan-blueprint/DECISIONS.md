# Architecture Decision Records (ADRs)

1. **Microservice Architecture**: NestJS decoupled services.
2. **Database**: PostgreSQL via Prisma ORM with strict UUIDs and Cascades.
3. **Event Sourcing**: CQRS Integration Events mapped to strict schemas.
4. **Validation**: Centralized Policy Engines execute before persistence.
5. **Task Execution**: Strict MASTER -> PHASE -> SPRINT -> TASK -> SUBTASK adherence.
