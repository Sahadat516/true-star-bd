# User Profile Domain (Sprint 03.2)

## Overview
The User Profile Domain sits natively inside the User Platform. It extends the foundation by storing detailed demographic and personalization data without commingling with the Identity authentication contexts.

## Business Rules & Automation
1. **Dynamic Completion**: The `/profiles/{userId}/completion` endpoint programmatically calculates how many required fields (e.g. `firstName`, `bio`) are populated.
2. **State Machine**: The `status` property automatically flows through `DRAFT` -> `INCOMPLETE` -> `ACTIVE` as the completion score climbs from 0 -> 99 -> 100.
3. **Auditing**: Every update via `UpdateProfile` natively spawns a `UserAudit` record tracking the delta/timestamp for SOC reporting.

## Security (PII Abstraction)
We intentionally isolated `DateOfBirth`, `Gender`, and `LanguageRef` into the User platform. This protects PII from being compromised if the Identity Platform boundary (holding hashes/tokens) is ever targeted. The API layer provides specific DTO validation using `@IsDateString()` to prevent injection of malicious schema.
