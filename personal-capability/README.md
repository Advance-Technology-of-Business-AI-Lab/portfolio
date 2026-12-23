# Engineering project domains

Public route: /portfolio/landscape/. The source of truth is personal-capability/.

## Taxonomy
1. Backend and platform engineering
2. Cloud and distributed systems
3. Training and inference infrastructure
4. Agent applications and runtime
5. Post-training and evaluation
6. Data governance and processing
7. Sports health and wearable intelligence

The first six domains describe the Huawei-era engineering background through public explanatory projects and open-source reference architectures. The health series has a separate company background and domain language. No private resume text, contact details, internal source code, private Drive URLs or benchmark claims are published.

## Languages and interaction
index.html, en.html and ja.html contain complete Chinese, English and Japanese editions. The language selector retains the active chapter and view. Technical identifiers remain in their original form. Script controls, diagram captions, navigation and metadata are localized. No translation API or remote font is used.

Each domain has stack, mechanism, project-design and reference/validation views. Diagrams explain responsibilities rather than internal deployment topology. Legacy section links resolve to the matching new domains. P toggles presentation; F toggles fullscreen; arrow keys navigate chapters or focused tabs. Print expands all sections. Content remains readable without JavaScript. resume.html is a compatibility route to the project index.

build_site.py generates the static language editions from structured multilingual project data. Run it from this directory with Python 3. style.css and site.js provide the shared presentation system. The repository deployment workflow copies all three language editions. The landscape/ mirror is synchronized for repository browsing.

## Presentation update
The default route is English with the Google-inspired theme. Language order: English, Simplified Chinese, Traditional Chinese, Japanese. en.html remains an English alias. zh.html and zh-Hant.html provide explicit Chinese routes. The Google and Academic themes share identical project content; the browser remembers theme choice. The generator uses Windows LCMapStringEx plus context-specific corrections for Traditional Chinese. Deployment copies the generated static files and does not run the generator.

