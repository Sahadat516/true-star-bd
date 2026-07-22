# User Service

## Overview
This service manages the User Domain for True Star BD marketplace. It adheres to Clean Architecture and Domain-Driven Design principles.

## Features Implemented in Sprint 11.1
- **User Entity**: Core user information and authentication.
- **UserProfile Entity**: Display name, biography.
- **UserSettings Entity**: Timezone, locale.
- **UserPreferences Entity**: Currency, marketing opt-ins.

## Architecture Layering
- `domain`: Entities, Value Objects, Repository Interfaces. Independent of frameworks.
- `application`: DTOs, Services, Use cases.
- `infrastructure`: SQLAlchemy models, repositories, mappers.
- `api`: FastAPI routes, dependencies, schemas.

## Database
Uses SQLAlchemy 2.x and Alembic for migrations. Every table includes UUID primary keys, soft deletes, and audit fields (`created_at`, `updated_at`, `created_by`, `updated_by`, `version`).

## API Endpoints
- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`
- `GET /api/v1/users/{user_id}`

## Authentication and RBAC
- Authenticated via JWT (mocked for this foundation step).
- Users can edit only their own profiles.
- Admins can read any profile.

## Features Implemented in Sprint 11.2 (Media Storage Foundation)
- **Media Entity**: Represents uploaded files, tracks size, checksum, and mime-types.
- **Storage Abstraction**: Extensible adapters for Local, S3, R2, and MinIO storage.
- **Image Processing**: Validates formatting (Pillow), protects against malicious files, strips metadata, and automatically generates thumbnails.
- **Avatar & Cover Management**: Users can upload, replace, and delete avatars and cover images. The system gracefully soft-deletes obsolete media records.

### Media Endpoints
- `POST /api/v1/users/me/avatar`
- `DELETE /api/v1/users/me/avatar`
- `POST /api/v1/users/me/cover`
- `DELETE /api/v1/users/me/cover`
