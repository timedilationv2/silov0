# Walk through a procedure

Use reader simulation to identify assumptions in a numbered procedure before asking a person to try it.

## Compare two audiences

Paste this fictional exercise into [Analyze Markdown](../../index.html#try-review).

```markdown
# Connect the reporting tool

1. Open a terminal.
2. Enter your API key.
3. Check that Connected appears.
```

1. Open **Reader simulation** and select **First-time user**.
2. Expand the first step. Check what the reader is assumed to know and what the action requires.
3. Switch to **Experienced developer**. The preset assumes knowledge of shell commands. Compare the first step again.
4. Inspect the second step. Knowing how to use a terminal doesn't give someone an API key.

For a custom audience, choose **Custom** and enter assumed knowledge such as “shell commands”. The analyzer matches specific phrases. It cannot infer a person's skills from a job description.

## Rewrite the dependency

If a project administrator actually issues keys, put this before the procedure.

> Before you start, obtain an API key from your project administrator. If you cannot request one, ask the project owner to confirm your access.

Check whether the reader also needs the name of a tool or a command between opening the terminal and entering the key. The analyzer can miss that gap.

## Check with a person

Give the revised guide to someone with the intended access. Record their first question and the step where it arose. Compare that observation with the walkthrough. The simulation never opens a terminal, tests credentials or connects to a service.
