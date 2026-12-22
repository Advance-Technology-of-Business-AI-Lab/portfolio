# Academic AI personal homepage

Public route: `/portfolio/landscape/`. Source of truth: `personal-capability/`.
The repository workflow copies this directory into the published Landscape route.

## Structure
- `index.html`: semantic, pre-rendered overview, six technical domains and research notes.
- `resume.html`: public capability summary and print view; no private resume attachment or contact details.
- `style.css`: shared academic editorial design, responsive navigation, presentation and print styles.
- `site.js`: progressive enhancement for chapters, accessible tabs, hash links, step-by-step SVG explanations, fullscreen, dialogs and a KV capacity calculator.

All content remains readable without JavaScript. The enhanced view has eight chapters. Each technical domain provides Stack, Mechanism, Practice and Evidence views. Arrow keys navigate chapters; focused tabs follow the ARIA tab keyboard pattern. P toggles presentation and F toggles fullscreen. Print expands every panel.

Mechanism diagrams are explanatory models. Project links lead to the existing Foogle, Vantage and Pocket pages with their original validation boundaries. Engineering practice, architecture design, teaching experiments and ongoing research retain separate labels. No numerical skill scores, generated benchmark claims, private Drive URLs or unpublished resume files are included.

Design follows the owner's Engineering Editorial / Swiss Technical direction: warm white, graphite, restrained green and blue, serif display typography, monospace labels, consistent grids and explicit diagram semantics. No third-party JavaScript, remote fonts, telemetry or network APIs are required.

The mirrored HTML/CSS/JS files in `landscape/` are kept in sync for repository browsing; deployment continues to use `personal-capability/`.
