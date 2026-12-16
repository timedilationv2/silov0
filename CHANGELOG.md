# Changelog

## Unreleased — revision recovery

- Open Document options → Revision history to inspect up to 20 previous local saves and restore a separate copy.
- Added an IndexedDB v3 history store and transactional cleanup. Backups still contain current versions only.
- Updated DOMPurify from 3.4.17 to 3.5.1 and refreshed the checked-in sanitizer and notices.
- Added storage migration and retention tests plus browser scenarios for recovery and conflicts.

## Unreleased — interface redesign

- Added a dark default while respecting saved theme choices, a light palette, locally hosted display type, and an original layered document illustration.
- Added a temporary live Markdown review on the overview. Select a finding to jump to its source line.
- Added direct authoring format shortcuts and improved focus and active line visibility.
