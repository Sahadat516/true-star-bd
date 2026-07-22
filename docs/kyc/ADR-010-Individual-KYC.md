# ADR 010: Individual KYC Aggregation Strategy

## Status
Accepted

## Context
Individual KYC (Know Your Customer) data is highly sensitive PII (Personally Identifiable Information). Storing this alongside general Verification metadata or general Seller settings increases the blast radius if an authorized data read occurs.

## Decision
1. **PII Isolation**: Created an independent `IndividualKycAggregate` which strictly holds encrypted structs (`{ciphertext, iv}`). Plaintext names and DOBs do not exist in this domain layer.
2. **Immutability**: Identity type references (`primaryIdentityType`) are marked immutable upon creation. If a user made a mistake and needs to upload a National ID instead of a Passport, a completely new Verification workflow and KYC profile must be instantiated.
3. **Encryption SDK**: The domain models mandate the `EncryptedData` interface, forcing the Application layer (or Infrastructure layer) to utilize the internal Encryption SDK before hydrating the aggregate.

## Consequences
- Developers cannot easily run exact matches on `firstName` in the database. PII searches must be offloaded to a specialized, secure indexing service (e.g., Elasticsearch with tokenized hashing) if required in the future.
