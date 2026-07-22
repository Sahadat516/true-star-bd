# Verification Tech Debt Register

## Known Limitations
1. **Queue Concurrency**: The `ReviewQueue` domain model currently uses an in-memory `Set<CaseId>`. For production horizontal scaling, this requires an event-driven adapter to a robust broker like RabbitMQ or Kafka.
2. **Elasticsearch PII Search**: We encrypted KYC data using `EncryptedData`. We cannot perform `LIKE` SQL searches on names in the admin dashboard. We need a tokenized blind-index solution integrated in a future sprint.

## Deferred Work
- **Third-Party Provider Hooks**: Connecting `ComplianceAggregate` to Jumio/Onfido or Government Registries is completely mocked out via interfaces (`StorageProvider` and `WorkflowPolicyResolver`).
- **Risk Engine Hook**: Implementation of the dynamic risk scoring ML model is delayed to Phase 4 (Operations & Risk).

## Extension Points
- `StorageProvider`: Ready for AWS S3 and Azure Blob adapters.
- `WorkflowPolicyResolver`: Ready for AML Microservice hook integration.
