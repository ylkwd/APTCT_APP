# APTct Offline Edition

A browser-only version of APTct. The calculation engine runs locally in JavaScript, with all scripts, styles, fonts, and reference guides included in this repository. No Tomcat, Java, Python, Docker, or internet connection is required.

## Getting started

1. Download this repository as a ZIP file and extract it. Keep the extracted files and folders together.
2. Double-click `index.html`, then click **Continue**. You can also open `calc.html` directly.
3. Use the IPA / extIPA keyboards to enter transcriptions and calculate their distance. Alignment details, comparison history, and CSV / PDF exports run in your local browser.

## Importing CSV / TXT files

- Use UTF-8 encoding. The maximum file size is 10 MB.
- By default, the first non-empty row is treated as column names and skipped. For files without a header, uncheck **First non-empty row contains column names**.
- The first two columns contain the transcriptions to compare. A single column is compared with itself. Additional columns are ignored.
- If your file has metadata columns before the transcriptions, create a two-column CSV containing the transcription fields before importing it.
- UTF-8 BOMs, CRLF line endings, quoted fields, and escaped double quotes are supported. Blank rows are skipped.
- Each transcription is limited to 300 characters. Invalid rows are reported with their line numbers and error messages; valid rows are still imported.
- Consecutive identical comparisons are recorded once, matching the original application. This also affects the number of rows in the comparison history and export.

Example:

```csv
Transcription 1,Transcription 2
pɑ,pɑ
pɑ,bɑ
```

## Saving results and privacy

- Your transcriptions and imported files are not uploaded. Export your results before closing the page.
- When browser storage is available, results from the current session are restored after a refresh. If storage is disabled, results are kept only until the page is refreshed or closed.
- Feedback email requires an internet connection. This offline edition does not send messages.
- If clipboard access is unavailable, the **Copy / Paste** buttons open a dialog for manual copying or pasting.

## Validation

The JavaScript engine was checked against the original Java implementation using 2,502 cases, with no differences in supported results or acceptance of unsupported inputs. Browser tests used local `file://` pages with networking disabled and verified the keyboards, alignment details, CSV import, CSV / PDF export, local fonts, reference-guide dialogs, and storage / clipboard fallbacks.

## Attribution and use

The original personal, academic, and non-commercial use statement and paper citation information are retained on the introductory page. This edition is based on [APTCT_Docker](https://github.com/ylkwd/APTCT_Docker).

See [third-party-notices.txt](third-party-notices.txt) and [dependencies.json](dependencies.json) for bundled dependency versions, sources, and license information. The original application and its bundled dependencies retain their respective terms.
