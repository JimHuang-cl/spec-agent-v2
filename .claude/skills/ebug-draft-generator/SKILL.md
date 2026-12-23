---
name: ebug-draft-generator
description: Turn QA verification / sign-off results for a CyberLink product feature into ready-to-paste CyberLink eBug draft entries — a Short Description plus the Information→Description body (Repro Steps / Result / Expect Result / Note) for every finding that needs to be raised. Use when the user asks to draft eBugs, create bug tickets, prepare eBug entries, or "automate the eBug" from a QA report, sign-off, or verified findings list. If no feature/report is named, ask which one first.
---

# eBug Draft Generator

**Before starting (2026-12-08).** Team preferences: `preferences/ebugs.md` (repo root; read it first).
Knowledge: step 4 below reads the brief; park any fact the work shows that no spec states (how the app behaves, a debug switch, a quirk, an element id, a ruling) the same turn with `node scripts/knowledge.ts <product>/<feature> inbox add "<text>" --from "<who, where>"`; never process it mid-task (the `domain-knowledge` skill does, at the wrap-up or when asked).

Writes the eBug drafts for one feature and one batch: a Markdown file with one entry per defect, each holding the
**Short Description** and the **Information → Description** body, plus a folder of the screenshots each entry cites.
It is the write-up step after a spec agent v2 run or a design check. It does not test the app and files nothing:
`ebug-tr-filer` posts what the reviewer approves.

## Read first

1. **The product's own rules:** `node scripts/profile.ts <product>/<feature> ebug-draft-generator`. Where they differ
   from this skill, they win.
2. **The shared eBug rules:** `../ebug-tr-filer/references/spec-agent-v2-overlay.md`, rules 1–8 (one action per step, a
   Spec Link and an image on every entry, logs, no `[UX]` except a PM decision, no comments on existing tickets,
   dedupe per OS, MUI tags). The rule numbers are cited across the repo.
3. **The order of work for a batch:** spec-agent-v2 `references/ebugs.md` (spec basis check, open questions, red
   boxes, dedupe, review page, filing).
4. **The app's names and past decisions:** `node scripts/knowledge.ts <feature> <platform> --for ebug`.

## Inputs

If the user has not named the feature or run, ask in one line: **which feature / which run?** Then read:

- the run folder `library/<product>/<feature>/<platform>/runs/<run>/`: `results.csv` (each Fail and its disposition),
  `observations.md` (findings outside a case), `screenshots/` and the sliced logs (`logs/…/by-case/`);
- the table's `cases.csv` and `requirements.md`: Repro Steps come from the failed case's Precondition and Action,
  the Expect Result from its Expected Result and the requirement its Spec Ref names;
- for a design check, the run's `design/` findings (figma skill, `references/conformance.md` §5).

## Which findings become entries

- **In:** every confirmed defect: a Fail whose disposition is a bug, an observation the run verified, a design-check
  item decided Bug. Failed cases that share one defect are merged into one entry naming all their case IDs.
- **Out:** passes, findings a ruling or the knowledge brief makes not a bug, false alarms, findings that did not
  reproduce, and a same-OS duplicate of an existing ticket (kept only in `dedupe.txt`, overlay rule 7). List every
  one of them in the **Not raised** table at the end, so nothing is dropped silently.
- **Held, not excluded:** a finding with no verdict yet gets its own ⏳ row in the Not raised table, and the header
  says the batch is not closed until it is answered.
- **Withdrawn:** an entry drafted earlier that QA has since overturned keeps its full text, moved to the
  **⛔ Withdrawn by QA** section at the end (`references/batch.md`).
- **PM clarifications** go to Knowledge Center under spec-agent-v2 `references/pm-questions.md`. Only an
  independently demonstrable issue belongs in an eBug batch (`references/ebugs.md` step 1 of spec-agent-v2).

## The draft file

One file per feature and batch, never one file for several features (two features signed off together are two
files, each with a one-line **Companion batch:** pointer):

```
library/<product>/<feature>/<platform>/ebugs/<date>/
  <YYYYMMDD>_eBug_drafts_<Feature>_<version>.md
  <YYYYMMDD>_eBug_drafts_<Feature>_<version>_images/<NN>_<ISS-ID>/<files the entry cites>
```

