# Project memory

## Product intent & audience

- Multi-tenant QR restaurant SaaS platform (React + TypeScript + Tailwind, Vite).
- Flows: public restaurant directory → customer ordering via QR (`/r/:slug?table=X`) → owner dashboard → per-station kitchen/canteen/waiter views → super admin oversight.
- Target market is Afghan restaurants: primary languages are Dari (دری), Pashto, and English, with automatic RTL/LTR flipping across the UI.

## Brand personality & voice

- Warm, hospitable, food-forward; avoids generic "cookie cutter" looks (per `.bolt/prompt`, not restated here).
- Trilingual copy throughout; needs consistent translations when adding UI text.

## Visual design & UX direction

- Custom Tailwind palette: `ember` (primary accent) and `cream` (background) color scales — these must stay defined in the Tailwind theme; do not use unregistered custom color names elsewhere.
- Avoid overriding Tailwind's built-in `amber` scale (breaks default shades).
- Icons: lucide-react only; note `Restaurant` icon is unavailable in the pinned lucide version — use `Utensils` instead.
- Import modules via `@/` alias (mapped in `.bolt/prompt`; convention is relied on across the codebase).
- UI patterns in use: hero + search directory, floating cart button, categorized menus with per-item notes, QR download/print cards, live status flow boards (New → Preparing → Ready → Delivered), KPI tables for super admin.

## Decisions, constraints & rationale

- Seeded demo data: "Kabul Palace" and "Shamama Burgers" restaurants with sample orders and tables.
- Demo accounts exist for super admin and restaurant owners (credentials are stored in the app's own demo data, not here; memory must not contain actual passwords).
- Suspend/activate controls hide suspended venues from the directory and block their ordering.
- Slug validation on restaurant creation; owner onboarding accepts logo URL or file upload with preview.
- Build (`vite build`) and typecheck are the verification gates; keep both error-free.
- No extra UI/icon/theme packages beyond lucide-react unless necessary.

## Open questions & assumptions

- Authentication is currently demo-level (hardcoded seed accounts); real auth/secure storage strategy is unresolved.
- No persistence layer beyond in-app state yet — backend/DB choice is open.
- Payment integration, order analytics depth, and multi-branch support are unaddressed.
- Table-number enforcement rules for the "no table" guard may need refinement.