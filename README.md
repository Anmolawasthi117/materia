# Materia

Materia is a mobile-first Progressive Web App for interior designers who need to maintain a material library and produce fast panel and tile quotations while working on site.

The application is intentionally offline-first. Materials, compressed swatch images, and saved quotation sessions are stored in the browser with IndexedDB through Dexie.js. No account or backend is required for the core workflow.

## Product Flow

1. Open the app and optionally enable persistent browser storage.
2. Add a material by photographing or selecting a swatch image.
3. Enter the SKU, category, finish, sheet dimensions, price, and notes.
4. Browse the material library through the bento grid.
5. Search with standard filters or natural language such as `glossy under INR 3000`.
6. Open a material in Quotation Studio.
7. Enter wall dimensions, wall count, and one fixed labour cost for the overall fitting. Width and height can use different units.
8. Save the quotation session locally or export the full workspace as JSON.

## Technology

- React 18 with TypeScript
- Vite for development and production bundling
- Tailwind CSS for the visual system
- Zustand for client-side UI and settings state
- Dexie.js for IndexedDB persistence
- Framer Motion for sheets, cards, and button micro-interactions
- browser-image-compression for WebP image compression
- lucide-react for icons
- React Router for the application route shell

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The production build is emitted to `dist/`.

## Environment Variables

Copy `.env.example` to `.env` if the file does not already exist, then add the optional Groq key:

```env
VITE_GROQ_API_KEY=gsk_your_key_here
VITE_GROQ_MODEL=qwen/qwen3.6-27b
```

The repository includes a blank `.env` placeholder for local setup. `.env` is ignored by git, while `.env.example` is safe to commit.

The app also accepts the key from the Settings sheet. A key found in `VITE_GROQ_API_KEY` is used as the initial value, and the settings value is persisted in local storage. `VITE_GROQ_MODEL` controls the model sent to Groq; the default is the verified `qwen/qwen3.6-27b` model.

### Security note

This is a zero-auth client-only application. Vite `VITE_*` values are bundled into browser code, so a Groq key placed in `.env` is visible to users of the deployed app. This is acceptable for a personal or trusted-device workflow, but a multi-user production deployment should move the Groq call behind an authenticated server or edge function.

## Project Structure

```text
src/
  components/
    CalcSheet.tsx       Quotation calculator bottom sheet
    FilterBar.tsx       Search input, quick filters, AI trigger
    MaterialCard.tsx    Material library card and edit action
    MaterialSheet.tsx   Material intake, edit, and image upload sheet
    SettingsSheet.tsx   API key, storage, import, and export sheet
    Workspace.tsx       Main responsive bento-grid workspace
    ui.tsx              Shared buttons, fields, pills, and sheet primitive
  db/
    index.ts            Dexie database and IndexedDB table definitions
  lib/
    calc.ts             Pure unit conversion and quotation calculations
    groq.ts             Local filtering, Groq parsing, and filter application
    image.ts            Client-side WebP compression pipeline
    pwa.ts              Persistent storage and service worker helpers
    workspace.ts        JSON workspace export/import helpers
  store/
    calcStore.ts        Calculator inputs and saved quotation sessions
    materialStore.ts    Material records and catalog filters
    settingsStore.ts    Persisted local settings and Groq key
  types.ts              Shared domain types
  App.tsx               React Router entry point
  main.tsx              React bootstrap and service worker registration
  styles.css            Global CSS and mobile interaction rules
public/
  manifest.webmanifest  PWA metadata
  sw.js                 Offline app-shell service worker
```

## State and Storage Model

### Zustand stores

`useMaterialStore` mirrors the material table in memory and owns catalog filters and the active material.

`useCalcStore` owns the current quotation inputs, selected material, and saved quotation sessions.

`useSettingsStore` uses Zustand persistence with local storage for the Groq key, persistent-storage status, and preferred unit.

### Dexie tables

The database currently remains named `studiocalc-db` internally to preserve existing user data during the Materia rebrand. It contains:

- `materials`: SKU, category, finish, dimensions, price, notes, timestamps, and compressed image data URL.
- `sessions`: material ID, calculator inputs, calculated result, title, and timestamps.

The first empty launch seeds three example materials so the interface is useful before the first upload. The seed records are only created when the materials table is empty.

## Image Pipeline

Material images are passed through `compressMaterialImage` before being stored:

- Maximum target size: 0.15 MB
- Output type: WebP
- Maximum dimension: 1600 pixels
- Web Worker enabled when supported
- Data URL stored directly in IndexedDB for simple offline rendering and export

