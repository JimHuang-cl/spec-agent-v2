# PM decisions in Knowledge Center

## During analysis

Use the correct product and platform. Check the current spec, rulings and existing decisions first. Ask what should
happen when the intended rule is missing or conflicting. Record one complete question per bullet under
`## Open questions` in the platform draft's `requirements.md` before writing the cases.

```md
- Q-12 [PM] If a user cancels before processing starts, should the reserved credits be refunded?
```

Keep the ID stable across revisions. Never repurpose an ID. Include the feature context, options and any source
link needed to answer in the question. Keep test IDs, invented expectations, credentials, account data and logs out.
Translate the question alongside the others. Leave the marker on the English original. The Cases page shows it
with the other questions and the question count stays open until answered.

- A decision alone produces no requirement to test, observer, case, device run, synthetic failure, recheck or PM
  eBug. Track it even while offline or without a configured project. Only device questions need an observing row.
- Keep checks of separately specified behaviour, defects and mandatory coverage. A PM-authored specification with
  a clear requirement is still testable. Do not treat all references to PM as unresolved decisions.
- On update, review legacy questions individually. Propose retirement of obsolete question-only cases through the
  normal draft and Save process. Preserve approved tables, historical evidence and independent checks.
- If a real run uncovers a new product decision, record its context as an observation and add the question to
  the platform's draft. A current app observation cannot establish product intent.

## Offline dry run

Use `node scripts/kc-pm.ts --dry-run` to inventory the newest open draft or, if none exists, the approved
table per feature and platform. For a single source append `--dry-run` to the first command below.
Report the proposed `ask_question` fields for tagged, mapped and pending items. A null is unknown.
Review unmarked entries in `review` as local source material only. Separate proposed PM rewrites from
device observations, existing rulings, evidence gaps and prior filings. A pending eBug draft needs a
duplicate check. Keep the original ID and platform for traceability without copying test steps or assumed
answers into the proposed message. Do not retag, send, authenticate or create receipts for a dry run.

## Preview and delivery

Run the first command after drafting. Omit `--draft <id>` for the approved table. A preview is local, including
during checks, page saves and run wrap-up. Never post as part of those operations. The directory's `product.json`
maps each platform to its own `kc_project`. Do not borrow a project from another platform.

```sh
node scripts/kc-pm.ts <product>/<feature> <platform> --draft <id>
node scripts/kc-pm.ts <product>/<feature> <platform> --draft <id> --check
node scripts/kc-pm.ts <product>/<feature> <platform> --draft <id> --send Q-12
node scripts/kc-pm.ts <product>/<feature> <platform> --draft <id> --link Q-12 <verified-number>
```

The second command is an optional live check. Tool discovery does not establish write permission. The third is
only for a question the user explicitly wants to submit. Use the company network and a trusted server.
If the certificate is self-signed, append `--it-sha256 <verified-fingerprint>` to a live command only with
independent verification or trust explicitly granted for that operation. Enter email and token at the terminal
prompts. Never put them in arguments, chat, a draft, or a receipt. No desktop client or global configuration is needed.

1. Review the project, platform and original question. Confirm the search. Check existing decisions, linked
   specs, related questions and comments. If they answer it, use the sources and stop unless the user still wants
   a decision. Only classify the result after reading it. Include the proposed answer and source when one exists.
2. Confirm the relevant feature spec path with the user. Only choose `NO SPEC` if they confirm none applies.
   Collect the user's actual clarification of intent and a short summary. Do not substitute approval to send
   for an answer to the clarification. Cancel if any information is missing.
3. Review the full request. The recipient is the PM group (`assignedFunction` set to `pm`). Only `SEND PM` releases
   that one question. Never auto-confirm, invent answers, override duplicate detection or retry an uncertain send.
4. A receipt under `<platform>/kc-questions/` blocks repeats across drafts and runs. `pm-pending` means unsent.
   `pm-check` means verify the result, including duplicate suggestions or changed text. Check **My Questions**
   before doing anything else. Use the fourth command to record the verified number of the submitted or existing
   matching question. Only then is it `pm-submitted`. Submission alone does not settle a decision.
   If the user verifies that KC created nothing, use `--confirm-unsent Q-12` in place of `--link` and its arguments
   to archive the unconfirmed attempt locally. This does not retry it. A new send still needs approval.

## After PM answers

Confirm the question, project, platform, respondent and KC number. Record the reply and source using the existing
Cases answer flow. In `question-answers.json`, a new PM answer uses `<platform>:Q-n`. Run `questions.ts` for that
platform. Follow SKILL.md step 4 to record the ruling and update the draft. Add a normal test only if the decision
now defines testable behaviour. Review and Save before using any new expectation on a device.
