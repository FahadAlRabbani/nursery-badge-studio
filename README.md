# NurseryBadge Studio

Design and print credit-card-size staff badges for a nursery. React + TypeScript, built with Vite.

## Scripts

Uses [pnpm](https://pnpm.io) (version pinned in `package.json` → `packageManager`).

```sh
pnpm install   # once
pnpm dev       # dev server with hot reload
pnpm build     # type-check and build to dist/
pnpm preview   # serve the built dist/ locally
pnpm test      # run the tests once (pnpm test:watch to re-run on save)
```

## Dependencies

- `react`, `react-dom`
- `idb-keyval`: drafts autosave to the browser's IndexedDB, which holds far more than localStorage.
  A draft left in localStorage by an older version is moved across on first load.
- `react-easy-crop`: crop/zoom dialog that frames staff photos to the badge's 30 × 36 mm shape.
- `lucide-react`: icons (only the ones used end up in the bundle).
- `@fontsource-variable/inter`: the Inter font, bundled so badges print identically on every computer.

## Printing

The preview shows real A4 sheets of ISO card-size badges (85.6 × 54 mm), edge to edge, with cut
marks in the margins. In the print dialog choose **Margins: None** (or "Save as PDF") and 100 %
scale so the marks line up.

| Layout | Per A4 sheet |
|---|---|
| Landscape, photo left | 10 (2 × 5) |
| Landscape, photo right | 10 (2 × 5) |
| Portrait | 9 (3 × 3) |

Each staff member can also have an optional **staff ID** and a **first aider** mark on their badge.

## CSV import

Required column: `name`. Optional: `role`, `photo_url`, `staff_id`, `first_aider` (yes/no, true/false, 1/0).
Common alternative headers are accepted too, e.g. "Full Name", "Job Title", "Employee ID".

## Node version

`package.json` pins Node `24.x` (current LTS). DigitalOcean builds with it, and nvm picks it up locally.
The tests need Node ≥ 22.15 (jsdom), so don't pin lower.

Uploaded images are shrunk before saving (photos to 500 × 600 JPEG, logos to at most 512 px PNG),
so drafts stay small.

Dev only: `vite`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`.

## Layout

- `src/App.tsx`: loads the saved draft, then renders the editor
- `src/Studio.tsx`: app state, autosave, staff add/edit/remove/import, reset all
- `src/components/`: top-bar, sidebar sections, staff form, dialogs (crop, confirm), toasts, A4 badge sheets
- `src/lib/`: colour theming and contrast, CSV parsing, file reading, image resizing/cropping,
  IndexedDB load/save, backup export/import
- `*.test.ts(x)`: tests next to the code they cover
- `v1/`, `v2/`: earlier single-file HTML versions, kept for reference
