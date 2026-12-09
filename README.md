# Thiago Freitas — professional portfolio

Static Astro website for GitHub Pages. The portfolio itself has no backend. The transaction review application linked from it requires an authenticated service.

## Develop and deploy

Use Node 22 or newer: `npm ci`, `npm run dev`, and `npm run build`. GitHub Actions builds `dist/` and deploys to the user Pages site on pushes to `main`. Configure Pages to use GitHub Actions in repository settings. This root site does not change the separate project Pages repositories.

## Content and discovery

`src/data/projects.json` is the authoritative, manually curated catalogue. Entries define slug, name, eyebrow, description, categories, tech, status, public links, featured flag, and case-study fields. Array order controls display order. To add or approve a project, inspect `src/data/discovered.json`, verify the public repository, ownership, application, source and claims, then add a complete entry to `projects.json`. Do not copy unverified descriptions. Set `featured` to false for catalogue-only entries. Remove an entry to hide it; for an archived public project retain it only when useful and set its status to `Archived project`.

`npm run discover` queries only public owner repositories, deduplicates by full name, records fork/archive/update metadata, checks the public README endpoint, and probes the conventional Pages URL. A 200 response is only a candidate, not proof of a Pages deployment; manually verify it and check custom domains. The scheduled/manual discovery workflow writes only `discovered.json`; it never edits curated text or renders pending projects. `npm run check-links` validates curated links. GitHub API rate limits or transient network failures can require retrying. Metadata timestamps change on each run.

Edit `src/pages/index.astro` and `src/pages/about.astro` for professional information. Case studies are generated from the catalogue. The theme is in `src/styles/global.css`. The social image and favicon are in `public/`. If real screenshots are added, capture only publicly accessible, sanitized views at consistent dimensions, optimize them, and store them in `public/`; never fabricate application results. Rebuild and verify responsive layout and links after changes.

## Confidentiality

Never add private repository names, credentials, internal infrastructure, wallet inventories, or operational data. Do not copy private source into this public repository. Do not change existing projects or repository visibility. Claims and individual contributions need public evidence or explicit authorization; label limitations and preserve attribution to teams.
