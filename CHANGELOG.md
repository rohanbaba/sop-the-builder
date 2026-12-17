# Changelog

## 1.0.0 (2026-12-17)

First stable release, under the new name **SOP the Builder**.

### Added
- Recorded Data fields per step (number, text, pass / fail) with units, limits and automatic IN LIMITS / OUT OF LIMITS results, a Records view across all steps, and matching tables in the PDF and Excel output.
- Step status: Not started, In progress, Done, On hold, Skipped, Not applicable, shown in the left panel, the PDF and Excel. Done steps show a green tick.
- Previous step, Next step and "Mark done and go to next" at the end of every step.
- Assembly Team list with one click name pick in each step. Picking the operator stamps the start time; signing takes one confirmation and stamps the end time.
- Start New Build: clears all as-run records and keeps the procedure for the next unit.
- Dark mode, with separate logos for light and dark mode.
- Saved file names carry date and time. Save and open dialogs return to the last folder used.
- Example project in `examples/`.

### Changed
- New top bar: Open and Save, Excel Import and Export, Preview / PDF, and a sun / moon theme button.
- Importing a project repairs duplicate step ids left by older versions.

### Compatibility
- Project files saved with 0.10.0 and later open unchanged.

## 0.10.0 (2026-08)

Initial public release as SOP Builder.
