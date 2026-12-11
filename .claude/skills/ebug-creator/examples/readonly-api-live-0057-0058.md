# Live read-only API acceptance: 0057 / 0058

Historical experience, 2026-10-27; not new publication authority or portable source evidence. No token, actual downloaded files, user logs or raw production reports are bundled. Full local receipts remain in the authorized workspace, outside this package.

- Scope: VDE261021P0057 and VDE261021P0058. Existing user-approved screenshot/spec/fixture deliveries had10 and12 current attachments respectively. No recording/guide/ZIP delivery was silently added.
- Credential: user named an existing local file; its value was loaded in the child process environment, never printed or placed in command arguments/config/report. The reusable client now also supports explicit --token-file direct-memory load. Do not hard-code that user's credential path or create a new token.
- Expected identities: exact title/Description, Creator, ParentTRCode, Version/BuildNo, QA/RD and Severity came from the pre-existing approved/published manifests; every staged local original was rehashed first. They were not derived from fresh downloads.
- Current membership: Form Data.UploadFiles was authoritative. Historical attachment rows were only used for objectKey correlation. DownloadByToken retrieved all22 files; saved bytes were independently rehashed against the approved originals.
- Readback: both forms matched their approved fields. Live template labels were Severity3 Normal, ProblemTypeQuality (62), PriorityN/A (5); values are historical observations for that template, not global constants.
- Outcome: 10/10 plus12/12 independently matched; summary/full report consistent, no API gaps. 26 read-only requests, started2026-10-27T04:39:35.745Z and finished04:39:42.717Z (6.972seconds, before final report write/readback and later local bookkeeping). Search was not exercised by this live run; no performance guarantee is inferred.
- Bookkeeping: append attachmentAuditHistory and latestAttachmentAudit only in each manifest; preserve uploadFiles, Description, publicationReadback, severity and all old histories. Add a dated human-readable note to published-ebug.md without rewriting creation records. Actual saved manifests were read back; earlier pending download receipts were retained and linked to the new completed acceptance.
- Limits: source-matched PDR user logs remained missing with recorded reasons; non-crash dump stayed not applicable. This did not collect new native evidence or cure those historical limitations. Browser visual acceptance remained pending. No remote create/upload/comment/status change occurred.

Use ../references/readonly-api.md and the synthetic readonly-api-live-acceptance.sample.json to reproduce the checking method with your own authorized scope. The 22-file synthetic regression tests intentionally exercise the historical count shape but require no live credentials or production artifacts.


Offline acceptance additionally requires completed search state, independent expectations in both reports, current attachment objectKey/URL agreement with downloaded identity, and mapped raw values matching form data. This checks saved evidence consistency; it does not authenticate server freshness or replace conversational approval.
