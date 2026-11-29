# SKYLER Portfolio — Asset Maintenance Guide

## Folder Structure
- `assets/worlds/{home-sky,cat-cafe,study-room,cloud-explorer,engineering-lab,leadership-memory-gallery,achievement-milestone-trail,academy,contact-horizon}/{dark,light}/background/scene.webp` — Primary full-bleed environmental background artwork integrated from `assets/SKYLER_Background_Upgrade_Pack`.
- `assets/branding/mascot/{oreny,bluey}/` — Dual-theme furry British Shorthair companions (**Oreny** for Dark Mode, **Bluey** for Light Mode) poses (`poses/*.webp`), 8-frame walking sprites (`sprites/*.webp`), and character sheets (`reference/character-sheet.webp`).
- `assets/worlds/shared/decorations/` — 15 modular transparent `.webp` props (`coffee-cup.webp`, `cat-bed.webp`, `cloud.webp`, `moon-cloud.webp`, `lantern.webp`, `mailbox.webp`, `paper-airplane.webp`, `pilot-goggles.webp`, `books.webp`, `open-book.webp`, `plant.webp`, `signpost.webp`, `star-trophy.webp`, `stars.webp`, `paw.webp`).
- `assets/projects/{project-folder}/` — Per-project folders (`cover/`, `logo/`, `screenshots/`, `architecture/`, `demo/`, `results/`, `presentations/`, `documents/`, `evidence/`, `gallery/`, `project-description.md`, `asset-checklist.md`, `manifest.json`).
- `assets/leadership/{role-slug}/events/{event-slug}/` — Leadership roles and individual event galleries.
- `assets/achievements/competitions/{slug}/` — Competition evidence, team photos, certificates.
- `assets/education/utar/` — Graduation, degree, and academic recognition.
- `assets/experience/jabil-gbs/` — Public-safe internship materials.
- `assets/certificates/{slug}/` — Individual credential images and PDFs.
- `assets/documents/resume/` & `assets/documents/academic-transcript/` — Downloadable PDFs (`assets/Hii Zi Wei CV.pdf` and `assets/documents/academic-transcript/Hii-Zi-Wei-Academic-Transcript.pdf`).
- `assets/SKYLER_Background_Upgrade_Pack/` & `assets/SKYLER_Immersive_Asset_Pack/` — Preserved original extracted asset packs.

## How to Upgrade Backgrounds or Mascot Poses to Native Full-HD
1. **Replace Concept-Resolution Scene Backgrounds (`scene.webp`) with Native `1920×1080` / `2560×1440` Artwork**:
   - All 18 scene backgrounds currently resolve from `assets/worlds/{scene}/{dark,light}/background/scene.webp` via `js/world-parallax.js`.
   - When you generate native `1920×1080` (`16:9`) replacements using the prompts in [ADDITIONAL-ASSETS-REQUIRED.md](file:///d:/User%20Files/Documents/myportfolio/ADDITIONAL-ASSETS-REQUIRED.md), save them to the exact same `assets/worlds/{scene}/{dark,light}/background/scene.webp` paths (and update `"aspect": "wide"` in `WORLD_ASSETS` inside `js/world-parallax.js` for the 9 scenes that were previously `553×149` panoramic strips).
2. **Add Dedicated Mobile Portrait Backgrounds (`1080×1920`)**:
   - Place `1080×1920` portrait illustrations at `assets/worlds/{scene}/{dark,light}/mobile/scene.webp`.
3. **Upgrade Mascot Poses (`768×768`)**:
   - Replace the files in `assets/branding/mascot/{oreny,bluey}/poses/*.webp` and `sprites/*.webp` with native `768×768` / `256×256` transparent WebP renders.
