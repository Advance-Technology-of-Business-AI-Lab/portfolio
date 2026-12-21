> The public personal homepage is maintained in [`personal-capability/`](../personal-capability/README.md). This directory retains the earlier interactive atlas implementation. The current deployment workflow publishes the static homepage at `/portfolio/landscape/`.

# Personal Capability Atlas

Engineering · System Design · Technical Research

Author — Friedrich·Vladimir·Fuh·von·Blücher

Phase I is a static React / TypeScript / Vite application. Apache ECharts renders interactive statistical views and native SVG renders infrastructure layers and CUDA/CANN swimlanes. Zod validates configurations. All editing and image conversion happen in the browser. The published site has no application server, database, authentication service or LLM API.

## Develop

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The development server is a local build tool. The production deployment contains HTML, JavaScript, CSS, public JSON and images.

The public view uses Google-style sans-serif typography and document navigation. Image export tools are available inside management mode.

The project lives in `ai-infra-landscape/` in the portfolio repository. The deploy workflow lives at the repository root in `.github/workflows/deploy.yml`. The public application is served at `/portfolio/landscape/`.

## Data and meanings

`public/data/public-profile.json` is the only published configuration. The seed includes all 172 named technologies in the 13 supplied domains, with HCCL represented once in Distributed Inference and used by the CANN view through shared relationships. Initial status is Research & Learning. All initial dimension scores are null. A display weight of 1 gives every node equal visual emphasis and asserts no proficiency.

Status values map to Engineering Experience, Architecture & Design, Research & Learning and Hands-on Validation Required. A 0–5 self-assessment must be entered explicitly. Radar averages only non-null entries for each dimension and draws only with at least three entered dimensions. Gray heatmap cells mean unassigned.

Pie, donut and bar default to visible-node counts. Weighted mode uses each node's profile override, falling back to its display weight. Stacked bars use the same units. Dependencies are curated conceptual associations. The timeline is a conceptual route, with editable stages 0–6, without invented dates or work history. The network supports cycles. Sankey retains forward registry links so it remains a DAG.

Category names, technical names and primary-reference titles remain in English in both interface languages. The Chinese interface translates navigation, research context, registry and troubleshooting headings.

Reference links point to primary documentation or official data resources. Initial generic node descriptions specify research scope and can be expanded in the editor.

## Edit and persist

1. Open Settings. The initial setup Edit Key is `1234`.
2. Enter edit mode to create or restore Local Draft.
3. Use Selection to set global categories, per-profile categories and node selection.
4. Use Technology to edit descriptions, category, status, weights, scores, chart visibility and private local notes.
5. Use Presentation to edit titles, colors, density, chart availability, chart order and export dimensions. Create Custom Profile from any preset. New custom profiles start unpublished.
6. Use Pages to choose which profiles and visualization pages visitors may browse. Use Relationships to edit dependencies.
7. Content, scores, weights and layout are managed after unlocking with the owner-specified password 1234.
8. Refresh and enter edit mode again to recover the browser draft.

This Edit Key gate prevents casual edits. It can be bypassed with browser developer tools. It provides no confidential-data boundary and cannot change repository permissions. Never put secrets, internal data or credentials in published configuration. Keep genuinely private material in a local JSON file. LocalStorage persists on this browser and origin and provides no cloud sync.

Save Local Draft saves locally. Clear Local Draft deletes local storage. Reset Configuration replaces the local draft with the published configuration. Exit edit mode returns to published content. Public Preview displays a sanitized snapshot of the draft and can return to the complete saved draft.

Invalid JSON, unsupported versions, duplicate IDs, out-of-range scores and dangling references are rejected. Version 0 configurations using this field layout migrate to version 1. Other unknown versions are rejected. A corrupt stored draft leaves published data available and reports the failure.

## Import, export and publish

Import Configuration loads a full local JSON configuration through the editor. Export Full Configuration downloads `landscape.private.json`, including private notes and unpublished profiles. This file belongs in personal storage.

Export Public Configuration downloads `public-profile.json`. It retains only published profiles and the union of their globally visible, selected categories and nodes. It strips private notes, hidden nodes, unpublished profiles and invalidated dependencies. A troubleshooting case is included only when every associated node is public. Each chart applies the same filter plus its per-chart visibility flags.

