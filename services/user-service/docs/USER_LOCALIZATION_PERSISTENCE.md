# Localization Persistence Design Notes (Sprint 03.5.2)

## Migration Notes
* A rollback will require removing `regionCode` and restoring `timezoneCode` along with renaming `archivedAt` back to `deletedAt`. 
* Ensure optimistic locking (`version`) is correctly evaluated by all UI clients before performing an update.

## Repository Update Documentation
* **PrismaLocalizationRepository** now implements internal `validateFormat()` guards. These run **before** the Prisma transaction begins, dropping bad queries immediately to protect DB load.
* Full Audit lifecycle is captured: `CREATED`, `UPDATED`, `RESET_TO_DEFAULTS`, `ARCHIVED`, `RESTORED`.
