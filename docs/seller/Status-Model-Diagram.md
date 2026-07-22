# Status Model & Visibility Matrix

## Core Concepts
The Seller Domain relies on three completely independent pillars to determine if a store can receive orders.

1. **Lifecycle** (`SellerStatusCode`): The legal and business state (e.g., `Active`, `Suspended`).
2. **Status** (`SellerOperationalStatus`): The seller's day-to-day operational capability (e.g., `Online`, `VacationMode`, `Maintenance`).
3. **Visibility** (`SellerVisibility`): How the platform presents the seller (e.g., `Visible`, `Hidden`, `Featured`).

## The Availability Resolver
To actually appear in front of a buyer, a seller MUST pass the internal `SellerAvailabilityService` resolver.

```mermaid
flowchart LR
    L[Lifecycle: Active] --> |AND| S[Status: Online]
    S --> |AND| V[Visibility: Visible or Featured]
    V --> |THEN| A{Shoppable}
```

## Visibility Policy Rules
- **Rule 1**: A seller cannot transition to `Featured` unless their Lifecycle is `Active`.
- **Rule 2**: If an admin sets the `MANUAL_HIDDEN_OVERRIDE` flag on the seller's flag registry, the system will explicitly reject any API request attempting to set visibility back to `Visible`.

## Status Policy Rules
- **Rule 1**: A seller cannot set their status to `Online` if their Lifecycle is `Suspended` or `Closed`. (This prevents a suspended user from toggling their storefront back online via a mobile app).
