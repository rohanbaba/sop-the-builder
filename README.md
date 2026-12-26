# SOP the Builder

[![tests](https://github.com/rohanbaba/sop-the-builder/actions/workflows/tests.yml/badge.svg)](https://github.com/rohanbaba/sop-the-builder/actions/workflows/tests.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

*Can we document it? Yes, we can.*

A single-file, browser-based tool for writing professional assembly procedures (SOPs) and running them at the bench. It is made for hardware teams that need step by step work instructions with images, torque and bonding specs, PPE, QC checkpoints, recorded data with limits, digital sign-offs, a live bill of materials, and a formal PDF at the end.

Everything is one HTML file. No install, no server, no account. Your data never leaves your computer.

![Step editor](docs/editor.png)

## Try it in one minute

1. Download [`sop_builder.html`](sop_builder.html) and [`examples/gearbox_cover_example.json`](examples/gearbox_cover_example.json).
2. Double-click `sop_builder.html` to open it in Chrome or Edge.
3. Click **Open** in the top bar and pick the example file.
4. Click through the steps on the left, then press **Preview / PDF**.

The project `.json` never opens by itself. Always open `sop_builder.html` first, then use **Open**.

## How it works

### 1. Set up the document

The **Document** page holds the title, document number, revision, scope, general notes, revision history and approvals. Two things here save time later:

- **Assembly Team**: list everyone who performs or verifies steps.
- **Branding**: upload your logo (one for light mode and print, one for dark mode), company name, footer text and confidentiality statement. These live in your project file. The tool itself contains no company data.

### 2. Write the steps

Add sections and steps in the left panel. Numbering (1.1, 1.2, 2.1, ...) is automatic. Each step has:

- Instructions, one action per line. Enter adds a line, drag the handle or use Alt+Up/Down to reorder.
- Warnings, cautions, notes and ESD flags, color coded.
- A CAD reference image and an as-built photo side by side, plus any number of extra images. Paste with Ctrl+V, drag and drop, or upload.
- Parts and fasteners, tools and consumables, torque / adhesive / process specs, PPE.
- Estimated duration and parallel activity notes.

Drag steps up and down in the left panel, even across sections. Right click a step or section to duplicate or delete it. Ctrl+Z and Ctrl+Y undo and redo everything.

### 3. Run the build and record it

Every step carries a status: Not started, In progress, Done, On hold, Skipped or Not applicable. Done steps get a green tick in the left panel. A hold shows its reason on the step and in the PDF.

**Recorded Data** fields capture what the operator must write down: a torque, a measurement, a serial number, a pass / fail check. Give a field a unit and limits once, and the tool marks each value IN LIMITS or OUT OF LIMITS as it is typed. A step with a bad value gets a red mark in the left panel.

![Sign-off with one click name pick](docs/signoff.png)

Signing is built to be quick and still traceable:

1. Click the operator name. This fills "Performed By" and stamps the start time.
2. Do the work and fill in the recorded data.
3. Click **Sign as Operator** and confirm once. This stamps the name, date and time, the end time, and marks the step Done.
4. The verifier clicks their name, signs and confirms. The tool points out when operator and verifier are the same person.

The bar at the end of every step has **Previous step**, **Next step** and **Mark done and go to next**.

The **Records** view lists every recorded value from every step in one place, with counts of what is recorded, still open, and out of limits.

![Records view](docs/records.png)

### 4. Bill of materials, built for you

The **BOM** view collects every part, fastener, consumable and tool from all steps and keeps itself up to date. Edit a name, part number or purchase link there once and it changes in every step that uses the item. Mark an assembly built in an earlier step as an **Input** so it shows on the step but is not counted twice.

![Bill of materials](docs/bom.png)

### 5. Get the document out

- **Preview / PDF**: a formal document with cover page, approvals, revision history, scope, table of contents, numbered steps with figures, recorded data, QC results and signatures, a sign-off summary, a recorded data summary and a consolidated BOM. Pages carry your logo, document number, revision and "Page X of Y".
- **Excel Export**: a workbook with sheets for Document, Steps (images embedded), Parts, Tools, Specs, Records, BOM and Extra Images. **Excel Import** reads the same workbook back.
- **Save**: the project `.json` is the master file with everything in it, images included. File names carry the date and time, so several saves in a day never replace each other, and the save and open dialogs return to the folder you used last.

![PDF output](docs/pdf.png)

### 6. Build the next unit

**Start New Build** (Document page) clears every as-run record (signatures, times, recorded values, QC results, as-built photos) and keeps the procedure itself, so the same document can be run again for the next unit.

## Light and dark mode

The sun / moon button in the top bar switches the editor between light and dark. The printed document always stays light.

![Dark mode](docs/dark.png)

## Offline behavior

The tool is self-contained except for three optional libraries fetched from public CDNs at the moment you use them:

| Feature | Library | If offline |
|---|---|---|
| Excel export / import | ExcelJS | Not available until online once per session |
| Paginated PDF with headers and page numbers | Paged.js | Falls back to a simple continuous print layout |
| HEIC photo conversion | heic2any | Use JPEG photos instead |

Everything else (authoring, images, save / open, BOM, records, sign-offs) works with no network at all.

## Data and privacy

There is no backend. Projects are plain JSON files on your disk. Nothing is uploaded anywhere by the tool.

Because browsers cannot silently write to disk, remember to click **Save** regularly. The tool warns before the tab closes.

Digital signatures in this tool are typed name plus timestamp records. They are meant for build traceability inside a team. They are not cryptographic signatures.

## Browser support

Developed and tested on Chromium browsers (Chrome, Edge). The native save and open dialogs use the File System Access API where available and fall back to a normal download and file picker elsewhere.

## Contributing

The entire application is one hand-written HTML file with vanilla JavaScript and CSS, organized into commented sections (state, sidebar, step editor, records, BOM, save / load, Excel, print). Open `sop_builder.html`, edit, refresh. Issues and pull requests are welcome.

See [CHANGELOG.md](CHANGELOG.md) for the version history.

## License

MIT. See [LICENSE](LICENSE).

## Tests

The tests open the tool in a real browser, in Chrome's and Safari's engines, on every push. They check recorded limits, the parts list, sign-offs, saving and the printed procedure. To run them yourself, see the top of [`tests/app.test.mjs`](tests/app.test.mjs).

---

More tools like this: [rohanbaba.github.io](https://rohanbaba.github.io/)
