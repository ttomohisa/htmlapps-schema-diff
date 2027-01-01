# Schema Diff

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-schema-diff/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-schema-diff/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-schema-diff/)

Version: v1.2.0 · [日本語](README.ja.md)

Compare the columns, types, and nested fields in two data files. Use the original file as **Before** and its replacement as **After**. The app compares their structure, not the values in individual rows. Files stay on your device.

## 🚀 GitHub Pages

### [Open Schema Diff on GitHub Pages](https://ttomohisa.github.io/htmlapps-schema-diff/)

[![Example Parquet comparison: customer_id widened from INT32 to INT64, amount was removed and country was added](assets/screenshot-en.png)](https://ttomohisa.github.io/htmlapps-schema-diff/)

[Download for offline use](https://github.com/ttomohisa/htmlapps-schema-diff/releases) · [Short walkthrough](assets/schema-diff-en.mp4) · [Mobile view](assets/screenshot-mobile-en.png)

## Features

- **Compare Before and After schemas** — Inspect added, removed, renamed, type, nullability, Decimal, structure, and Field-ID changes.
- **Parquet, CSV, TSV, JSONL, and NDJSON** — Compare files within one format or across formats through conservative normalized types.
- **Declared vs inferred schemas stay distinct** — Parquet uses its declared metadata schema; text formats are explicitly shown as inferred from observed data.
- **Nested Parquet and JSON paths** — Work with readable paths such as `customer.email`, `tags[]`, `items[].sku`, and map key/value paths.
- **Field-ID rename recognition** — A unique Field ID on both Parquet sides can match a renamed field without fuzzy-name guessing.
- **Compatibility guidance** — Changes are labeled Potentially breaking, Review, Likely compatible, or Info with an explanation rather than a universal safe/broken claim.
- **First 10 rows preview** — Open either file’s preview when you need it. Parquet comparison uses metadata only; text files are sampled during schema inference.
- **Inference controls** — Use 20,000, 100,000, or all rows/objects; CSV / TSV also support header auto-detection or manual override.
- **Reusable comparison baseline** — Save the schema of either input without retaining its data rows or original filename, then load it for a future comparison.
- **Column order review** — For headered CSV / TSV, inspect common columns whose relative order changed separately from name/type compatibility.
- **Search, filter, and export** — Click a nonzero result count to filter matching fields, search field paths, copy Markdown, or save Markdown / JSON reports.
- **Why review? / suggested renames** — Read review guidance and optionally confirm or undo similarly named column pairs. Suggestions are never automatic renames.
- **Desktop and mobile UI** — Responsive layouts, contained preview scrolling, touch-friendly actions, Japanese / English UI, and no intended page-level horizontal scrolling.
- **Fully local single-HTML operation** — No account or installation is required, runtime network connections are blocked by CSP, and the app can be opened directly as a local HTML file.

## Quick start

### Use the GitHub Pages build

Open the [GitHub Pages app](https://ttomohisa.github.io/htmlapps-schema-diff/). Only the app itself is downloaded. The files you select are not uploaded.

### Use the downloaded single HTML

1. Download `schema-diff-vX.Y.Z.html` from the [GitHub Releases](https://github.com/ttomohisa/htmlapps-schema-diff/releases) page, or save the repository's tracked `schema-diff.html`.
2. Open the saved HTML in a current browser.
3. Choose the original file for **Before** and its replacement for **After**.
4. Select **Compare schemas**.

`schema-diff.html` is the tracked standalone file. The `dist/index.html` and `dist/index.self-extract.html` files are created **by the build** and are not present in a fresh source checkout. The gzip self-extracting variant requires browser support for `DecompressionStream`. No local web server is needed.

GitHub Pages and the tracked HTML include [unreleased changes](CHANGELOG.md#unreleased) to **About this app**. Both still display v1.2.0. The v1.2.0 downloads on GitHub Releases predate these changes.

### Build it yourself (advanced)

1. Download or clone this repository on Windows 10/11.
2. Install PowerShell 7 if it is not already available.
3. Run `build-standalone.bat`.
4. Use the generated files in `dist/`.

Schema Diff currently has no package entries in `dependencies.json`; the Parquet metadata/preview code used by the app is an adapted, pinned subset documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Usage

1. Add the original file to **Before** and the new file to **After**. File picker and drag & drop are supported. The introductory hint disappears once either file is selected.
2. For CSV / TSV / JSONL / NDJSON, adjust the inference row limit if needed. CSV / TSV also provide header controls.
3. Use **Preview first 10 rows** to check the input, or **Replace file** to choose a different one. Closing the file picker without selecting a file leaves the existing input unchanged.
4. Select **Compare schemas**. On phones, look for the button at the bottom once both files are ready.
5. Review summary counts and impact guidance; select a nonzero number to filter the fields. If names are suggested as renames, confirm only the pairs you know refer to the same field, and undo if necessary.
6. Below the summary, use the column name or path search and the display filter to narrow the list.
7. Use **Copy result**, **Save Markdown**, or **Save JSON** when you need to keep or process the full comparison. When saving, check or edit the suggested filename and choose **Save**. The appropriate `.md` or `.json` extension is added automatically.

Only the interface language is remembered when local storage is available. Reloading clears the selected files, inference settings, comparison and any confirmed rename pairs. Save a report first if you need a record. Markdown and JSON comparison reports are exports, not projects you can restore. A separately saved baseline can be loaded as an input; it does not restore a whole comparison.

Open **How to use & notes** for format limits and privacy notes. Expand **About this app** at the bottom to check the source, read the licenses or copy version info.

### Save a baseline for another comparison

After reading a file, choose **Save baseline** on its file card. Save the proposed `.schema.json` file instead of keeping the original dataset. When the next delivery arrives, select or drop the baseline into Before (or After) with the same file picker, choose the new data file for the other side and compare normally. Baselines can be swapped, replaced or compared to another baseline.

A baseline contains schema names and paths, types, available constraints/Field IDs, observed inference information and the conditions used to infer the schema. It does not contain row values, preview rows or the original file name. **Field names and schema information can still be confidential.** Automatic CSV / TSV header detection can mistake the first data record for column names. Check the detected header, and select No header if appropriate, before sharing or saving a baseline. Treat the saved file accordingly. Parquet retains its declared schema; inferred text schemas stay inferred. A loaded baseline has no row preview, and changing inference settings does not recompute it because the original data is absent. Baseline files are limited to 8 MiB, 10,000 fields and 8,192 UTF-16 units per field name or path. Invalid or unsupported baselines produce an error; an invalid replacement does not erase the previous input.

### Review column order

For CSV / TSV with headers on both sides, expand **Column order changed** or **Positions shifted after columns were added or removed** (or **Shared columns changed position**) after comparing, if shown. If both files have columns named `net_yen` and `tax_yen` with the same types but their positions are reversed, a name-based consumer may be unaffected while an importer using column numbers could read the wrong values. A column added or removed can shift positions without actually reversing the relative order of existing columns. These are distinguished from a relative reordering; do not treat an inserted first column as a swap of every remaining field.

This is a separate review signal; it does not change the added/removed/modified counts, compatibility judgments or manual rename rules. It does not apply to headerless input, duplicate or blank headers, or data rows that extend beyond the named header, JSON object key ordering or Parquet-to-text comparisons. The display shows up to the first 100 affected columns; Copy, Markdown and JSON include the full order detail independently of the filter. Check the order detail as well as the normal schema comparison before changing a positional importer. [Example baseline and column-order review](assets/screenshot-baseline-order-en.png).

### Display filters

The result view can show:

- All fields
- Changed fields only
- Modified fields (excluding additions and removals)
- Added fields
- Removed fields
- Renamed fields (automatic or manually confirmed)
- Type changes
- Potentially breaking changes
- Review items
- Likely compatible changes
- Informational items

The Renamed filter includes fields matched automatically by a unique Parquet Field ID and name pairs explicitly confirmed by the user. Similar names alone only generate suggestions; they are never automatic matches. Confirmed pairs are recorded as manual and can be undone. Search can match both the old and new paths.

Search and filters affect only the screen. Copy, Markdown export, and JSON export always use the complete comparison result.

Duplicate or blank CSV / TSV headers receive deterministic unique names. Explicit column names are reserved first, so `value,value,value_2` becomes `value,value_3,value_2` and every preview cell is retained. Use the manual header setting when automatic detection does not identify a header.

### Before / After swap

Swap becomes available after any schema or preview read finishes, including when you close a loading preview. Reopening that preview reuses its pending read.

If a comparison is already displayed, swapping Before and After immediately recomputes the comparison in the reverse direction.

## Schema behavior by format

### Parquet

Parquet uses the schema declared in file metadata. The app compares nested `STRUCT`, `LIST`, and `MAP` paths, Physical / Logical Types, `REQUIRED` / `OPTIONAL` / `REPEATED`, Decimal precision / scale, and Field IDs.

Field matching is conservative:

1. A Field ID is used first only when it is unique on both sides.
2. Otherwise the normalized field path is used.
3. Similar names alone are not treated as a rename.
4. Duplicate Field IDs are excluded from rename inference.

Initial schema extraction remains metadata-only. Opening the optional first-10-row preview reads the required row-group/page data on demand.

### CSV / TSV

CSV / TSV schemas are inferred from observed data. Supported inferred types are `NULL`, `BOOLEAN`, `INT32`, `INT64`, `FLOAT64`, `DATE`, `TIMESTAMP`, and `STRING`.

Numeric inference widens through `INT32 → INT64 → FLOAT64`. Not observing a NULL does **not** create a Required constraint. The built-in incremental parser handles common RFC 4180 cases including quoted fields, quoted newlines, escaped quotes, CRLF / LF, and UTF-8 BOM.

### JSONL / NDJSON

JSONL / NDJSON is read incrementally as one JSON object per non-empty line. Nested objects and arrays are expanded into readable field paths while explicit `null` and missing fields remain separate observations.

JSON values keep their intrinsic JSON type. For example, the string `"123"` remains `STRING` rather than being converted to an integer.

### Cross-format comparison

Schema Diff preserves each format's original type details and compares a conservative normalized type where appropriate. Equivalent representations such as Parquet STRING semantics and inferred `STRING` can match without creating a format-only type change.

Parquet logical INTEGER types preserve their declared width (8 / 16 / 32 / 64 bits) and signedness. Signed INT32 / INT64 can match the corresponding inferred types; unsigned or narrower types remain distinct.

Normalization intentionally does not erase semantics that are not known to be equivalent. For example, Decimal is not treated as inferred `FLOAT64`, JSON objects are not silently treated as Parquet `MAP`, and date-looking JSON strings remain `STRING`.

Whenever an inferred schema is involved in a changed row, the compatibility impact is normally **Review** because the observed sample is not an explicit data contract.

## First 10 rows preview

Each loaded file has its own lazy preview.

- CSV / TSV reuse the incremental delimited-text reader.
- JSONL / NDJSON reuse the incremental JSON-lines reader.
- Parquet keeps schema extraction metadata-only and reads row-group/page data only when its preview is opened.
- Preview data is cached while the same file remains selected and cleared when the file is replaced.
- Wide preview tables scroll inside the preview panel instead of widening the page.

The compact Parquet preview path handles Uncompressed, Snappy, Gzip, LZ4, and LZ4_RAW directly. Brotli / Zstandard are attempted only when the browser provides a compatible native decompressor; unsupported preview codecs do not prevent schema comparison. LZO row preview is not supported.

## Compatibility guidance

For declared Parquet schemas, Schema Diff shows general guidance rather than claiming universal compatibility:

- **Potentially breaking** — examples include field removal, Required additions, Optional → Required, structural changes, known numeric narrowing, and Decimal precision reduction.
- **Review** — examples include Field-ID rename, Field-ID changes, Decimal scale changes, timestamp-semantic changes, and type changes without a known widening/narrowing rule.
- **Likely compatible** — examples include Optional additions, Required → Optional, and known widening such as INT32 → INT64.
- **Info** — low-impact informational changes.

Actual compatibility still depends on the downstream reader, writer, table format, and application contract.

## Publish with GitHub Pages

GitHub Actions builds, verifies and publishes `dist/` to [GitHub Pages](https://ttomohisa.github.io/htmlapps-schema-diff/) after a merge to `main`. On a version-increasing merge, the release workflow publishes the matching tag and the two verified files, `schema-diff-vX.Y.Z.html` and `schema-diff-vX.Y.Z.self-extract.html`. Pull requests and manual validation runs do not publish. If publication was interrupted, rerun the original main workflow rather than moving the tag.

## Development and build layout

```text
.
├─ src/index.template.html       # Application source/template
├─ app.config.json               # App metadata and build settings
├─ dependencies.json             # Embedded package configuration (currently empty)
├─ dependencies.lock.json        # Dependency lock file
├─ scripts/                      # Verification, fixture, and build helpers
├─ test-data/                    # Regression fixtures
├─ assets/                       # Favicon and screenshots
├─ build-standalone.bat          # Windows build entry point
├─ build-standalone.ps1          # Standalone HTML builder
└─ dist/
   ├─ index.html                 # Readable single-HTML artifact
   └─ index.self-extract.html    # Gzip self-extracting single-HTML artifact
```

Generate regression fixtures with:

```powershell
python .\scripts\generate-test-parquet.py
python .\scripts\generate-test-delimited.py
python .\scripts\generate-test-jsonl.py
```

Build the release artifacts with:

```powershell
.\build-standalone.bat
```

Use Node.js 22 or newer for the runtime tests. To refresh the tracked download, commit the source changes first. Build from that clean checkout, run `Copy-Item dist/index.html schema-diff.html`, then run `./scripts/check-repository.ps1` and commit the HTML separately. The check verifies the source links and requires a revision in the tracked file. It compares the two readable files apart from their build times and source revisions, then checks that the self-extracting file restores the exact readable build.

For a browser check of the downloaded files, follow [Offline verification](VERIFY_OFFLINE.md).

## Privacy and runtime network protection

Schema Diff is designed for **fully local processing**.

- Selected files are read with browser file APIs and are not uploaded by the app.
- Reports include source filenames and field paths but not preview rows. A screen filter does not redact a report you share.
- The release HTML uses a Content Security Policy with `connect-src 'none'`.
- Runtime CDN imports, analytics, telemetry, external fonts, and remote data APIs are not required.
- Parquet schema comparison normally reads metadata near the end of the file instead of reading the entire file.
- Parquet row data is read only when you open its first-10-row preview. Comparing text files reads sample records to infer their schema.
- CSV / TSV / JSONL / NDJSON are read incrementally according to the configured sample and preview request.

The GitHub Pages version still needs the initial HTML request to load the app. For use with the network completely disconnected, open the downloaded release HTML or the tracked `schema-diff.html` locally. If you built from source, `dist/index.html` is also available.

Literal names containing path notation use quoted field paths to stay distinct from nested fields (for example, `["a.b"]` versus `a.b`). A Parquet preview continues into the next row group if the first one has fewer than ten rows.

## Limitations

- Compatibility labels are guidance and cannot guarantee behavior in a particular downstream system.
- CSV / TSV / JSONL / NDJSON schemas are inferred from observed data rather than explicit constraints.
- Values that exist only outside the selected inference sample are not reflected in the inferred schema.
- Similar field names only generate candidates, not automatic renames. Explicit user confirmation is required to pair names manually; automatic Parquet matching still requires a unique Field ID.
- Duplicate Field IDs are not used for automatic rename matching.
- Column order is reviewed separately only for unambiguous headered CSV / TSV on both sides; it does not change schema compatibility classification.
- CSV / TSV / JSONL / NDJSON primarily target UTF-8 input.
- Some Parquet compression codecs may be unsupported by the optional row preview even though schema comparison still works.
- Damaged, encrypted, or otherwise unsupported files may not be readable.
- Large inference samples and wide previews can use substantial device memory depending on the file and browser.
- A Parquet preview can read complete compressed column chunks even when displaying only ten rows; large row groups or many columns may increase memory consumption.

## Third-party code

| Project | Version / pin | License | Purpose |
| --- | --- | --- | --- |
| hyparquet | 1.30.0 / `f01340277ec2d4ad2e96a7629c30d04fb54a9e15` | MIT | Adapted Parquet metadata/schema parsing and compact on-demand preview path |

No hyparquet package or CDN resource is loaded at runtime. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the included notice and license text.

## Contributing

Report bugs or propose features in [GitHub Issues](https://github.com/ttomohisa/htmlapps-schema-diff/issues). See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).

## Version and licensing

**About this app** shows the version, UTC build time and source address offline. **Full license text** contains the app’s MIT license. **Libraries and licenses** explains the parsers and includes the original hyparquet license and attribution.

**Copy version info** copies the app name, version, build time and source commit when available. If the browser blocks copying, copy the selected text manually. The text excludes your files and filenames.

The tracked HTML identifies the source commit used to generate it. Pages and new releases identify the commit built by GitHub Actions, so the timestamps and revisions can differ. A local build with uncommitted build inputs or without Git metadata links to the repository and omits the revision.
