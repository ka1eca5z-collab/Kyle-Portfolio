# ATLAS — School Data Intelligence

A reproducible SQL/analytics portfolio case-study and browser dashboard. Everything in this folder is self-contained; no network access or paid APIs are needed.

## Data provenance
The owner's earlier project reportedly cleaned 6,772 subject rows into 6,766 (six duplicate school-subject pairs), with 161 schools, 288 subject labels and no unmatched school joins. **The original CSV files were unavailable to this session.** This project uses a clearly labeled deterministic **synthetic** dataset matching those counts. All school identities, station names, distributions, student totals and values in this recreated demo are fictitious. Do not report the demo distributions as real findings.

## Included
- `index.html`, `style.css`, `app.js`, `data/embedded.js`: interactive, offline dashboard with zone and level filters, record search, sorting, pagination, statistics, charts and clean CSV export.
- `data/schools.csv`: 161 fictional demo school records.
- `data/offerings_raw.csv`: 6,772 synthetic input records (including six duplicated pairs).
- `data/offerings_clean.csv`: 6,766 synthetic cleaned rows.
- `sql/schema.sql` and `sql/analysis.sql`: SQL schema and queries.
- `scripts/validate.py`: reproducible data-quality assertions.
- `scripts/build_database.py`: standard-library SQLite import producing a SQLite database.

## Run
Open `index.html` directly in a modern browser, or serve the parent website using `python -m http.server 8000`. Run `python scripts/validate.py` and `python scripts/build_database.py` from inside this directory to validate the demo and build the relational database.

## Suggested next steps
Replace the synthetic CSV files with the **original school datasets**, update the data cleaning pipeline to use the original columns, regenerate the database and dashboard inputs, and publish source-linked findings. Add actual screenshots of the SQL Workbench/Colab outputs and explain your individual contributions.
