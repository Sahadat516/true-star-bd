# Identity Service (Sprint 02.1 Foundation)

## Overview
The Identity Service is the foundational Identity and Access Management (IAM) platform for the True Star BD enterprise marketplace. This module is built using **NestJS**, **Fastify**, **Prisma (PostgreSQL)**, and adheres to **Clean Architecture**, **DDD**, and **SOLID** principles.

## Architecture

### Module Dependency Diagram (Mermaid)
\`\`\`mermaid
graph TD
    A[AppModule] --> B[AuthModule]
    A --> C[UsersModule]
    A --> D[SessionsModule]
    A --> E[DevicesModule]
    A --> F[RolesModule]
    A --> G[PermissionsModule]
    A --> H[OauthModule]
    A --> I[PasskeysModule]
    A --> J[MfaModule]
    
    B --> C
    B --> D
    D --> E
    F --> G
    C --> F
\`\`\`

### ER Diagram (Foundation)
\`\`\`mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Device : owns
    User ||--o{ Identity : authenticates_with
    User ||--o{ PasskeyCredential : uses
    User ||--o{ UserRole : assigned
    User ||--o{ MfaMethod : registers
    User ||--o{ RecoveryCode : owns
    User ||--o{ Consent : grants
    Role ||--o{ UserRole : mapped_to
    Role ||--o{ RolePermission : contains
    Permission ||--o{ RolePermission : belongs_to
\`\`\`

### Sequence Diagram (Foundation / Abstract Flow)
\`\`\`mermaid
sequenceDiagram
    actor Client
    participant Controller
    participant Service
    participant Repository
    participant Database

    Client->>Controller: POST /module (DTO)
    Controller->>Service: handleExample(dto)
    Service->>Repository: save(entity)
    Repository->>Database: INSERT
    Database-->>Repository: Success
    Repository-->>Service: Entity
    Service-->>Controller: ResponseDTO
    Controller-->>Client: 201 Created
\`\`\`

## Folder Tree
\`\`\`
services/identity-service/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   ├── modules/
│   │   ├── admin/
│   │   ├── audit/
│   │   ├── auth/
│   │   ├── consent/
│   │   ├── devices/
│   │   ├── mfa/
│   │   ├── oauth/
│   │   ├── passkeys/
│   │   ├── permissions/
│   │   ├── policies/
│   │   ├── profile/
│   │   ├── recovery/
│   │   ├── risk/
│   │   ├── roles/
│   │   ├── sessions/
│   │   ├── users/
│   │   └── verification/
│   └── shared/
│       ├── config/
│       ├── errors/
│       └── security/
└── package.json
\`\`\`

## API Overview
The following modules expose RESTful contracts returning standardized DTOs (documented automatically via Swagger / OpenAPI annotations):
- \`/auth\`
- \`/users\`
- \`/sessions\`
- \`/devices\`
- \`/passkeys\`
- \`/mfa\`
- \`/oauth\`
- \`/roles\`
- \`/permissions\`
- \`/profile\`
- \`/verification\`
- \`/recovery\`
- \`/consent\`
- \`/admin\`

*Note: In this sprint, business logic is deliberately omitted as per foundation requirements.*

## Security Overview
The foundation prepares the following interfaces inside \`src/shared/security/\`:
- **Password Hasher**: Abstracting bcrypt/argon2 logic.
- **Token Provider**: Abstracting JWT generation and verification.
- **Audit Logging**: Handled via \`AuditEvent\` model.
- **Device Fingerprinting**: Handled via \`Device\` and \`Session\` models.
- **Risk Assessment**: Prepared module logic.

## Configuration & Observability
- Typed config loaded via environmental variables.
- Standardized error classes (\`DomainError\`, \`AuthenticationError\`).
- Structured logging capability prepared via NestJS pipelines.
