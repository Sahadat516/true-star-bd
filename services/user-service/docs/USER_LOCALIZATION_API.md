# Localization API Documentation (Sprint 03.5.3)

## OpenAPI Implementation
The Localization REST API strictly adheres to OpenAPI v3 specifications. All data transfer objects (DTOs) are decorated using `@nestjs/swagger`.

## Exposed Routes
1. `GET /users/{userId}/localization`
   - Retrieves the aggregate record.
2. `POST /users/{userId}/localization`
   - Scaffolds a new user aggregate using system defaults.
3. `PATCH /users/{userId}/localization`
   - Partially updates the locale context.
   - Enforces optimistic locking via `currentVersion`.
4. `POST /users/{userId}/localization/reset`
   - Atomically resets context to baseline defaults.
5. `GET /localization/supported-*`
   - Master reference endpoints for front-end rendering clients.
