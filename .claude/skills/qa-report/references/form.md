# The IF3 Create form

A product's own form details (template id, the options its lists offer, old-ASP bugs) are in its profile
(`node scripts/profile.ts <product> qa-report`). Record what you find on a new template there.

- **Create.** The TR page's 「Create QA Report」 › Standard Report › **Create** opens a new tab, which the browser pane
  blocks; open its URL instead:
  `https://ecl.cyberlink.com/IF3/qr/BPM/Start/Request/NewCreated?QRTemplateID=<id>&TRCode=<TR>`.
  `<id>` is `product.json` › `<platform>.qr_template_id`; when the product has none or a TR's template differs, read
  it from the TR page's Create button with `window.open` stubbed, and save it there.
- **Fields.** `#QR_Edit_ShortDescription`, `#QR_Edit_TestResult`, `#QR_Edit_TestResultDetail` (textarea),
  `#ProductVersion`, `#BuildDay`, `#BuildNo`, the Testing Date (date input, prefilled today), Operation System and
  OS Language as checkboxes (labels like 「Android 15」, 「English」, 「9 Languages」). Set values with the native value
  setter plus `input` / `change` / `blur` events (Vue form). An OS the list does not offer stays unticked; Details
  names it.
- **Bug rows.** Every TR bug has a row, all on 「Not Yet Verified」. Its cells carry `data-if3-path`
  `FormData.EBugList.<i>.OK|Fail|NotYetVerified|Reason`; find the row by its BugCode text, click the radio, fill the
  Reason textarea. Read the whole form back (fields, every row's State and Reason, other testers' rows untouched)
  before the submit button, which is labelled **Create** (one press; the page then shows the new QR).
- **Effect.** Saving closes OK tickets (status Close) and sets Fail tickets to Fail, at once or within a few
  minutes; check with `ecl_query.py tr <TR>`.
- **The saved QR lists:** QR Code, Product, TRCode, TesterName, Short Description, Test Result, Testing Date, Test
  Result Details, Product Version, Build Day, Build No., Operation System, OS Language, Attachment, and only the
  rows set (State / BugCode / Short Description / Creator / Severity / Reason).
- **Correcting a filed QR (only when the user asks).** The saved QR's **Edit** opens the same fields and only the rows that were
  set (OK / Fail, no 「Not Yet Verified」). Change `qr-draft.json` first, make the form equal to the new `text` (counts,
  Details lists, the changed rows), compare every field, press **Save** once, then read back the QR and each bug's
  status log. Seen 2026-12-17: Fail → OK closed the two changed bugs within a minute and wrote nothing on the others.
