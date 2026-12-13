# Amer Karim — Revision Planner

Every student has the same problem before exams: several subjects, a fixed number
of days, and no idea how to split the time. This page takes the subjects, how
much of each there is, and the time available, and lays out a day-by-day plan.

Live page: <https://amerkarim09.github.io/Amer-Karim-Revision-Planner/>

The page is Arabic throughout: heading, labels, hints, the subject table, the day-by-day plan and
every refusal message. Numbers stay Latin inside left-to-right spans.

## What it does

- works out each subject's load as chapters × weight, where weight 1 to 5 is how
  hard or how important you find it;
- shares the study hours in proportion to that load, with the hours adding up
  exactly rather than nearly;
- keeps the last stretch of days free for revision (20% by default, and you can
  change it);
- lays the hours out day by day, without repeating the same subject back to back
  in one day when another subject still has work;
- shows a summary: hours, share and how many days each subject appears on.

## What it does not do

It does not know what you already know: the weight is yours to set. It does not
schedule times of day, reminders, or rest days, and it does not read a syllabus
file. It plans hours, not chapters: you decide what to cover in each block.

## Why the numbers can be trusted

`lib.js` holds the planning and is loaded by both the page and the test suite.
The suite checks the load of a subject, that a plan covers every study day and
every hour exactly (48 hours over 16 days at 3 hours a day, with no day over
budget), that the hours are shared in proportion to the load, that no day
repeats the same subject back to back while another has work left, that the
revision days are the last ones and hold no new material, a one-subject
one-day plan, and the refusals: no subjects, no days, zero hours, more than 16
hours a day, two subjects with the same name, an unnamed subject, a revision
share that leaves no study days.

## Run it

```sh
node --test        # 8 tests, Node 18 or newer
```

Open `index.html` in a browser. No build step, no network calls, nothing leaves
the page.

## Files

- `lib.js` — the planning (UMD: `require("./lib.js")` in Node, `PlanLib` in the browser).
- `index.html` — the page.
- `test/plan.test.mjs` — planning tests.
- `test/page.test.mjs` — asserts the page loads the library.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.