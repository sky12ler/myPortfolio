# SKYLER Portfolio — Asset Maintenance Guide

## Folder Structure
- `assets/projects/{project-folder}/` — Per-project folders (`cover/`, `logo/`, `screenshots/`, `architecture/`, `demo/`, `results/`, `presentations/`, `documents/`, `evidence/`, `gallery/`, `project-description.md`, `asset-checklist.md`, `manifest.json`).
- `assets/leadership/{role-slug}/events/{event-slug}/` — Leadership roles and individual event galleries.
- `assets/achievements/competitions/{slug}/` — Competition evidence, team photos, certificates.
- `assets/education/utar/` — Graduation, degree, and academic recognition.
- `assets/experience/jabil-gbs/` — Public-safe internship materials.
- `assets/certificates/{slug}/` — Individual credential images and PDFs.
- `assets/documents/resume/` & `assets/documents/academic-transcript/` — Downloadable PDFs.
- `assets/branding/mascot/{orange-cat,blue-cat}/` — Dual-theme British Shorthair companion (`BYTE`) sprite/SVG poses.
- `assets/worlds/leadership-memory-gallery/{ropes,clips,fairy-lights,card-textures,decorations}/` — Hanging Leadership Flip Card gallery props.
- `assets/worlds/achievement-milestone-trail/{paths,markers,trophies,decorations}/` — Achievement Adventure Trail markers and props.
- `assets/_templates/` — Unpublished templates for adding new entries.

## How to Add Assets
1. **Project screenshots / diagrams**: Place the image in `assets/projects/{project}/screenshots/` (or `architecture/`, `results/`), add an entry to that project's `manifest.json` with `"approvedForPublic": true`, and run:
   ```bash
   npm run assets:sync
   npm run assets:validate
   ```
2. **Project descriptions**: Edit `js/projects-data.js` (`overview`, `problem`, `solution`, `contributions`) and mirror changes in `assets/projects/{project}/project-description.md`.
3. **Leadership events**: Copy `assets/leadership/{role}/events/_event-template/`, fill `event-description.md` and `manifest.json`, and update `js/leadership-data.js`.
4. **Replace Résumé**: Update `assets/Hii Zi Wei CV.pdf` (or update `path` in `assets/documents/resume/manifest.json` and run `npm run assets:sync`).
5. **Add Academic Transcript**:
   - Redact Student ID, NRIC, DOB, address, and private QR codes from the PDF.
   - Save as `assets/documents/academic-transcript/Hii-Zi-Wei-Academic-Transcript.pdf`.
   - Set `"approvedForPublic": true` and `"downloadable": true` in `assets/documents/academic-transcript/manifest.json`.
   - Run `npm run assets:sync` and `npm run assets:validate`. The **Download Academic Transcript** button will automatically appear alongside **Download CV**.
