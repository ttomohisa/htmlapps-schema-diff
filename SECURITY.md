# Security Policy

## Supported version

Security fixes target the latest version on the default branch.

## Reporting a vulnerability

Do not publish sensitive vulnerability details in a public issue. Use the repository owner's private security reporting channel when available.

Include:

- Affected commit or version.
- Reproduction steps.
- Expected and actual behavior.
- Security impact.
- A minimal test file when file parsing is involved.

## Trust model

Schema Diff is a static, single-HTML browser app. It has no backend, account, analytics, WebRTC pairing or runtime CDN dependency. Selecting a file does not upload it. The app reads files with browser file APIs, and its content security policy sets `connect-src 'none'`. Visiting the GitHub Pages URL requires an initial HTML download; opening a saved HTML file does not.

The only local-storage preference is the interface language. Selected files, inferred schemas, previews and manual rename confirmations are kept in page memory, not restored on reload. Reports are created only when requested. They do not include preview rows, but source filenames and column names can identify a dataset. Screen filters do not redact exports. Baselines are a distinct schema-only format; original filenames and row/preview contents are omitted, but field names, paths and schema/inference metadata may still identify confidential data. Imported baselines are untrusted JSON, versioned, validated and bounded before they enter the comparison state; they are not HTML or executable code. Automatic delimited header detection can mistake the first record for column names; check headers before saving or sharing. Baselines are limited to 8 MiB, 10,000 fields and 8,192 UTF-16 units per name/path.

A downloaded HTML file contains executable code. Obtain it from the repository or its GitHub Releases; compare its SHA-256 against the release asset digest when verifying a download.

## Input files

Parquet comparisons read metadata. Opening a preview can read entire compressed column chunks. Text schemas require reading sample records; selecting all records or opening a wide preview can increase memory use. If the browser cannot read a file or decode its row preview, try a known-good file or continue with the available schema. Use synthetic or redacted examples when reporting a problem.

## Dependency review

Before adding or upgrading a package:

- Confirm the package identity and exact version.
- Review the scheduled dependency Issue; never treat an available update as an automatic approval to upgrade.
- Review its license and required notices.
- Inspect the browser bundle and package scripts.
- Confirm every runtime support asset is embedded.
- Refresh the selected lock entry with the dependency scripts; never hand-edit a lock hash to bypass a mismatch.
- Rebuild with a clean cache.
- Test with the network disabled.