Replace `ai-infra-landscape/public/data/public-profile.json` in GitHub and commit to main to publish. The browser does not write GitHub files and asks for no PAT. Local saves never update other visitors.

`.gitignore` excludes environment files, private configuration, drafts and the private directory. The workflow packages only existing public portfolio assets and the built landscape. It does not package source directories, node_modules or local private files. The validation step rejects a public input that still contains unpublished or hidden content.

The seven initial published profile routes are:

- `#/profile/full`
- `#/profile/ai-infra`
- `#/profile/inference`
- `#/profile/agent`
- `#/profile/cuda-cann`
- `#/profile/wearable`
- `#/profile/backend`

Custom profiles receive stable IDs and become public only after their publication checkbox is selected, the public JSON is exported, and that file is committed.

## Visualizations and images

Thirteen views share the registry. Pie, donut, radar, horizontal bar, stacked bar, treemap, sunburst, heatmap, Sankey, conceptual timeline, network, layered architecture and CUDA/CANN swimlane are included. Click named nodes or use the keyboard-accessible registry to open details.

Interactive SVG, PNG and WebP exports support light, dark and transparent backgrounds, README banner size, 1080p, 1440p, 4K and bounded custom dimensions. Width can be 320–7680 and height 240–4320. Author, subtitle, date, weight, capability status, legend, footer and watermark options are configurable. For very dense content, choose a focused profile or increase dimensions. Images embed their geometry and text and load no remote fonts or resources. System serif fonts supply text rendering.

`npm run build` validates the public input, type-checks, builds the app and generates these standalone images from published data:

- `exports/ai-infra-landscape.svg`
- `exports/ai-infra-landscape.png`
- `exports/technology-distribution.svg`
- `exports/technology-evolution.svg`
- `exports/cuda-cann-landscape.svg`
- `exports/inference-engine-landscape.svg`
- `exports/capability-matrix.svg`
- `exports/wearable-ai-landscape.svg`

The full matrix uses additional height so its 172 rows remain legible. Build-generated downloads always represent the published registry. Browser exports represent the active selection.

README embed example:

```markdown
[![AI Infrastructure Landscape](https://advance-technology-of-business-ai-lab.github.io/portfolio/landscape/exports/ai-infra-landscape.svg)](https://advance-technology-of-business-ai-lab.github.io/portfolio/landscape/#/profile/full)
```

## GitHub Pages

In the portfolio repository, select Settings → Pages → Source → GitHub Actions. Commit the workflow to `.github/workflows/deploy.yml` at repository root. Push to main runs configuration validation, regression checks, Vite build, image generation and Pages deployment. Existing portfolio pages are included in the uploaded artifact.

Vite defaults to `./` asset paths so the app works in the landscape subdirectory and in a standalone repository. `VITE_BASE_PATH` can override that path during build. Profile routes use hash routing and require no server rewrite.

For a standalone repository, move project contents to its root, remove the workflow working-directory and cache-path prefixes, and upload `dist` directly instead of assembling the combined portfolio.

## Validation

`npm test` checks default data meanings, visibility composition, private-data removal, schema rejection, version migration and empty radar semantics. TypeScript and production image generation are part of every build. Browser acceptance covers all thirteen chart switches, editing, refresh recovery, JSON downloads, SVG/PNG/WebP downloads, profiles, themes and mobile layout.

## Page management revision

Manage opens a password dialog. The owner-specified password is 1234. Page visibility, chart availability, order, content, dimensions and layout are editable only after unlocking. The Pages tab controls published profiles and allowed visualization pages. Visitors browse only published selections. The public knowledge-guide section, README download list and public export controls have been removed. Image tools remain in the editor. Browser drafts still require public configuration export and a repository commit to update other visitors. The front-end password gate provides no confidential-data protection.

The Google-style interface bundles a roughly 50 KB Chinese UI font subset derived from Noto Sans SC. Its modified family name is Landscape UI and its OFL license is included in public/fonts/OFL.txt. The application requests no full-sized external font.
