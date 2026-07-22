# ADR: Rating Engine Foundation

**Date:** 2026-07-10
**Context:** Sprint 04.4.2

## Decision
We implemented the Rating Engine Foundation focusing strictly on the quantitative multidimensional ratings (Communication, Delivery, Product Accuracy, Support) and their weighted scores. Review comments, moderation systems, and final Trust Score calculation are explicitly deferred.

## Consequences
- Single rating record is strictly enforced per transaction ID.
- Ratings require all dimensions to be filled between 1 and 5.
- The `RatingAggregate` computes a `weightedScore` at the point of update/creation, keeping query overhead low.\n