# Troubleshoot a draft

Start with the symptom you can see. If you have unsaved changes, preserve the text before reloading or switching tabs.

## A document appears to be missing

1. Clear **Search titles** and select **All collections**.
2. Check that you're using the same browser profile and site address. A local preview and the public site have separate libraries.
3. Check whether the draft was only in the homepage analyzer. Home doesn't save drafts in the workspace.
4. If site data was cleared, look for a [JSON backup](recovery.md). Revision history lives in the same browser storage as the document.

## A save fails

Use **Download current document** in the recovery message before closing the tab. If another tab changed the document, keep your version as a separate copy and compare both versions. If browser storage is unavailable, check the site's storage permissions and available space before retrying.

## The reader walkthrough is empty

Use numbered Markdown steps at the start of separate lines. A bullet list, a paragraph or an example inside a fenced code block won't produce the same walkthrough. Try the [audience exercise](reader.md) to isolate the formatting issue.

## Import rejects a JSON file

Check which control produced the file. A report from Home cannot rebuild a library. For a workspace backup, use **Restore backup** instead of **Import document**. Backups are limited to 10 MB and the library holds up to 500 documents.

## A link fails in preview

Check the heading text and the fragment after the number sign. For a heading named “Start the server”, try `[Start](#start-the-server)`. Use **Preview** to follow the link and confirm that it lands at the intended section.
