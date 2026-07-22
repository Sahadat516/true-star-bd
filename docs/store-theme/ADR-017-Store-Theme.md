# ADR 017: Headless Theme Token System

## Status
Accepted

## Context
Project Titan requires a Store Theme architecture that is highly flexible. Sellers will eventually want custom layouts and colors, but we cannot afford to generate static CSS on the backend, as it limits support for native mobile apps or headless API consumers.

## Decision
1. **Token Pattern**: We implemented a pure `ThemeToken` and `ThemeVariable` mapping architecture.
2. **Abstract Rendering**: The domain acts purely as a configuration JSON state store. It maps logical variables (`button.bg`) to design tokens (`color.primary`). 
3. **Frontend Responsibility**: The backend does *not* render HTML or CSS. The frontend (Next.js/React or Mobile) consumes the JSON token payload and generates dynamic styling on the client side (e.g., passing tokens into Styled Components or Tailwind Configs dynamically).

## Consequences
- Requires strict validation (`ThemePolicy`) on the backend to ensure a variable doesn't point to an undefined token, which would break the frontend UI.
