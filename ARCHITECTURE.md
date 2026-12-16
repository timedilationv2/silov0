# SiloV architecture

See the [component map](docs/ARCHITECTURE.md) for editor, rendering and validation boundaries. The static workspace owns local documents. The optional server manages sample metadata separately.

## Revision recovery

IndexedDB v3 adds history keyed by [document ID, revision]. No document rewrite or synthetic past versions are required. The storage adapter checks the expected revision before saving the previous record, pruning the oldest record and writing the new head in one transaction. Failure rolls back all writes. Deleting a document also removes its history. The pre-existing v1 migration archive remains separate.

The controller flushes pending edits while a modal keeps the editor inert. The history module renders stored source as text. Restore allocates a fresh ID and revision sequence with the selected format and collection. The current document stays intact.

History stays in the same browser profile and origin. Backup format v2 contains current documents only. Full snapshots increase quota pressure for image-heavy documents and rapid autosaves can exhaust 20 slots quickly. Measure this before increasing retention. Close older tabs before upgrading. Older clients pinned to database v2 cannot open a v3 library.

## Overview review

The overview loads scripts/trial.mjs and calls the same pure reviewDocument function as the workspace. The sample is limited to 4,000 characters. Results use textContent and line selection. This path never opens IndexedDB or sends drafts to the sample API. Literata and DM Sans ship separately from the generated vendor bundles.

New document on Home opens a native format picker. My documents opens the library and editor. Guides and Examples use page-specific topic lists. The import URL opens the local file chooser dialog and clears the launch parameter. A file selection runs through the existing import path. The workspace accepts a validated new format parameter, clears it from the URL and opens the normal template picker. This action never commits a document without confirmation.
