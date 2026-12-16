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

## Interface milestone

- [x] Implement both themes, local typography, a live structural check and format shortcuts.
- [x] Exercise finding selection, correction, reset, template entry and split preview in the in-app browser.
- [x] Add automated checks for semantic text contrast and the overview sample.
- [ ] Conduct the comprehension and editing sessions in docs/DESIGN.md before making usability claims.

- [x] Test the overview format links, preservation of unrelated URL state and handling of unknown formats.

## Navigation and controls

- [x] Consolidate navigation, simplify guide links and expose document import.
- [x] Verify primary links, topic anchors and the visibility of library actions.
- [ ] Observe first-time visitors creating a draft, importing a file and finding a previous revision without coaching.

## First visit

- [x] Add a working sample, guided first document, import shortcut and linked FAQs.
- [x] Check primary navigation and mobile layout.
- [ ] Measure first-time comprehension and task completion with visitors.

## Readiness milestone

- [x] Share local checks between the homepage and Markdown editor.
- [x] Add coverage, line evidence, walkthrough, report export and revision comparison logic.
- [x] Add positive, negative, scoring and backup regression cases.
- [ ] Run complete browser file import/download and revision dialog regression tests.
- [ ] Test nested locations, screen readers, large collections and real-world procedure accuracy.
- [ ] Share named standards across projects and validate request/response pairs.

- [x] Add Markdown manual and blog indexes, navigation and source parity tests.
- [ ] Review first-person drafts with the author before publication.
