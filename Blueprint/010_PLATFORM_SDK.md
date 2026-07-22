# Platform SDK

To ensure absolute consistency, prevent code duplication, and abstract away third-party vendor lock-in, all microservices utilize a unified **Platform SDK**.

## The Platform SDK Hierarchy

```text
Platform SDK
├── Event SDK         # Abstractions for publishing/consuming domain and integration events (Kafka/RabbitMQ).
├── Cache SDK         # Unified interfaces for distributed in-memory caching (Redis/Memcached).
├── Logging SDK       # Standardized structured JSON logging with built-in correlation IDs.
├── Metrics SDK       # Exposing business and system KPIs for aggregation (Prometheus).
├── Audit SDK         # Dedicated wrappers for writing immutable compliance and security logs.
├── Storage SDK       # Interfaces for blob/file storage and retrieval (AWS S3/GCS).
├── Queue SDK         # Interactions with DLQs, delayed messages, and async task queues.
├── Email SDK         # Abstractions over external email delivery providers (SendGrid/SES).
├── SMS SDK           # Abstractions over external SMS gateways (Twilio/SNS).
├── Search SDK        # Interfaces for full-text search and indexing (Elasticsearch/Algolia).
├── AI SDK            # Integrations with ML models, LLMs, or product recommendation engines.
├── Feature Flag SDK  # Tools for managing safe rollouts and toggling features dynamically in production.
├── Configuration SDK # Secure loading of environment variables, remote configs, and vault secrets.
└── Observability SDK # Distributed tracing (OpenTelemetry) tying logs, metrics, and network spans together.
```
