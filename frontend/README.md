# AQL Query frontend (Angular 22)

Standalone, zoneless Angular 22 with Angular Material. Routes: `/` (getting started), `/query-adv` (query builder + wizard), `/system-source` (system sources).

- `npm install`
- `npm run dev` serves on port 5173 (same as the old Vite setup)
- `npm run build` outputs to `dist/aql-query/browser`

The production server must fall back to `index.html` for unknown paths.
