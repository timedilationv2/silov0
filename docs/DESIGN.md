# SiloV interface design

## Audit and direction

The starting interface already used restrained colors and honest product copy. The audit did not find decorative gradients or fabricated product claims. Its weaknesses were navigation and hierarchy: documentation pages provided only top navigation and inline links; the workspace repeated bordered controls without functional grouping; document options expanded in the toolbar and displaced the editor; the library, editor, and assistance panel appeared as unrelated containers. At tablet widths, Markdown split view squeezed two text columns beside the document library.

## Professional cyberpunk direction

Let an evaluator see the product's value in one edit. The overview runs the same structural review as the Markdown editor. The scratchpad has no storage access. Selecting a finding selects the line. Fixing the issue changes the count. A clean structural review makes no claim about factual accuracy.

### Research and hypotheses

- [Young et al. on context and threat](https://pubmed.ncbi.nlm.nih.gov/22132869/) and [Wolfe and Horowitz on visual search](https://pubmed.ncbi.nlm.nih.gov/36711068/) suggest that context and goals matter when interpreting attention. Reserve alarming colors for problems and keep the reading surface quiet. Applying these findings to writing software is a design hypothesis.
- [Ryan and Deci on motivation](https://pubmed.ncbi.nlm.nih.gov/11392867/) describe autonomy and competence. Let writers choose a format directly, inspect findings and recover drafts. [Schultz on reward prediction](https://pubmed.ncbi.nlm.nih.gov/27069377/) gives no basis for promising that a color or interaction produces a dopamine response in SiloV.
- [Elliot and Maier on color psychology](https://pubmed.ncbi.nlm.nih.gov/23808916/) discuss the meaning of color in context. The two leaves of an open book form the V in SiloV. White and ink surfaces carry the text. Lavender and mint highlight navigation and metadata, with peach confined to the decorative glass. Check semantic text against the [WCAG contrast criterion](https://www.w3.org/TR/WCAG22/#contrast-minimum). Text labels carry status independently of hue.

### Evaluation before release

Run short sessions with technical writers and hiring reviewers. Ask for a description after five seconds, then ask them to fix both findings without coaching, start a Markdown draft and recover a previous save. Record success, wrong turns, time to first correction and whether a clean result is misunderstood as verification. Compare both themes after a longer editing session. Include keyboard and screen-reader users. No participant outcomes have been measured.

## Shared system

- `styles.css` owns typography, spacing tokens, semantic colors, radius, controls, focus, dialogs, tables, code, and documentation layout. Light and dark tokens retain the existing theme preference key. Lavender and violet identify links and selection. Primary buttons use near-white on dark surfaces and ink on light surfaces; error and warning colors retain their separate meanings.
- Literata and DM Sans Latin variable from Fontsource 5.3.1 ship locally under the SIL OFL in assets/fonts. Literata sets the headings and reading panes. DM Sans handles controls and navigation. Monospaced source uses the existing editor typography. Controls use restrained six-pixel corners; borders separate functional areas without decorative elevation.
- Focus outlines and native semantics remain. Optional navigation preferences never touch document storage. Static documentation topic links remain usable without JavaScript; the mobile menu progressively collapses when scripting is available.

## Documentation

Home, My documents, Guides, Examples and FAQ stay in the same order on every page. The current destination is underlined. Topic links are specific to the open guide. On small screens a native disclosure keeps all destinations available without putting the full navigation above every article.

The article column has a readable maximum width. Local page indexes identify section destinations; tables scroll inside labeled keyboard-accessible regions. Search and topic filtering share a compact control area. Existing explanatory and storage information receives note and warning treatments so readers can distinguish operating constraints from ordinary prose. Technical examples, route names, fragments, legacy redirects, and search behavior remain intact.

Home offers New document, Import a file and Open my documents. A working review sample and a three-step walkthrough show what the editor does. The FAQ explains file limits, local storage and recovery. The format picker explains each editor. The Markdown demo is marked as temporary. Project setup lives in a collapsed developer section. Motion settings live in the footer.

## Writing workspace

The application header is compact and independent of the documentation article shell. The library has a distinct selected-document state, title search hint, and separated library operations. An empty library explains the actual format choices and opens the existing creation dialog; it does not generate documents automatically.

The title, document format, and save status establish document context. History/search, Markdown views, document assistance, and download/options have separate groups. Formatting uses low-emphasis controls so the document receives visual priority. Editor and preview labels clarify pane purpose. A single authoring frame joins the editor to the assistance panel; the latter remains separately scrollable and can still be hidden.

Document options overlay the toolbar instead of changing the editor position. Outside pointer activation dismisses the menu; Escape closes it and returns focus to its summary. All original actions, IDs, dialogs, and keyboard shortcuts remain available.

Desktop Markdown split view retains parallel panes. Below 1001 pixels the panes stack to preserve useful line lengths beside the library. On phones My documents toggles the library, formatting scrolls horizontally, and the assistance panel moves below the editor. No view preference is rewritten to achieve the responsive layout.

## Preserved contracts

No routes, storage keys, document models, import/export formats, backend/API behavior, validation contracts, or runtime dependencies changed. Source-editor selection uses the shared accent token. The existing vendor build was run; bundled dependencies did not change. The repository remains a static HTML/CSS/JavaScript application with an optional Express backend.

## Historical verification before revision recovery and the visual redesign

Validated with synthetic browser profiles against a local HTTP server:

- 8 model tests and 26 backend tests passed.
- All 16 workspace browser tests passed: real editing in all four formats, templates, persistence, migration, native exports, import normalization, all-format backup/restore, quota and revision conflicts, validation, keyboard workflows, and untrusted inputs.
- Site suite passed for nine routes, 36 internal destinations, fragments and legacy aliases, theme persistence, keyboard entry, and 320/390/768/1440-pixel widths.
- Added site assertions for mobile topic navigation, menu position stability, outside dismissal, Escape focus return, and readable tablet Markdown split layout.
- Documentation example smoke tests and browser XSS regressions passed.
- Reviewed rendered screenshots of the documentation hub, overview, workspace light/dark themes, and Markdown/XML/DITA editors at representative desktop, tablet, and phone sizes. Tablet review led to the stacked split-view correction.

Chromium is the only tested browser. Screen readers, physical touch devices, other browser engines, and long-session human usability testing remain outside this validation. The live GitHub Pages deployment is separate from this implementation; no deployment has been performed.
