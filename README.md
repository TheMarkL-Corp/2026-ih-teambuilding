# 2026 iH Team Building

Interactive event stage and host control web app for **2026 iH Team Building**.

## Local Development

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npx vitest run
npm run build
```

## Stage Mode (Dual-Screen Sync)

- **Host View:** `/` (default) — includes the collapsible bottom Host Dock and keyboard shortcuts.
- **Stage View:** `/?mode=stage` (or click **Pop out Stage** in the Host Dock) — hides host controls and syncs live state from the Host window via `BroadcastChannel` (with `localStorage` fallback).

## GitHub Pages Deployment

1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Deploy the `dist/` directory to GitHub Pages (e.g., via `gh-pages` or GitHub Actions).
   - If deploying to a repository subpath (`https://<user>.github.io/<repo>/`), ensure `base` in `vite.config.ts` is set to `'/<repo>/'` before building.

## Host Keyboard Shortcuts

Shortcuts are active in Host mode when not typing in an input, textarea, or select field:

| Key | Action |
| --- | --- |
| `ArrowLeft` | Previous enabled segment |
| `ArrowRight` | Next enabled segment |
| `H` | Toggle Host Dock visibility |
| `M` | Toggle audio mute |
| `C` | Toggle Corner Clock visibility |
| `F` | Toggle Fullscreen |
