# Seller Operations Platform - Architecture Update

**Version:** Release Candidate 5 (RC5)
**Date:** 2026-07-11

## Overview
The Seller Operations Platform handles the orchestration of the seller's active workspace. It comprises:
1. **Operations Foundation**: High-level workspace boundaries and profiles.
2. **Dashboard Foundation**: Configurable, widget-based seller UI.
3. **Notifications & Activity**: Inbox management and chronological activity streams.
4. **Insights Foundation**: Key metrics, snapshots, and trend tracking.

## Integration Flow
```mermaid
flowchart TD
    Profile[Operations Profile] --> Dashboard[Dashboard Layout]
    Dashboard --> UI[Seller Workspace]
    UI --> Inbox[Notifications Inbox]
    UI --> Activity[Activity Timeline]
    UI --> Insights[Analytics & Insights]
```

## Security & Observability
- All operations are gated by strict RBAC policies.
- Audit trails maintained via Domain Events.
- All requests logged with standardized Correlation IDs and Trace IDs for cross-service observability.\n