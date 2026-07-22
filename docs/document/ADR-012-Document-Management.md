# ADR 012: Document Metadata Management

## Status
Accepted

## Context
Handling physical file uploads (PDFs, Images) for KYC/KYB creates significant operational overhead and security risks. We need a way to manage the *lifecycle, retention, and audit* of documents separately from the actual byte storage mechanisms.

## Decision
1. **Metadata Isolation**: The `verification-documents` domain strictly stores metadata (Checksums, MIME types, sizes, uploaders) and `StorageReference` pointers. It NEVER processes actual file bytes.
2. **Storage Abstraction**: The `storage/` folder introduces the `StorageProvider` interface. The actual implementations (AWS S3, Azure Blob) are abstracted away, allowing us to swap object storage vendors without rewriting compliance logic.
3. **Immutable References**: Once a document is registered with a specific Checksum and Storage Reference, the physical location cannot be modified. A new file must be uploaded as a new aggregate.
4. **Retention Policies**: Financial documents (e.g., Tax, Banking) enforce a hardcoded 7-year retention policy before `archive()` can be called.

## Consequences
- The API gateway or application layer is responsible for utilizing the `StorageProvider` to generate pre-signed upload URLs for clients, and then passing the resulting `StorageReference` into this domain.
