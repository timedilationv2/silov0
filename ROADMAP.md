# SiloV roadmap

## Audit of main at f89be19

The static site ships local editor bundles. The sample catalog loads metadata from JSON. The optional Express service and digest CLI work on that metadata only. Samples and templates are examples. No live AI, publishing or sync service was found.

The workspace already imports files, edits Markdown with sanitized preview, handles visual HTML, XML and DITA, filters by collection and title, autosaves locally, reopens and exports. The revision number detects concurrent writes but cannot recover text. Undo ends with the editor session. Browser storage loss remains possible. Backups cover current documents.

The controller mixes editor lifecycle, persistence, dialogs and navigation. Listing loads every body. Collection strings have no stable identity. Title search misses body matches. Menu discovery is harder on small screens. Long localized timestamps can clip in narrow selectors. Dense toolbars and menu-only actions warrant keyboard and narrow-screen checks. The structural reviewer flags headings, placeholders, links and alt text. It cannot establish truth or procedural completeness.

## Delivery order

1. Recover prior saves locally across reloads. Protect existing drafts and preserve format fidelity.
2. Give projects stable IDs, migrate collections without losing names, and add body search with result context. Page library metadata separately from content.
3. Capture immutable import sources and link sections to versioned excerpts. Support reusable sections with explicit update review and portable backups.
4. Use those links to detect stale excerpts, terminology drift, contradictory values, missing steps and coverage gaps. Show evidence and allow dismissal. Evaluate against labeled fixtures.
5. Introduce opt-in assistance with per-claim source links or visible unverified labels. Require review before insertion and test unsupported claims.

## Design checkpoint before project migration

The live review example and format shortcuts are ready for evaluation. Track time to first successful correction and understanding of review limits. See [research and test plan](docs/DESIGN.md).

## First-visit evaluation

Observe whether new writers can explain the review limits, import a file, use the walkthrough and retrieve a saved draft. Include a small-screen session. Use the results to prioritize changes to document organization.
