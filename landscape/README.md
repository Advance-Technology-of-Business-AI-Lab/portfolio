# Landscape — engineering visual atlas

Public route: `/portfolio/landscape/`. Canonical source: `personal-capability/`.
The `landscape/` mirror is synchronized for repository browsing. Other portfolio
modules and their URLs are outside this change.

## Content

Seven domains: backend/platform; cloud/distributed systems; training/inference
infrastructure; agent applications/runtime; post-training/evaluation;
data governance/engines; independent sports-health/wearable intelligence.

The first six domains relate to cloud-services and AI engineering work through
explanatory projects. Sports health has a separate company context. Project
designs, component mechanisms and measured results remain distinct. The atlas
does not assert that every illustrated mechanism is deployed internally.

There are 46 diagrams: two overview views, six in each of the first six domains,
and eight in sports health. Views include logical architecture, sequence,
state-transition, timeline, capability matrix, supervision mask, KV allocation
and synthetic time-series diagrams. Each offers main-path, failure/boundary and
validation readings, reset, previous/next view and enlargement. The KV workbench
is a labeled theoretical example, not a device-capacity benchmark.

## Material basis

- GSLB engineering notes: configuration propagation, local application,
  freshness, health decisions, scoped ingress control, migration and recovery.
- Model-service architecture atlas: component responsibilities, request
  sequences and conceptual persistence relationships. Tenant and ledger
  extensions are identified as design work, not native-component guarantees.
- Agent/inference engineering notes: runtime boundaries, tools, checkpoint
  recovery, context, prefill/decode and KV capacity.
- STTAlgorithms v1.2.117 capability image: deterministic physiological,
  training-load, environmental, running and signal-processing capabilities.
- Sports-health and data/training design notes: evidence-grounded insights,
  versioned data, grouped splits, reviewed labels and device receipts.
- Technical supplements use the component documentation linked in each domain.
  They are design explanations requiring implementation-specific validation.

Private Drive URLs, resume text, contact details, company source code and raw
production data are excluded. The synthetic curve and theoretical capacity
example are explicitly identified. No clinical validity, production topology,
universal hardware compatibility or unmeasured performance result is claimed.

## Languages and controls

Default: English and Google-inspired styling. Selector order: English,
Simplified Chinese, Traditional Chinese, Japanese. Academic styling remains
available; localStorage remembers the choice. `en.html` aliases English and
`resume.html` remains a project-index compatibility route.

The language selector preserves chapter/view hashes. Diagram headings, captions,
notes and controls are localized; technical identifiers keep their original
form. Arrow keys operate focused view/diagram controls or navigate chapters;
P presents, F toggles fullscreen and Escape exits. Printing expands every
diagram and explanation. All content is readable without JavaScript.

## Build and validation

Run `python build_site.py` in this directory. It imports `diagram_specs.py`.
Traditional Chinese conversion uses Windows LCMapStringEx. Deployment copies
prebuilt static pages and does not run Python. Runtime requires only `site.js`
and `style.css`; no remote chart library, font or translation API is required.

The local browser check covers all 46 diagrams in four languages and two themes,
all three reading states, reset/enlargement, theme persistence, responsive widths,
the capacity example, language navigation, no-JavaScript reading and print.


## Reader release r8

Project dossiers cover problem, boundary, personal documentation/design work,
inspectable deliverables, validation status and concrete exception handling.
They do not add unsupported production ownership or measured gains. References
are centralized per project.

Diagram prose uses a strict local Chinese/Japanese vocabulary; stable technical
identifiers remain unchanged. Traditional Chinese is derived by the generator.
Simple diagrams have narrow-screen layouts; complex diagrams retain scrolling
and a fit/zoom dialog. Static print and no-JavaScript reading remain supported.

Deep links use #domain/view/diagram/reading (reading 1–3). Language changes retain
this state and carry the release query. A footer shows release/time and checks
version.json without cache; loading a new release preserves language and hash.
Update errors remain retryable and never report a false up-to-date result.

The build requires diagram_specs.py, atlas_i18n.py, diagram_layout.py and
project_dossiers.py. The deployment copies the generated version.json along with
the existing static assets. No private Drive URLs or internal code are included.
