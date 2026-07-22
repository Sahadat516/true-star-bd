# Seller Foundation: Operational Runbook

## 1. Troubleshooting Availability
**Symptom**: A seller complains they are not visible on the marketplace, but their dashboard says "Active".
**Resolution Steps**:
1. Check Lifecycle: Is the `SellerStatusCode` currently `Active`? (If `Suspended` or `UnderInvestigation`, they are hidden).
2. Check Status: Is the `SellerOperationalStatus` set to `Online`? (If `VacationMode` or `Offline`, they are hidden).
3. Check Visibility: Is `SellerVisibility` set to `Visible`?
4. Check Flags: Run `seller.flags.getAll()`. If `MANUAL_HIDDEN_OVERRIDE` is present, the seller was restricted by an Admin. Only an Admin can remove this flag to restore visibility.

## 2. Resolving Lifecycle Conflicts
**Symptom**: The API returns HTTP 409 (Conflict) / `LifecycleConflict` error when attempting to update Settings.
**Cause**: Another user or automated system modified the settings simultaneously.
**Resolution Steps**:
- The client UI must fetch the latest `version` of the `SellerSettingsAggregate` and re-apply their updates using the fresh version integer.

## 3. Auditing Malicious Actor Changes
**Symptom**: The seller claims their bank details or shipping settings were changed without permission.
**Resolution Steps**:
1. Query the `SellerSettingsHistory` via `GetStatusHistory` use case.
2. Filter by the specific configuration `key`.
3. Extract the `actor` UUID, `timestamp`, and `traceId`.
4. Correlate the `traceId` with the API Gateway logs to find the origin IP and Authentication token of the attacker.
