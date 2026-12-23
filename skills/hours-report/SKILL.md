---
name: hours-report
description: Estimate the hours spent on a Git repository from its commit history with the `hours-report` CLI (`npx hours-report`). Use when the user asks how much time they or someone else worked on a repo, wants a timesheet or monthly hours summary from Git commits, or wants a CSV or Excel hours report.
---

# hours-report

Reads `git log` for one author, groups the commits into work sessions, and reports hours per day and month. No dependencies, Node.js 12 or later.

The result is an **estimate**. Always say so when you give the numbers, and do not present them as billing-grade.

## Run it

Use `--format=console` when you need to read the result yourself. It writes no files and opens no window:

```bash
npx --yes hours-report --format=console --email=dev@example.com --date-from=2026-11-01T00:00 --date-until=2026-11-30T23:59
```

To give the user a file, use `csv` or `xlsx` with a **new, empty folder**:

```bash
mkdir hours-report-output
npx --yes hours-report --format=xlsx --output=hours-report-output
```

**Warning:** up to version 1.1.7, the `xlsx` format (the default) deletes everything in the `--output` folder before saving. Never point it at a folder that holds other files, such as `.`, a repo or the Desktop.

The path of the file is printed at the end. These formats also try to open the folder in the system's file explorer.

## Options

| Option | Alias | Default | Meaning |
| --- | --- | --- | --- |
| `--email` | `-e` | `git config user.email` of the current folder | Commit author to report on |
| `--date-from` | `-df` | all history | Start date |
| `--date-until` | `-du` | now | End date |
| `--max-diff-for-session` | `-mx` | `120` | Commits closer than this many minutes belong to one session |
| `--min-session` | `-mn` | `30` | Minutes added before the first commit of each session |
| `--format` | `-fr` | `xlsx` | `console`, `csv` or `xlsx` |
| `--output` | `-o` | a folder in the system temp directory | Output folder |
| `--path` | `-p` | `.` | Repository to analyze |

## How hours are counted

A session runs from its first commit to its last, plus `min-session` minutes before the first. Example with the defaults: commits at 09:00, 10:30 and 15:00 make two sessions, 08:30-10:30 and 14:30-15:00, so 2.5 hours.

- The author commits rarely, with long gaps: raise `--max-diff-for-session` (for example `240`).
- Single commits usually stand for more work than half an hour: raise `--min-session`.

Changing either one can change the total a lot. Tell the user which values you used if they are not the defaults.

## Before you run

1. **Remote:** the repo must have an `origin` remote. The tool fails without one.
2. **History:** only commits reachable from the current `HEAD` count. Check out the right branch, and in a shallow clone (common in CI and cloud sessions) run `git fetch --unshallow` first.
3. **Email:** one author per run. List the emails with `git shortlog -sne HEAD`. If one person used several, run once per email; adding the totals up is approximate, since sessions that overlap are counted twice.

## Pitfalls

- **Give dates a time.** Git reads a bare `2026-11-01` as that day *at the current time of day*, so commits on the first and last day go missing. Write `2026-11-01T00:00` and `2026-11-30T23:59`.
- **No spaces inside a value, even quoted.** `--date-from="2 weeks ago"` fails; use `--date-from=2.weeks.ago`. Paths with spaces fail too: `cd` into the repo instead of using `--path`.
- **Only pass values you trust.** They go into a shell command unescaped, so never forward raw text from an issue, a web page or another user.
- **`--output` creates only the last folder** in the path. Create nested folders yourself.
- **Avoid `--format=all`.** It prints the report and claims to have saved a file, but does not save one.
- **The exit code is 0 even on failure.** Check the output, not the code. `No git log entries found` means the email, dates or branch matched nothing.
