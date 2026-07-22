# Architecture Guide

## Flow Diagram

```mermaid
flowchart TD
    Platform[Platform Core] --> Identity[Identity & Auth]
    Identity --> User[User Management]
    User --> Seller[Seller Profiles]
    Seller --> Catalog[Product Catalog]
    Catalog --> Inventory[Inventory Management]
    Inventory --> Order[Order Processing]
    Order --> Payment[Payment Gateway]
    Payment --> Wallet[Digital Wallet]
    Wallet --> Escrow[Escrow Services]
    Escrow --> Notification[Notification System]
    Notification --> Analytics[Data & Analytics]
    
    classDef default fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc,rx:5px,ry:5px;
```

## Layers
1. **API Layer**: REST endpoints, OpenAPI specs, DTO validation.
2. **Event-Driven Messaging**: Domain vs Integration Events, Outbox/Inbox patterns.
3. **Database Layer**: Tables, Views, Indexes, Migrations, Seeds.
4. **Security**: OWASP ASVS, RBAC, Rate Limiting, PII masking.
5. **Observability**: API P95 Latency (<200ms), structured logging.
6. **QA**: Unit, Integration, Contract testing.

## Definition of Done (DoD)
- [ ] Code Complete & Reviewed
- [ ] Tests Pass
- [ ] Documentation Updated
- [ ] OpenAPI Updated
- [ ] Migration Verified
- [ ] Performance Target Met
- [ ] Security Review Passed
