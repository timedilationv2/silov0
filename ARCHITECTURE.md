# SiloV architecture

See the [component map](docs/ARCHITECTURE.md) for editor, rendering and validation boundaries. The static workspace owns local documents. The optional server manages sample metadata separately.

## Revision recovery

IndexedDB v3 adds history keyed by [document ID, revision]. No document rewrite or synthetic past versions are required. The storage adapter checks the expected revision before saving the previous record, pruning the oldest record and writing the new head in one transaction. Failure rolls back all writes. Deleting a document also removes its history. The pre-existing v1 migration archive remains separate.

The controller flushes pending edits while a modal keeps the editor inert. The history module renders stored source as text. Restore allocates a fresh ID and revision sequence with the selected format and collection. The current document stays intact.

History stays in the same browser profile and origin. Backup format v2 contains current documents only. Full snapshots increase quota pressure for image-heavy documents and rapid autosaves can exhaust 20 slots quickly. Measure this before increasing retention. Close older tabs before upgrading. Older clients pinned to database v2 cannot open a v3 library.

## Overview review

Home and the workspace use scripts/workspace/readiness.mjs. It combines Marked structural findings from quality.mjs, fenced example checks from technical.mjs and English language and procedure patterns. The pure assess function returns evidence, line numbers, rule IDs, category scores and a walkthrough. collection.mjs compares saved content without modifying records. See [scoring](docs/READINESS.md).

scripts/trial.mjs renders text through DOM nodes, selects source lines and exports JSON via a local Blob. Only explicitly saved homepage rules enter localStorage. No new database version, server or runtime dependency is required. Rules run synchronously, so large collections should move to a worker before expanding the analysis.

New document on Home opens a native format picker. My documents opens the library and editor. Guides and Examples use page-specific topic lists. The import URL opens the local file chooser dialog and clears the launch parameter. A file selection runs through the existing import path. The workspace accepts a validated new format parameter, clears it from the URL and opens the normal template picker. This action never commits a document without confirmation.

## Publishing the manual and blog

Edit Markdown in [docs/manual](docs/manual/README.md) or [docs/blog](docs/blog/README.md). Start with a single H1, a blank line and a one-paragraph introduction. Use H2 headings for the page outline. Link to sibling Markdown files using relative paths. Keep filenames stable for incoming links.

Register new articles in scripts/build-docs.mjs. Run `npm run docs` and `npm test` at the repository root. Commit the generated root HTML and both Markdown indexes with the sources. GitHub Pages serves static HTML without a Node build. The browser filters the local index, marks the visible heading and offers the original Markdown as a download. The generator uses trusted, reviewed repository content only. Never pass imported workspace drafts through it.
