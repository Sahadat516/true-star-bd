# ADR 006: Seller Status vs. Lifecycle Separation

## Status
Accepted

## Context
A seller's business status (Lifecycle: e.g., `Active`, `Suspended`) often dictates legality and business agreements. However, their day-to-day operational capability (Status: e.g., `Online`, `VacationMode`) dictates whether users can interact with their storefront. Mixing these two creates bloated state machines and conflicts.

## Decision
1. **Decoupling**: We have separated `SellerStatusCode` (Lifecycle) from `SellerOperationalStatus` (Status) and `SellerVisibility` (Visibility).
2. **Availability Resolution**: Instead of storing a boolean `is_available` in the database, the `SellerAvailabilityService` resolves availability in real-time based on the cross-section of Lifecycle, Status, and Visibility. 
3. **Flags Registry**: Introducing `SellerFlagRegistry` for manual overrides (e.g., `MANUAL_HIDDEN_OVERRIDE`) which allows admins to lock certain operational states without altering the business lifecycle.

## Consequences
- Queries aiming to find "currently active and shoppable sellers" must account for all three properties (`status = 'Active' AND operationalStatus = 'Online' AND visibility = 'Visible'`).
- The Aggregate root is strictly responsible for running the policy engines (`SellerStatusPolicy`, `SellerVisibilityPolicy`) before applying updates.
