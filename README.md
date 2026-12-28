# Kyle Lim — Studio Portfolio (V3)

A standalone, dependency-free, responsive portfolio website and four interactive project showcases (including two reproducible coursework-inspired rebuilds).

## Run
Open `index.html` in your browser. For best results and compatibility with all browsers, run `python -m http.server 8000` from this directory and visit http://localhost:8000.

## Included
- `projects/cloud/` — FORMA / nine-product commerce experience with nine original SVG illustrations, cart, filtering and AWS cloud-architecture case study. New demo; does not represent a new live AWS deployment.
- `projects/schools/` — ATLAS / interactive school analytics dashboard with CSV download, Python validation, SQLite schema and queries, and a clearly labeled synthetic dataset reproducing reported counts. Original source data was not available.

- `index.html`, `styles.css`, `script.js` — interactive portfolio (animated orbital canvas, case studies, live controls, keyboard command palette, responsive menu and accessibility support).
- `projects/signal/` — Signal / transaction intelligence. Offline interactive analyzer with deterministic synthetic dataset, CSV import, category detection, rolling trend, anomaly scoring, and forecast. No bank integration or data uploads to any server.
- `projects/vision/` — PixelLab / computer vision playground. Real canvas-based grayscale, Sobel edges, box blur and threshold transformations; upload your own image or use generated test scene; adjustable strength and side-by-side inspection.

## IMPORTANT: accurate representation
All new browser demos are portfolio prototypes created with AI assistance. Do not claim they are independently written from scratch. Review, test, customize, expand and be able to explain the code before presenting them as your own work. Existing course projects are described based on previously supplied CV details, not independently verified from the original repositories. The school dashboard uses synthetic data; the cloud storefront uses replacement illustrations. No accuracy claims, invented results, fake client names, fake traffic metrics, or fictitious deployment claims are used.

## Personalize before publishing
- Replace placeholder LinkedIn and email values in `index.html` and `script.js`.
- Add real links for existing AWS marketplace and SQL repositories if available.
- Replace project summaries with your exact contributions, screenshots, evaluation results, and measured outcomes.
- Test every link and the website on mobile before publishing.

## Deploy
Push these files to a GitHub repository, then enable **Settings > Pages > Deploy from a branch** and choose main / root. The static site works without paid hosting, back-end services, or build steps.

## Credits
Generated with AI assistance as a working starting point for the user's own customization and continued development.


## V7 curated interactions and provenance

- Homepage: native-Canvas interactive 3D-style particle sculpture (no external WebGL dependencies); drag to rotate.
- Project exhibition: keyboard-operable spiral carousel with conventional direct project links.
- TomatoGuard: explorable CNN pipeline illustration, not actual recovered network weights. Live classification still requires `tomatoguard_selected.keras` and `class_names.json`.
- FORMA: accessible before/after slider; the BEFORE is a cropped original 2026 coursework screenshot and AFTER is a **design preview**, not a captured browser screenshot. Its original AWS gallery shows genuine original coursework screenshots. The redesigned site is a local static frontend, not a newly deployed EC2 instance.
- ATLAS: original MySQL Workbench and Colab validation screenshot evidence are displayed separately from the **synthetic** dashboard data.
- Motion is intentionally limited to the homepage, project gallery, and engineering explanation. No third-party animation SDKs are required. Motion respects the OS reduced-motion setting.
- Browser automation may be blocked in restricted environments; please visually check the site in Chrome/Edge before publishing.
