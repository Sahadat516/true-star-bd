# Operational Runbook: Catalog Foundation

## 1. System Health Checks
- **Category Tree Traversal**: Monitor query latency on the `path` index. P95 must remain < 40ms.
- **Taxonomy Validation**: Ensure GIN indexes on the `taxonomies` table are resolving classification updates under 25ms.
- **Memory Consumption**: Attribute validation heavily uses Set logic; monitor container memory limits during bulk imports.

## 2. Common Issues
**Issue:** Circular Dependency detected during Category Move.
**Resolution:** The `CategoryHierarchy` explicitly rejects this. Ensure the client UI properly restricts dropping a parent folder into a child folder prior to API submission.

**Issue:** Attribute Constraint Conflict.
**Resolution:** Check the Taxonomy aggregate for duplicated definitions matching the exact same `attributeCode`.\n