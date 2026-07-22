# Enterprise Digital Marketplace Platform - Project Foundation

## 1. Monorepo Layout & Workspace Configuration
We use **pnpm workspaces** combined with **Turborepo** for strict dependency management, build caching, and blazing fast monorepo orchestration.

```text
/
├── apps/
│   ├── web/                 # Next.js Frontend App
│   ├── api-gateway/         # NestJS GraphQL & REST Gateway
│   ├── admin/               # Next.js Admin Dashboard
│   └── microservices/       # Domain-specific services
│       ├── identity/        # Auth & Users (NestJS)
│       ├── catalog/         # Products & Categories (NestJS)
│       └── orders/          # Orders & Payments (NestJS)
├── packages/
│   ├── core/                # Shared TS types, domain entities
│   ├── ui/                  # Shared React components (Shadcn/Tailwind)
│   ├── logger/              # Shared OpenTelemetry & Winston logger
│   ├── config/              # Shared ESLint, TS, Prettier configs
│   └── database/            # Prisma schema, migrations, and clients
├── infrastructure/
│   ├── k8s/                 # Kubernetes Manifests & Helm Charts
│   ├── terraform/           # IaC for AWS/Cloudflare
│   └── docker/              # Base Dockerfiles and compose for local dev
├── docs/
│   ├── architecture/        # Architecture Decision Records (ADRs)
│   ├── api/                 # Swagger & GraphQL schemas
│   └── security/            # Threat models, OWASP check lists
├── .github/
│   └── workflows/           # CI/CD pipelines
├── package.json             # Root workspace package.json
├── pnpm-workspace.yaml      # pnpm workspace config
└── turbo.json               # Turborepo config for build orchestration
```

## 2. Shared Package Strategy
- **`@enterprise/core`**: Contains agnostic business logic, Zod schemas, and interfaces. No framework-specific code.
- **`@enterprise/database`**: The single source of truth for PostgreSQL connections via Prisma. Exposes typed Prisma clients.
- **`@enterprise/ui`**: React component library built with Tailwind and Shadcn UI. Usable by both `apps/web` and `apps/admin`.
- **`@enterprise/logger`**: Standardized JSON logger injecting OpenTelemetry trace IDs for Jaeger.
- **`@enterprise/config`**: Houses `eslint-config-custom`, `tsconfig`, and Prettier configurations for DRY standards.

## 3. Configuration & Environment Strategy
- **Strict Typing**: Environment variables are validated at runtime startup using **Zod** in every application. The app will crash immediately (`process.exit(1)`) if a required secret is missing or malformed.
- **Hierarchical Config**:
  - `.env.example` committed to repo.
  - Development environments use `.env.local` (git-ignored).
  - Production environments inject secrets via Kubernetes Secrets / External Secrets Operator synced from AWS Secrets Manager.

## 4. Versioning Strategy
- **Semantic Versioning (SemVer)**: `MAJOR.MINOR.PATCH`
- **API Versioning**: 
  - REST: URI Versioning (e.g., `/api/v1/orders`).
  - GraphQL: Schema evolution (deprecating fields instead of breaking).
  - gRPC: Package versioning (e.g., `package enterprise.order.v1;`).

## 5. Secrets Management Strategy
- **Local Dev**: `.env` files (Never committed).
- **CI/CD**: GitHub Actions Secrets for deployment credentials.
- **Production Infrastructure**: 
  - AWS KMS + Secrets Manager.
  - Kubernetes External Secrets Operator automatically syncs AWS secrets into pod-consumable Kubernetes Secrets.
  - Zero hardcoded credentials in source code or Docker images.

## 6. Git Workflow & Branch Strategy
- **Trunk-Based Development** with short-lived feature branches.
- **Branch Naming**: `type/scope-description` (e.g., `feat/auth-passkeys`, `fix/cart-checkout`).
- **Commitlint**: Strictly enforces Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).
- **Protection Rules**: `main` branch requires PR review (minimum 2 approvals), passing CI pipeline (Build, Lint, Test, SAST), and no unresolved comments.

## 7. Infrastructure Layout
- **Infrastructure**: Organized by deployment target (`kubernetes/`, `terraform/`) and environment (`staging/`, `production/`).
- **Docker**: Multistage `Dockerfile` in apps for minimal container size.

## 8. Documentation Layout
- **Architecture**: Driven by ADRs (Architecture Decision Records). ER Diagrams generated automatically from Prisma schema. Mermaid diagrams embedded in Markdown files.
- **API**: Centralized Swagger and GraphQL specs in `docs/api`.
