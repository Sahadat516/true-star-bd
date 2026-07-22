# Project Context

## State of the Project
- Codebase contains a complete Next.js frontend application inside `frontend/` directory, which is outside the monorepo workspaces.
- `apps/web/` workspace contains only an empty `package.json`.
- The task requires configuring `apps/web` to build and run the Next.js app with Landing page and Search/Filter pages.

## Decisions Made
- Migrate frontend assets and config from `frontend/` into `apps/web/` so they are managed as part of the monorepo workspaces.
- Retain the name `@enterprise/app-web` for workspace dependency linking.
- Trigger `pnpm install` at root to resolve dependencies and build packages.

## Lessons Learned
- Initial analysis shows `frontend/` contains fully working components (`Header`, `Footer`, `G2GProductCard`, `ChatWidget`, etc.), and page routes for `/` (`app/page.js`) and `/search` (`app/search/page.js`).
- Port 3000 might be in use on the local system, so the dev server can automatically fall back to 3001. Verification scripts should dynamically detect or gracefully check alternate ports if needed.
- Next.js development server correctly serves server-side pre-rendered React Server Components (RSC) and HTML shell which can be validated via fetch/curl.
- Build trace tracking and pnpm monorepo workspaces are successfully integrated with `@enterprise/app-web`.

