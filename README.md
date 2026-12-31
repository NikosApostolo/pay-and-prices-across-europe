# Pay & Prices Across Europe

**[Open the live dashboard](https://nikosapostolo.github.io/pay-and-prices-across-europe/)**

Did pay rise enough to cover higher prices? Start with Greece, then compare up to four countries and the EU-27. The first answer tells you how much more or less a salary could buy after prices changed.

[Run the dashboard](#run-locally) · [How to read the chart](#how-to-read-the-chart)

The dashboard uses a saved copy of six Eurostat datasets.

![Salary and consumer price trends for Greece](docs/dashboard.jpg)

## How to read the chart

Both lines start at 100. If take-home pay increases by 10% and prices rise by 25%, the same pay now covers **88 baskets for every 100** the worker could afford before. Divide 110 by 125 to get 0.88.

The earnings series describes a single worker without children earning the average wage. Your own pay and shopping basket can differ. The EU-27 line uses Eurostat’s published aggregate.

| Question | View |
| --- | --- |
| Where does a salary buy more? | Compare pay in euros or purchasing power standards (PPS), which adjust for national price levels. |
| How do households spend their money? | Inspect each category’s share of total household spending. |
| What does a typical person live on? | Compare median disposable household income adjusted for household size. |
| How fast are prices changing? | Compare annual price indices or monthly inflation against the same month a year earlier. |

[Definitions, source queries and worked examples](docs/methodology.md)

## Run locally

Install Node.js 22 or later. The project uses built-in Node and browser APIs, so it needs no package installation.

```bash
git clone https://github.com/NikosApostolo/pay-and-prices-across-europe.git
cd pay-and-prices-across-europe
npm start
```

Open [the local dashboard](http://127.0.0.1:8000). The server listens on this computer only by default. The repository includes a validated Eurostat snapshot, so the local app can start immediately.

| Command | What it does |
| --- | --- |
| `npm start` | Serves the dashboard and the local snapshot. Use `PORT=8080 npm start` to choose a different port. |
| `npm run refresh` | Fetches the full filtered history and atomically replaces the local snapshot after validation. |
| `npm test` | Tests the comparison rules, flags, missing values, revisions and failed refreshes. |
| `npm run audit` | Recalculate spending shares and real pay and income changes offline. This skips external source matching. |
| `node scripts/audit-data.mjs` | Checks every published observation and flag against Eurostat’s TSV export and recalculates spending, pay and income measures. Pass a snapshot URL to check the live site. |
| `node scripts/crosscheck.mjs` | Compares selected cells against Eurostat’s tab-separated Data Browser export format. Refresh first if Eurostat has released revisions since the local snapshot. |
| `npm run build` | Generates a deployable Worker and copies the hosting manifest into `dist`. |

## Daily refresh

**Viewing the project.** The screenshot and local launch steps work independently of GitHub Pages. A successful data refresh alone does not mean a live site was published.

**GitHub Pages workflow.** GitHub Actions runs **Refresh and publish dashboard** daily at 11:37 UTC, on pushes to `main`, and on manual runs started under **Actions**. It fetches the full filtered history from Eurostat, validates it, cross-checks the published values and flags against Eurostat’s TSV export, saves the snapshot and, when Pages is enabled, publishes the static files to GitHub Pages. If Pages is disabled, the workflow records a notice and skips publishing. A failed data check stops the update. The public site serves files and has no manual refresh route. Manual runs use the repository’s access controls.

To deploy a fork, choose **Settings → Pages → Build and deployment → Source → GitHub Actions** and run the workflow from the fork’s default branch. If you use another default branch, update the branch references in `.github/workflows/refresh.yml`. The workflow needs permission to commit the snapshot and deploy Pages.

**Private Sites copy.** The dashboard’s private Sites copy keeps its own daily schedule and persistent snapshot. Its refresh tools and service route use the private site’s authorization. To recreate that deployment, enable the `BUCKET` R2 binding and `mcp` capability from the hosting manifest. The daily task calls `refresh_eurostat_snapshot`, then `get_eurostat_snapshot_status` to verify the new timestamp. Keep service credentials in request headers and outside the repository.

The footer shows the last successful refresh and the latest available data period by topic. Each comparison shows the period used for its selected countries.

## Project map

| Path | Contents |
| --- | --- |
| `public/` | Dashboard, verified queries, comparison calculations and initial data snapshot. |
| `src/` | Statistics API decoder, validation, hosted snapshot refresh and delivery. |
| `scripts/` | Local server, build, refresh and official export cross-check. |
| `tests/` | Reproducible comparison and refresh checks. |
| `docs/` | Methodology, source metadata and the recorded cell-by-cell verification. |

[Read the methodology](docs/methodology.md) · [View Eurostat cross-check results](docs/crosscheck.tsv)
