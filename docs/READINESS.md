# Readiness audit and implementation plan

The public homepage matched the local baseline byte for byte. The static site ships vendored editor and parser dependencies. The optional Express sample service is outside the document path. Keep IndexedDB v3, transactional revision recovery, backup v2, native format imports and exports, sanitized preview and separate XML/DITA checks. No migration is needed.

The Markdown review already generates the same anchor IDs as preview. It estimates some inline locations at block level, scans literal placeholders in inline code and has no applicability model. The homepage limits input to 4,000 characters and discards results. The workspace review is keyboard reachable but a flat list hides severity priorities. Shared navigation is duplicated across static pages. Browser scripts require a local server and browser installation. Existing Node tests cover storage, formats, structural review, navigation and theme contrast but lack procedural counterexamples.

1. Share a pure Markdown assessment with evidence, applicability and conservative reader prompts.
2. Connect paste, inspect, jump, edit, compare and export on Home and surface findings in the editor.
3. Add audience and document controls, verify themes, small screens, round trips and regression tests.
4. Follow with collection-wide and revision comparisons, saved standards and optional external verification.

## Scoring and verification

The overall score is round(100 × passing applicable rule IDs / applicable rule IDs). Each ID counts once. The same calculation runs separately for each of six categories. Coverage counts categories with at least one applicable ID. A blank document has no score. For example, one unresolved link among ten checks gives 90% even with multiple broken links. Always inspect blocking errors separately. Technical execution is outside the denominator.

The engine registers structural checks for prose drafts. Numbered instructions activate procedure and recovery checks. Fenced examples activate language checks and shell examples activate checks for references, flag spelling and unfinished commands. API profiles add HTTP checks. The exported checks map lists the actual denominator. Changing content, audience or standards can change applicability. Comparisons may use different denominators.

The walkthrough recognizes top-level numbered lines. Audience knowledge and selected dependency keywords influence prompts. Missing information is anchored to the affected step or first content line. Nested Markdown, code quoting, repeated tokens and inline images can yield approximate locations. Language rules use English patterns. A passing rule means no matching issue was detected. Validate commands, expected results, dependencies and recovery independently.

## Manual acceptance

Run a local static server from the repository root. Open Home and try the live example. Save a comparison point, inspect the API key finding and jump to the source. Apply the example fixes and compare. Download the JSON and inspect evidence before sharing it. It can contain confidential source lines and audience notes. Under Standards, use one avoided=preferred pair per line. Save explicitly to reuse a homepage configuration on this origin. The comparison point and input are temporary.

In My documents select a collection and expand Collection health. Compare a Markdown save via More actions → Revision history. These views use default standards. Other formats retain their native validators.
