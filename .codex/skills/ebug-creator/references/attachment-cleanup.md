# Resumable attachment cleanup — 1.13.0

Use `scripts/attachment-cleanup.ts` for cleanup without replacement/renaming. Existing `attachment-maintenance.ts` tag plans remain supported unchanged. This is an offline checker and projection writer, not a browser driver or publication permission.

## Prepare and observe

1. Record the complete current inventory as `Item {id,name,bytes,sha256}`. Use the current objectKey/file identity as id, never the rendered row number. Expected hashes come from independent approved source files; remote observations bind each downloaded file to its current identity. Preserve all historical receipts.
2. Record exact `removeIds` and conversational approval text/reference in a schemaVersion1 plan. Keep every other item. Advisory `recommendAttachments` takes explicit purpose and reason; it never selects by filename or authorizes removal. Prefer decisive evidence, required source and reproduction-matched logs; a cross-launch issue may need both session logs. Supporting/stale history is optional review material. Credential-bearing originals and restricted WPR remain local-only even when diagnostically useful. Do not impose a universal attachment count.
3. Append a `downloads-verified` event with all current attachments, original local download paths and observed `sourceRef`. Reconciliation rereads and hashes every file before admitting cleanup. A DOM serialization is not a raw download. Existing copies from the same observed download may be reused, but rehash and bind them; do not blindly repeat a partially successful batch.
4. In the real browser, observe the exact unique row by full name and id. Click its actual removal control, wait for rendering, observe the entire inventory, then append `removal-observed {id,after,receiptRef}`. Reconcile after each event. An unexpected neighbor removal blocks Save: discard unsaved selection and read persisted state. Unknown outcomes are observations to reconcile, not authority to repeat actions.
5. Check the entire retained inventory before the unique Save on the observed attachment action page. Append `save-intent` before clicking. An uncertain save leaves `save-uncertain`; read persisted state instead of resending. Append `persisted-readback` only after current remote inventory matches and title/Description/other protected fields are unchanged. `fieldsUnchanged` is an operator-supplied observation, not remote certification by this checker.

Reuse direct approval for the same exact unchanged scope. If the computer-use tool requires action-time confirmation for irreversible deletion, finish download verification and prepare a concrete list first, then batch the applicable confirmation once. This reference neither adds a routine approval gate nor waives tool policy. Never ask for a token value; explicit API selection and an authorized existing credential-file path are separate from browser cleanup authority.

## Journal and current state

Start with [the synthetic downloads-pending example](../examples/attachment-cleanup.sample.json); its placeholder hashes and approval must never be used for real cleanup. `CleanupJournal` is `{plan,events}`; types are exported by the script. Events reference immutable observed receipts and remain append-only. Do not replace old journal snapshots. Validate the supplied journal before each next action:

```text
node --import tsx <skill-root>/scripts/attachment-cleanup.ts journal.json NEW-output-directory
```

The fresh directory contains the input journal snapshot, `current-status.json` and `summary.md`, all derived from the same successful reconciliation. Existing output is refused. After all three files are read back, advance one task-local completion pointer to that directory; keep historical canonical fields/creation receipts and append a maintenance reference rather than changing their original meaning. A partial output directory is incomplete and must be inspected, never called current. This writer does not edit historical manifests or automatically synchronize arbitrary legacy record layouts.

`nextAction` distinguishes downloads, next exact row, Save, uncertain-save readback and completion. Successful offline checks certify supplied identity/bytes/order only. Browser/API receipts still establish actual remote state. Existing current-status.ts progress formats remain compatible; do not synthesize old events or migrate historical evidence.

## Download diagnosis

Use `classifyDownload` with observed facts: `policy-denied`, `browser-url-unrecognized`, `tool-unavailable`, `download-completed`, `inline-no-download`, or `timeout-unknown`. A timeout alone proves neither denial nor URL failure. For inline HTML/JSON, do not re-create raw bytes from DOM. Try documented same-session export only where permitted. API is an explicitly selected read-only method using an authorized existing token; never use it to bypass an explicit policy rejection. Distinguish a supported connection reset from permission changes. Preserve failed attempts and recovery receipts.

HTML/JSON API downloads require independent expected extension/name/size/SHA256 and must match before persistence. Unlisted or mismatched login/error envelopes remain rejected; secrets remain memory-only. Download diagnosis does not grant a retry, new credential, broader permissions or remote mutation.
