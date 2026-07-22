# Verification Risk Register

| Risk ID | Category | Description | Mitigation Strategy |
|---------|----------|-------------|---------------------|
| VRK-001 | Compliance | Retention Policy mismatch across global regions | `DocumentRetentionPolicy` is currently hardcoded to 7 years for Tax docs. Needs dynamic country-based logic. |
| VRK-002 | Data Loss | Checkpoint corruption stops workflow | Ensure snapshot immutability. Developed `restore()` to allow manual admin rollback to a previous checkpoint. |
| VRK-003 | Fraud | ID swapping post-approval | `ImmutableRegistrationViolation` locks primary ID refs (KYC) and Incorporation Country (KYB) on creation. Fraudsters cannot silent-swap. |
| VRK-004 | Concurrency | Race conditions in Workflow State | Relies on database `version` column optimistic locking to prevent parallel transitions on the same workflow. |
