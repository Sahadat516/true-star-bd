# ADR: Seller Reputation Foundation

**Date:** 2026-07-10
**Context:** Sprint 04.4.1

## Decision
We have laid the foundation for the Seller Reputation module using DDD principles. We have explicitly deferred the implementation of the Rating Calculation, Review System, and Analytics for future sprints as per requirements. 

## Consequences
- The TrustScore currently defaults to 100.
- Scoring logic placeholders exist but are not yet wired to actual marketplace order/review events.
- Strict one-to-one mapping between SellerId and ReputationId is enforced.\n