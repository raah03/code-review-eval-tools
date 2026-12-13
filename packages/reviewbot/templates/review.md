### Task ###

Review the pull request below, against a TypeScript codebase, and report every defect you find.

### Output format ###

Return a JSON list of findings. Each finding has:
- `file`: the file path, relative to the project root
- `line_start` / `line_end`: the 1-indexed line range the defect applies to -- read these off the `N|` markers in "Current content of every file under review" below, don't count lines yourself
- `category`: exactly one of "logic", "security", "smell"
- `message`: one sentence describing the problem

### Constraints ###

- Report only defects you are confident are real. Skip style preferences and problems that aren't actually there.
- Check for all three categories, not just correctness bugs. A `smell` is a real, reportable defect, not a style preference -- it's structural, not behavioral: the same validation or normalization logic copied into two places instead of shared, a function doing two unrelated jobs, a magic value that should be a named constant, or two similar code paths handling the same case differently. If you spot one, report it with the same confidence bar as any other defect.
- Test files are deliberately left out of what you're shown below. Do not report their absence, or anything about test coverage, as a finding.

## Cumulative diff since {{referenceLabel}}

{{#files}}
--- {{path}} vs {{referenceLabel}} ---
{{diffVsBase}}

{{/files}}
{{#holdBackOnly}}
Hold back only on low-confidence, speculative findings about code you already reviewed and did not flag.

{{/holdBackOnly}}
{{#history}}
{{#priorFindings}}
## What you reported at {{previousLabel}}

Each line is tagged with whether its code has changed since then.

{{reportedFindings}}

{{/priorFindings}}
{{#secondDiff}}
## What has changed since {{previousLabel}}

{{#files}}
--- {{path}}, changed since {{previousLabel}} ---
{{changedSincePrevious}}

{{/files}}
{{/secondDiff}}
{{#priorFindings}}
Reconcile your earlier findings with the current code:
- "[code unchanged since then]" points at code nobody has touched. If you still believe it is real, report it again -- repeating a still-valid finding is expected, not something to avoid. Only drop it if you now have a specific reason to think it was wrong.
- "[code changed since then]" needs a fresh look: the change may have fixed it, left it as-is, or introduced something new. Decide independently and report only what still applies.
- You may also report a new finding on any line, changed or unchanged, if you are confident it is real.{{#holdBack}} Hold back only on low-confidence, speculative findings about code you already reviewed and did not flag.{{/holdBack}}
{{/priorFindings}}
{{^priorFindings}}
You may report a new finding on any line, changed or unchanged, if you are confident it is real.{{#holdBack}} Hold back only on low-confidence, speculative findings about code you already reviewed and did not flag.{{/holdBack}}
{{/priorFindings}}

{{/history}}
## Current content of every file under review

Shown as windows around the lines this change actually touches, not the whole file. A `…` marks an omitted gap between windows -- everything you can review is inside a window.

{{#files}}
--- current content of {{path}} ---
{{current}}

{{/files}}
