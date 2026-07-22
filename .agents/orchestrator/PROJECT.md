# Project: Next.js Frontend UI Integration

## Architecture
- **Monorepo Structure**: pnpm workspace-based.
- **Frontend App**: `@enterprise/app-web` located in `apps/web/`.
- **Router**: Next.js App Router.
- **Styling**: Tailwind CSS with PostCSS.

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|---|---|---|---|
| 1 | Setup & Initialization | Create BRIEFING.md, plan.md, progress.md, context.md | None | DONE |
| 2 | Code Migration | Migrate Next.js project files from `frontend/` to `apps/web/`, preserving workspace name `@enterprise/app-web` | M1 | DONE |
| 3 | Production Build Verification | Build Next.js app in `apps/web/` successfully | M2 | DONE |
| 4 | Dev Server & Rendering Verification | Verify `/` and `/search` pages render correct HTML components via curl | M3 | DONE |

## Interface Contracts
- **Root Page (`/`)**: Must render a Hero section and featured Categories.
- **Search Page (`/search`)**: Must render a search input field and a filter sidebar.
- **Dependencies**: Uses standard workspace dependencies listed in `package.json`.
