# SKYLER Website Pet — Orange British Shorthair (`BYTE`)

By default, the portfolio renders a lightweight, theme-aware inline SVG British Shorthair mascot (`js/mascot-pet.js`) with context-specific states (`peek`, `waving`, `graduation`, `working`, `celebrating`, `sleeping`).

## Replacing With Custom Illustrations
1. Export transparent PNG or WebP illustrations (recommended 256×256 or 512×512) into the corresponding `poses/{state}/` folder (e.g. `poses/graduation/cat-graduation.webp`).
2. Add entries to `manifest.json` with `"approvedForPublic": true`.
3. Update `window.SKYLER_PARAMS.mascot.name` in `js/sky-params.js` if you want to rename `BYTE`.
