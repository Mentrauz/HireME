# Funding import

Curate a JSON array from published reporting or company announcements. Check each claim and company domain against the linked source before importing; this tool validates structure, not truth or source accessibility. Use only facts explicitly reported in USD, and omit undisclosed fields. Do not convert other currencies. Each row needs `domain`, `roundType` (grant, pre_seed, seed, series_a, series_b_plus, unknown), `announcedOn` (YYYY-MM-DD), `sourceType` (publisher or company name), `sourceUrl` (HTTP(S)), and `investors` (an array, empty if unreported). `amountUsd` and `leadInvestor` are optional. Amounts are numeric USD values (for example, `$54 million` is `54000000`).

`seed/funding-rounds.json` is the curated starter dataset: five company announced rounds for seeded companies. Each `sourceUrl` is the supporting citation. Review the announcement and source domain before using or extending the file. To validate it offline:

The nightly refresh imports this file after seeding companies; an import failure fails the workflow while the report still runs.

```sh
npm run import:funding -- seed/funding-rounds.json --validate-only
```

Run `npm run import:funding -- path/to/rounds.json --validate-only` for offline validation with no database connection. After review, `npm run import:funding -- path/to/rounds.json` writes to the database configured by `MONGODB_URI` (or the local default). All domains must already exist in the companies collection; missing domains stop the import before writes. The unique key is company and source URL: importing the same file again updates those rows, and changing or removing optional facts updates the stored row. Different URLs for the same round need manual review; they are not automatically deduplicated. The latest dated round appears on its company page with its source.
