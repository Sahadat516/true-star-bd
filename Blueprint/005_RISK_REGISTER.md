# 005: Risk Register

| ID | Domain | Risk Description | Probability | Impact | Mitigation Strategy |
|---|---|---|---|---|---|
| RSK-001 | Seller | **Identity Service Outage** causing seller registration failure (due to tight contract integration). | Medium | High | Implement a fallback cache in the IdentityAdapter (Infrastructure) to serve `UserStatusContract` evaluations if the Identity service goes down. |
| RSK-002 | Seller | **Optimistic Lock Contention** on `SellerSettings` if a UI allows bulk patching of configuration from multiple concurrent API calls. | High | Medium | UI must debounce configuration updates, and Application services should automatically retry version conflicts with jitter. |
| RSK-003 | Seller | **Orphaned Aggregates**. A seller is created, but the network fails before their Preferences and Settings aggregates are initialized. | Medium | High | Phase 5 must introduce a Saga / Coordinator to wrap the provisioning of all 3 aggregates in a resilient, retryable transaction block. |
