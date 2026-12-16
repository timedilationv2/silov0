# Milestone tracker

- [x] Verify upstream main and map workspace, sample site, API, packaging and tests.
- [x] Save bounded history atomically and remove it with its document.
- [x] Preview and recover as a separate document.
- [x] Test migration, conflicts, retention, recovery and responsive layout.
- [ ] Next milestone — project migration and full-text retrieval.

## Verification

10 workspace tests and 26 backend tests passed. Node storage tests use fake-indexeddb. In-app browser checks covered Markdown editing, reload, narrow-screen history, restore and reopening the unchanged original.

- [ ] Run the Python Playwright regression suite on a host that permits Chromium subprocess startup. Local macOS sandbox blocked startup before tests ran.
- [ ] Check quota pressure with large embedded images and review screen reader output.
