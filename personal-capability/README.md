# Personal capability homepage

Public entry: https://advance-technology-of-business-ai-lab.github.io/portfolio/landscape/

This directory contains the editable, buildless personal introduction page. The layout follows the owner-supplied December 21, 2026 screenshot and HTML materials, using native Arial/Helvetica typography, a warm paper background, fine rules and code-native technical illustrations.

## Edit

- index.html contains the introduction, four work cards, capability sections and project case studies.
- resume.html contains the project-based résumé and print / save-PDF action.
- style.css controls typography, spacing, responsive layout and print styles.
- site.js progressively enhances project dialogs, research links and old profile URL migration.
- assets contains the two supplied project diagrams used in case studies.

All primary content is included in HTML and readable with JavaScript disabled. There is no runtime backend, remote font dependency, account flow, management UI, capability scoring or chart dashboard.

The original 172 research topics are presented under four capability groups, retaining their thirteen technical domains. The project cases distinguish recorded validation from broader research coverage. The résumé is based on supplied project material and adds no employment history or education credentials.

## Publish

Commit changes to main in the portfolio repository. The repository-level .github/workflows/deploy.yml validates JavaScript syntax, assembles the public static site and deploys GitHub Pages.

The workflow publishes these files at /portfolio/landscape/, preserves the Foogle, Vantage and Pocket demo routes, and retains existing static image export URLs for README compatibility. The previous React atlas source under ai-infra-landscape is retained in the repository, with its public dashboard replaced by this homepage.

Old #/profile/... links are mapped to the corresponding capability section.

The existing portfolio root entry links to this personal homepage. The two image assets were included in the owner's supplied ZIP and inspected before publication.
