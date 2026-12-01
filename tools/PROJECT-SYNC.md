# Synchronise GitHub project evidence

Run from the portfolio checkout with Node.js 20 or newer. Discovery and downloads require access to GitHub. The site itself uses its existing local asset index.

```powershell
npm run sync:projects:dry-run
npm run sync:projects:dry-run -- --project=vericargo
npm run sync:projects:report
```

Discovery resolves the account from the Git remote and checks the repositories already linked in `js/projects-data.js`. It records commit and file hashes, visibility, documentation paths, README headings and media candidates. Candidate files are listed in `tmp/project-sync/PROJECT-SOURCES.json`, which is ignored by Git. Use `--authenticated` with an existing read-authorised GitHub CLI session if you need to inventory private sources. Private sources are recorded for review, and the apply command accepts public repository assets only.

To inventory a checkout already on your computer, use the ignored `tmp/project-sync/local-repositories.json` file. Set the project slug as the key and the absolute checkout path as the value. The script records documentation and media paths for private review. After the first online run, add `--offline` to refresh local checkout evidence without spending GitHub API quota.

Review an actual file before approving it. Include its exact repository path and blob SHA in the ignored `tmp/project-sync/publication-review.json` file. For example, copy a confirmed record from the source manifest into an array with these fields:

```json
[
  {
    "project": "vericargo",
    "repo": "yucodings/vericargo_extension",
    "path": "VeriCargo_Store_Screenshot_1280x800.jpg",
    "sha": "9db836ebfcbcbc8f65d57b3a10cd843acc8394aa",
    "category": "screenshots",
    "title": "VeriCargo inbox and document workflow",
    "caption": "Inbox classification, document comparison and human review.",
    "approved": true
  }
]
```

```powershell
npm run sync:projects -- --project=vericargo
npm run assets:validate
```

Apply checks the downloaded bytes against the reviewed blob, reuses identical local assets, appends supporting media to the existing project manifest and regenerates the site asset index. The project case studies stay editable in `js/projects-data.js`. Check its diff alongside the generated index and existing document settings before publishing. The script performs local writes only.

GitHub attachments and release media may require individual review. Git LFS pointer files, credentials, vendored/build output and files above the download limit are excluded from automatic collection.
