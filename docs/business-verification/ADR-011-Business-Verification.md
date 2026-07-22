# ADR 011: Business Verification Domain

## Status
Accepted

## Context
Corporate (Business/B2B) sellers require a distinctly different metadata schema (e.g. Legal Entity, Tax Registration, Corporate Structure, Authorized Representative) compared to Individual KYC sellers. Placing this logic in the `kyc/` module or `verification/` module would result in a massive, unmaintainable monolithic entity with mostly null fields.

## Decision
1. **New Bounded Context**: We established a `business-verification` domain.
2. **Strict Encryption**: Like Individual KYC, Corporate names, addresses, and Tax IDs are strictly typed as `EncryptedData` at the domain level to ensure PII/Corporate-Identifiable Information cannot be stored in plaintext.
3. **Representative Mapping**: Every `BusinessProfile` must point to an `AuthorizedRepresentative` (who themselves might have a mapping back to the `kyc` module for their own Individual Identity).
4. **Immutability**: Crucial registration details (e.g., Country of Incorporation) cannot be arbitrarily altered via an API `update` command. A business completely relocating to another country requires issuing a new verification context.
