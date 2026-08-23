# Materia

Materia is a mobile-first, offline-first PWA for interior designers. It combines a local material library with a transparent panel and tile quotation calculator, so designers can capture finishes, measure walls, prepare pricing, and share quotations from the job site.

## What It Does

- Stores materials, compressed images, 360 preview links, and quotation sessions locally in IndexedDB.
- Supports panels and tiles with material-specific dimensions and prices.
- Accepts wall measurements in feet, inches, or metres and displays area in square feet.
- Calculates the required quantity using the configured wall area and material area.
- Adds one fixed labour charge for the complete fitting, not a labour charge per panel or tile.
- Exports the complete workspace as portable JSON, including locally stored images.
- Exports a readable quotation text file and shares it through the device share sheet or clipboard.
- Works without an account or a network connection after the app shell has loaded.

## Calculation Formula

Materia keeps the calculation deterministic and visible to the user:

```text
wallArea = wallWidth x wallHeight x numberOfWalls
pieceArea = materialWidth x materialHeight
quantity = ceil(wallArea / pieceArea)
materialCost = quantity x materialPrice
grandTotal = materialCost + fixedOverallLabour
```

Linear inputs are normalized to millimetres internally. The result is displayed in square feet:

```text
squareFeet = squareMetres x 10.7639104167
```

The core formula intentionally excludes cut allowance, taxes, transport, openings, edge finishing, and other optional extras. These should be confirmed separately with the client.

## Technology

- React 18 and TypeScript
- Vite
- Tailwind CSS
- Zustand
- Dexie.js and IndexedDB
- Framer Motion
- browser-image-compression
- lucide-react
- React Router

## Local Development

Requirements:

- Node.js 18 or newer
- npm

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

The production output is generated in `dist/`. The project currently requires no environment variables. `.env` is ignored and `.env.example` is included as a setup reference.

## Vercel Deployment

Materia is configured for Vercel's standard Vite deployment flow.

### Deploy from GitHub

1. Push the repository to GitHub.
2. In Vercel, select **Add New Project**.
3. Import the Materia repository.
4. Confirm these settings:

```text
Framework preset: Vite
Build command: npm run build
Output directory: dist
Install command: npm install
```

5. Select **Deploy**.

The included `vercel.json` keeps client-side routes working if additional routes are added later. No Vercel environment variables are required for the current feature set.

### Post-deployment checklist

- Open the deployed URL in a private browser window.
- Add a test material and upload an image.
- Open the image preview and verify the 360 preview link opens in a new tab.
- Create a quotation and confirm the displayed formula and grand total.
- Test **Export quote**, **Share quote**, and workspace JSON export.
- Install the PWA on a mobile device and test it once offline.
- Confirm that refreshing the root URL still loads the application.

## User Workflow

1. Open Materia and optionally enable persistent storage.
2. Add a panel or tile by photographing a swatch or selecting an image.
3. Enter the SKU, category, finish, dimensions, price, optional 360 preview URL, and notes.
4. Browse the responsive material library and use on-device search or quick filters.
5. Open Quotation Studio from a material card.
6. Enter wall width, wall height, number of walls, and fixed overall fitting labour.
7. Review the transparent formula and cost breakdown.
8. Export or share the quotation.
9. Export the full workspace when moving to another device or creating a backup.

## Project Structure

```text
src/
  components/
    CalcSheet.tsx       Quotation calculator and export/share actions
    FilterBar.tsx       On-device search and quick filters
    MaterialCard.tsx    Material card, image preview, and 360 link
    MaterialSheet.tsx   Add/edit material form and image upload
    SettingsSheet.tsx   Storage, import, and export controls
    Workspace.tsx       Main bento-grid workspace
    ui.tsx              Shared UI primitives
  db/
    index.ts            Dexie database and table definitions
  lib/
    calc.ts             Unit conversion and quotation mathematics
    catalogFilter.ts    Local catalog filtering and sorting
    image.ts            Client-side image compression
    pwa.ts              Persistent storage and service-worker helpers
    quote.ts            Quote text generation and download
    url.ts              External preview URL validation
    workspace.ts        Workspace JSON import and export
  store/
    calcStore.ts        Calculator state and saved quotations
    materialStore.ts    Material records and catalog state
    settingsStore.ts    Persistent local settings
  types.ts              Shared TypeScript domain types
public/
  manifest.webmanifest  PWA metadata
  sw.js                 Offline app-shell service worker
vercel.json              SPA rewrite configuration
```

## Storage and Privacy

Materia is zero-auth and local-first:

- Material records and quotation sessions stay in the browser's IndexedDB.
- Compressed images are stored as data URLs in the local database.
- Workspace export files contain the stored records and images, so treat them as private project files.
- No application backend or remote database is required.
- Clearing browser data can remove the local workspace. Use workspace export for backup.

The existing internal database name is retained for compatibility with earlier StudioCalc data. This does not affect the user-facing Materia brand.

## PWA Notes

- `public/manifest.webmanifest` enables standalone installation.
- `viewport-fit=cover` supports mobile safe areas.
- Apple standalone metadata and an Apple touch icon are included for Home Screen installation.
- The service worker checks for a fresh document on navigation and falls back to the cached application shell when offline.
- Persistent storage is requested through the browser Storage API when supported.
- HTTPS is required for service workers and persistent storage in production. Vercel provides HTTPS by default.

## Seed Data

An empty database is populated with sample veneer, acrylic, laminate, HDHMR, porcelain tile, ceramic tile, and stone tile records. Seed data is created only when the materials table is empty, so existing user libraries are not modified automatically.

## Data Compatibility

When changing persisted material or quotation fields:

1. Update the shared type in `src/types.ts`.
2. Provide a fallback for older records when reading the field.
3. Add a Dexie database version if the schema or indexes change.
4. Test workspace export and import with an older JSON file.

## Quality Checks

Before pushing or deploying:

```bash
npm run build
git diff --check
```

There is currently no automated unit-test suite. The production build runs TypeScript validation and Vite bundling. The main remaining calculation limitation is that quantity is area-based; sheet nesting and cut-plan optimization are not modeled.

## License

See [LICENSE](LICENSE).