The upload field uses `capture="environment"` on mobile browsers, allowing a camera-first flow while still supporting normal file selection.

## Quotation Mathematics

All linear calculator inputs are converted to millimetres before calculation. Width and height can be entered in different units, such as width in `ft` and height in `meter`. Materia normalizes each value independently, calculates the total wall area, and displays the result in square feet.

Square feet is an area output, not a linear input. The app accepts `ft`, `inch`, or `meter` for width and height, then converts the resulting area to `sq ft` automatically. Millimetres remain an internal storage unit for catalog dimensions and precision.

```text
wallAreaSqMm = roomLengthMm * roomHeightMm * wallCount
panelAreaSqMm = materialHeightMm * materialWidthMm
pieceCount = ceil(wallAreaSqMm / panelAreaSqMm)
materialTotal = pieceCount * piecePrice
grandTotal = materialTotal + laborCostOverall
wallAreaSqFt = wallAreaSqMm / 1,000,000 * 10.7639104167
panelAreaSqFt = panelAreaSqMm / 1,000,000 * 10.7639104167
```

The cost breakdown is:

```text
materialCost = pieceCount * material.sheetPrice
laborCost = laborCostOverall
grandTotal = materialCost + laborCost
```

`ceil` is used instead of `floor` because a partial panel cannot be ordered as a complete panel. Cut allowance, HDHMR, edge finishing, transport, tax, and other optional extras are intentionally not included in this core quotation formula.

## Natural-Language Filtering

When a Groq key is available, `parseCatalogQueryWithGroq` sends the query to:

```text
https://api.groq.com/openai/v1/chat/completions
```

The configured model defaults to `qwen/qwen3.6-27b` and can be changed with `VITE_GROQ_MODEL`. The prompt asks for a small JSON filter object containing:

- `keywords`
- `categories`
- `finishes`
- `minPrice`
- `maxPrice`
- `sortBy`
- `sortOrder`

If the key is missing or the request fails, `localCatalogFilter` provides a deterministic fallback for common categories, finishes, price ceilings, and sorting words.

## Workspace Portability

Export creates a file named like:

```text
materia-workspace-2026-08-23.json
```

The exported JSON contains:

```ts
{
  version: 1,
  exportedAt: string,
  materials: Material[],
  sessions: QuoteSession[],
  settings?: {
    groqApiKey?: string,
    preferredUnit?: DimensionUnit
  }
}
```

Import validates the version and record arrays, then replaces both Dexie tables inside one read-write transaction. Images remain portable because they are stored as compressed data URLs.

## PWA Behavior

- `public/manifest.webmanifest` enables standalone installation.
- `viewport-fit=cover` supports iOS safe-area layouts.
- `public/sw.js` caches the app shell and serves cached assets when offline.
- `requestPersistentStorage` calls the browser Storage API when available.
- The global CSS prevents accidental zooming and text selection while keeping form fields selectable.

For a deployed PWA, serve the app over HTTPS. Service workers and persistent storage are restricted in insecure contexts except for localhost development.

## Design Decisions

- Bottom sheets are used instead of desktop-style modal dialogs so the main catalog remains visually anchored on mobile.
- The visual system uses paper backgrounds, structural borders, crisp black typography, and restrained shadows rather than a dark SaaS dashboard.
- Motion is concentrated in high-value interactions: sheet transitions, card entry, button spring presses, and filter state changes.
- Material images are stored locally so the core catalog remains available without network access.

## Adding Features

When adding a domain feature:

1. Add or update the shared type in `src/types.ts`.
2. Update the Dexie schema in `src/db/index.ts` with a new database version if persistence changes.
3. Keep reusable calculations in a pure function under `src/lib`.
4. Keep durable state in the relevant Zustand store.
5. Use a sheet or composed workspace section for UI rather than introducing a separate modal pattern.
6. Add a comment to each new library helper explaining its responsibility.
7. Run `npm run build` before pushing.

## Push-Ready Checklist

- `.env` is ignored and `.env.example` documents the required variable.
- `node_modules/`, `dist/`, logs, editor files, and TypeScript build metadata are ignored.
- The app builds with `npm run build`.
- The service worker and manifest live in `public/` and are copied into `dist/` during build.
- No authentication or remote database is required for the core workflow.

## Current Limitations

- There is no automated unit-test suite yet.
- The Groq key is client-side when configured through Vite.
- The service worker uses a simple cache-first strategy rather than a versioned runtime asset manifest.
- Quotation math is area-based; sheet nesting and cut-plan optimization are not modeled.

