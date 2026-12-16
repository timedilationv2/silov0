# Interpret a readiness report

The percentage tells you how many applicable rule types passed. Review the evidence for each finding before deciding whether to publish.

## Read the score

Divide the number of passing rule types by the number assessed, multiply by 100 and round to the nearest whole number. Each rule counts once. Two broken links can produce two findings and one failed rule.

For example, nine passing rules out of ten give 90%. A broken link to a required download can still prevent someone from finishing the task.

**Coverage** counts assessed areas out of six. Untested areas contribute nothing to the calculation. A blank draft is unscored. When comparing revisions, check whether the applicable rules changed.

## Understand the checks

| Area | Example evidence | What to verify yourself |
| --- | --- | --- |
| Structure | A link points to an absent heading | The intended destination |
| Readability | An instruction says “click here” | The actual control label |
| Terminology | An acronym appears without expansion | What the audience already knows |
| Procedure | A step requires an API key | Who issues it and when |
| Recovery | A deletion has no nearby warning | Whether recovery is possible |
| Technical | A shell variable lacks an earlier assignment | How the environment supplies it |

Parser errors describe a problem detected in the document. Heuristic prompts flag patterns worth reading. A missing recovery cue might be intentional for a read-only procedure. Technical execution remains untested even if all six areas were assessed.

## Configure a review

On Home, expand **Standards & scoring**. Override automatic classification if the selected document type doesn't fit. Set a sentence limit and enter preferred terms, one pair per line.

```text
log in=sign in
whitelist=allowlist
```

Choose **Save standards on this device** to reuse those settings on Home. The workspace uses its default rules. Set the standards and audience before saving a comparison point. Changing either clears the comparison.

## Share the findings

Select **Export JSON**. Inspect the file for source excerpts, audience notes and sensitive terms before sharing it. Use a [workspace backup](recovery.md) to preserve editable documents.
