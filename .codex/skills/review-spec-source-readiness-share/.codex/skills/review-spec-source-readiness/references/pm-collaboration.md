# PM response and authorized delivery

Load only for a requested response Sheet, hosted report, access change or handoff. Read the available Google Drive/Sheets or Sites hosting skill before operating its service. Use existing authorized resources and preserve their identity; do not create duplicates merely to exercise a capability.

## Response Sheet

Create or modify a Google Sheet only when requested. Join HTML and Sheet records by stable question ID, never by an assumed row number. Provide priority, concise question, numbered requested answers, answer, status, responder, date, decision basis, source evidence and grounded suggestions. Keep PM decisions distinct from QA/RD/design questions and legacy observations. Include brief filling instructions and a clearly labeled optional practice tab; practice responses never become formal decisions.

Keep introductory rows visible, freeze the actual header and question-ID columns, avoid overlapping or hidden rows, and use sensible wrapping and widths. Source columns such as N/O use short native hyperlinks (e.g.「Word 原文」「投影片原文」), not long URLs or embedded whole-page images. Inspect the actual layout; do not infer usable row heights from formatting requests alone.

When synchronizing changed questions, preserve existing answers, status, responder, dates and decision basis. Read current IDs and rows after sorting or insertions, verify native sheetId/range links, and rebuild each HTML「填寫回覆」link. Do not fill formal PM answers with observations, suggested answers or verification fixtures. Save sync provenance and report unresolved conflicts rather than overwrite them silently.

Sheet permissions are separate from report permissions. Use the requested audience and capability (view/edit). Anyone-with-link editing requires explicit authorization for that Sheet; read back the resulting permission before claiming success. Never infer public source-document access from a public report.

The optional anonymous hosted reply form is specified in pm-presentation.md. Enable it only for an authorized, working server integration; a portable HTML or static host alone cannot persist answers. Verify real writes, Sheet read-back and history, keep server credentials out of client artifacts, and retain the Sheet fallback. State unavailable or unverified integration scope explicitly.

## Hosting and access

For multi-round hosted reports, read [hosted-review-maintenance.md](hosted-review-maintenance.md). Keep the portal, review-round pages, same-origin API and authoritative Sheet mapping separate. Join replies by stable question ID across pages and overview; a new round needs its reply content, badges and counts wired together. Sheet replies are the response authority; a saved HTML snapshot is a dated fallback. Existing and newly added rounds may use different read adapters without changing their IDs or assuming they share a write endpoint.

Publish only when requested or already authorized for the current report. Use the supported hosting workflow and reuse the report's existing project. Keep a portable self-contained HTML as the canonical artifact. Record source hash, deployment/version identity, URL, terminal deployment status and verification time in review-local provenance. Never claim a deployment succeeded from a started request alone.

For a new report use restricted access unless another audience is authorized; for updates preserve existing access. Change to public/anyone-with-link viewing only with explicit authorization for this report and its included Spec excerpts/observations. Authorization for a previous report is not permission to expose future reports. Read back service access settings. Keep report viewing, Sheet editing and original Spec permissions distinct. Obey tool approval decisions and explain any rejected action; do not bypass restrictions through alternate tools or URLs.

## Actual browser acceptance

Open the actual delivered report with the supported browser workflow. Exercise related-image previews and enlargement (original, fit, 2×, scrolling and close), priority/owner/area filters, detail expansion/collapse, dependency navigation and return, response links, and narrow viewport layout. Save screenshots with each operation's result and viewport; verify destination question/range for sampled answer links. Record artifact hash, tested questions/controls and limitations. Static validation, simulated backends and Sheet screenshots do not establish HTML interaction or visual acceptance. Untested or blocked items remain 未驗證; do not claim exhaustive coverage from samples. Respect browser stopping conditions and local-file policies.

## PM handoff

When asked, draft a short Taiwan Traditional Chinese IM message with the report and response URLs, how to find questions, where to answer each numbered item, how to mark status, and how to record a decision basis or request clarification. Explain any QA/RD/design ownership that affects PM's workload. Drafting is not authorization to send; send only when the user explicitly requests it.
