# Authorization Platform (Sprint 02.12)

## Overview
A high-performance Authorization Platform utilizing hybrid RBAC and ABAC to enable granular control across Enterprise Microservices. Implements "Default Deny" posture inherently.

## Architecture Pipeline
1. **RBAC Fast-Path**: The engine first evaluates Role-based permissions (`Role` -> `RolePermission` -> `Permission`). If the user does not possess the requisite resource-action tuple (e.g. `resource: INVOICE`, `action: READ`), the request immediately defaults to DENY.
2. **ABAC Policy Pipeline**: If RBAC passes, the engine iterates over all `Policy` configurations in Priority descending order.
3. **Explicit Deny Rules**: Attributes (`country: US`, `riskLevel: HIGH`) are evaluated. If a matching policy enforces a `DENY` effect, it overrides the RBAC grant.

## Clean Room Properties
- No hardcoded privileges. 
- Fully policy-driven.
- Database cascading gracefully cleans `RolePermissions` and `RoleAssignments` if a root `Role` is deleted.
- Events (`AuthorizationSucceededEvent`, `AuthorizationDeniedEvent`) provide 100% auditable telemetry into exactly *why* a decision was rendered.

## Security Posture
- **Least Privilege**: Super Admins do not bypass checks via boolean flags; they simply possess a role with `resource: *` and `action: *`.
- **Enumeration Resistance**: Correlation traces securely log denied attempts against `POLICY_DENY_[id]` internally, but externally only return `{ allowed: false }` without hinting at exact missing thresholds.