`<YYYYMMDD>` is the date of the test session, the same on the file and its images folder. The file opens with a
short header (source run, phone, build, target TR and Creator to confirm, what is and is not drafted), then a
one-line legend for Class, Severity and Owner, then the entries.

## An entry

````
## N. <ISS-ID> — <short title>  ·  Class: <Functional|UI|UX>  ·  Severity: <S1|S2|S3|S4>  ·  Owner: <RD|PM|PC-Doc>

**Report step:** <case IDs or finding>  ·  **Reproduce:** <a>/<b>  ·  **Verified on:** <version>.<build>

> **QA note — not pasted into eBug.** <reasoning, history, comparisons, caveats; omit if none>

**Short Description:**

```
<PREFIX> <version> - [AIAgent][<type>] <Feature>: <symptom>
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. <one action per line: one tap, typed entry, swipe or wait>
3. Check the result

Result:
<one English sentence: the defect, ≤120 characters>
摘要：<一句正體中文（台灣用語）>
{<version>_<slug>.jpg} {<version>_<slug>_log.txt}

Expect Result:
<one English sentence: the correct behaviour, ≤120 characters>
摘要：<一句正體中文（台灣用語）>
Spec string: 「…」

Note:
Device: <phone model / OS the finding was last reproduced on>
Spec Link: <source>, <board> board (<what it states>) -
<url>
<Claude Reviewed>
```

**Images:** `<YYYYMMDD>_eBug_drafts_<Feature>_<version>_images/<NN>_<ISS-ID>/`
````

- `<ISS-ID>` continues the feature's own sequence from its newest batch (`ISS-<FEATURE CODE>-<nn>`); never renumber
  an ID a batch already used.
- `**Reproduce:** a/b` is what was actually observed; it feeds the form's Reproduce probability.
- The header line stays outside the fenced blocks: it feeds the form's Severity and BugBelong, which the reviewer
  sets on the review page.
- Short Description: `../ebug-tr-filer/references/short-description.md`.
- Each field's rules: `references/entry.md`. Class, Severity and Owner: `references/owner.md`.

## Steps

1. Confirm the feature and run; read the four items under *Read first*.
2. List every failed case and observation of the run: this is the checklist the batch is reconciled against.
3. Select the findings (above) and run the spec basis check on each (spec-agent-v2 `references/ebugs.md` step 1).
4. Read the phone's model and OS for the `Device:` line from the run's own record, not from an earlier batch.
5. Write the draft file: entries to file first, then the Withdrawn section, then Not raised, then
   `## Reconciliation against the report` (`references/batch.md`).
6. Copy each entry's cited screenshots and logs into its images folder (`references/entry.md` › *Images*).
7. Check by script, not by eye, from the repo root:
   ```
   python3 .claude/skills/ebug-draft-generator/scripts/verify_ebug_drafts.py <draft.md>
   node scripts/ebug-review.ts library/<product>/<feature>/<platform>/ebugs/<batch>
   ```
   `ebug-review.ts` runs `scripts/drafts_to_bodies.py` and the format check
   (`../ebug-tr-filer/scripts/check_ebug_format.py`) on the text that will be filed, then builds the review page. A
   batch with errors is not ready for review. When a check fails, read the failure first: fix the draft, or the
   checker when the convention has moved on. Old batches whose
   images were trimmed from this computer fail only on the missing images folder.
8. Hand over as spec-agent-v2 `references/ebugs.md` step 4 says, and stop: filing waits for the reviewer.

## References

| File | Read it for |
|---|---|
| `references/entry.md` | Writing an entry: Repro Steps, Result, Expect Result (and `Proposal:`), Note and Spec Link, the QA note, images |
| `references/owner.md` | Class and tags, Severity, Owner (RD / PM / PC-Doc), the basis of an expectation |
| `references/batch.md` | Entry order, withdrawn entries, renumbering, the Not raised table, the reconciliation, the final checks |
| `../ebug-tr-filer/references/short-description.md` | The Short Description format |
| `HISTORY.md` | Why a rule exists: the incidents behind them (not needed to draft) |

Paths are relative to this skill's folder (`.claude/skills/ebug-draft-generator/`, Codex: `.codex/skills/…`).
