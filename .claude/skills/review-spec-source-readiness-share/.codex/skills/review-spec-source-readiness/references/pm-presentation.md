# PM-facing presentation

Apply to every new trial review and presentation revision. Do not reuse the Webcam-specific question count, crops, paths or product wording.

## Copy and order

Write plain Traditional Chinese with Taiwan terminology. Preserve labels such as Record/Stop when they identify real controls; explain FPS once if the audience needs it. Prefer 「重開時，上次選的麥克風不見了，要怎麼辦？」 over 「Audio Device 初始化與回退優先級」。Do not mechanically translate source text or fabricate a PM decision. Every question must show what PM should confirm or provide.

Default order: priority/status/ID → short question title → question → 請確認／補充 → 目前 Spec 怎麼寫. Use short concrete sentences. A brief summary is a paraphrase, not a quotation. Suggestions with supporting reasons, alternatives, source evidence and test impact are expandable. Extraction methods, validators, raw source text, readiness and limitations are in collapsed review details; their information is retained. No execution narrative between the title and the questions.

## Catalog fields

~~~yaml
pm_review:
  title: 換解析度時，要保留原 FPS，還是選最高 FPS？
  answer_requested: 請選定一個規則，並同步修正需求、例外情況和驗收條件。
  context: REQ10 說原 FPS 不可用時才選最高值；驗收條件則直接說要選最高值。
source:
  document: word
  markdown: active/word-002.md
  image: active/word-002.png # unchanged full-page archive; not the PM preview
  slide: 2
  anchors: [{type: requirement, value: REQ10}]
  snippets:
    - document: Word
      page: 2 # original page number
      label: REQ10：切換解析度後的 FPS 規則
      markdown: active/word-002.md
      source_image: active/word-002.png
      image: snippets/word-p2-req10.png
      crop: {left: 90, top: 522, width: 615, height: 75}
    - document: Word
      page: 6
      label: 第 7.2 節：FPS 的驗收條件
      markdown: active/word-006.md
      excerpt: <verbatim text copied from this section, not a translation>
~~~

Example coordinates are illustrative, not defaults. source.snippets can include multiple relevant pages; related_sources can also contain snippets. Keep excerpts minimal but complete enough to assess the claim. For conflicts, include both statements. For a journey-derived gap, excerpt the requirements that establish the journey; do not invent a missing sentence.

## Exact source excerpts

Visually inspect the source page before choosing rectangles. Crop complete related requirement rows, bullets or paragraphs, keeping IDs and needed context. Do not include unrelated sections merely because they share a page. Do not synthesize, retype or use generative image editing for evidence. The crop helper only extracts existing pixels, keeps originals and records page, rectangle and hashes in snippet-manifest.json. Verify the crop after rendering; do not cut text off at boundaries. Multiple short fragments are preferable to a whole Word page or slide. For PPT, crop only the controls, annotations or diagram segments related to the question. Preserve necessary arrow endpoints and complete text; use separate crops for distant related areas. Keep the original slide number in each caption. Exclude browser chrome, slide thumbnails and unrelated content. Show a whole dialog only when the question concerns that entire state or workflow; never substitute a whole slide for a relevant crop.

For text-only excerpts, copy genuine extracted text verbatim, retain its original page and requirement/section label, and compare with the source page. Keep Chinese interpretation in pm_review.context, separately labeled. When source access fails, report the limitation and do not fabricate snippets.

The HTML renderer never silently substitutes a full Word page. Existing Word catalogs need snippet metadata before re-rendering. PPT catalogs also need question-specific snippet metadata before delivering a new or revised PM review. Preserve full original screenshots as archived sources, while the PM preview displays only the relevant crops. Resolve missing snippet errors by capturing the relevant passage or supplying a verifiable verbatim excerpt.

## Response links and numbered answer prompts

When a response Sheet is part of the requested workflow, set optional `pm_review.response_url` to its verified native Sheet URL, sheetId and current question row. The renderer shows a per-question 「填寫回覆」 link and opens the response range in a new tab. Re-read question IDs after any sorting or row changes before rebuilding these links. Do not create or share a Sheet merely because these fields are supported.

Use optional `pm_review.answer_items` (a list of plain strings) to divide the existing requested answer into numbered subitems. Preserve the question ID and source anchors; prompts must not introduce new product requirements or imply that a suggested answer is approved. When editing a linked Sheet, put corresponding prompts in its guidance column or response-cell notes while preserving actual answers and statuses.

Internal question links must reveal a target hidden by a filter. Dependency navigation offers 「返回原題」 and restores the originating filter; nested dependencies can return one level at a time. Keep source snippets and execution details collapsed until opened.


## Image enlargement and acceptance

Retain an accessible image button with a plain 「點擊圖片可放大」 hint. The viewer opens at original pixel size, supports scrolling inside its panel, displays the exact source caption, and offers 「適合視窗／原始大小」, 「2 倍／還原」 and 「關閉」 controls. Lock background scrolling while open, keep keyboard focus inside the dialog, and restore focus and prior scrolling when closed. Escape and backdrop closing must work.

For narrow-layout validation, actually click a source image: a small inline thumbnail alone does not establish whether the enlargement workflow works. Check original-size readability, horizontal scrolling when needed, fit/original and 2×/restore switching, source caption, close button, Escape, backdrop, keyboard focus and return position. Preserve original source pixels and report any source-resolution limitation; resizing cannot recover missing detail. Save screenshots for the enlarged narrow view and disclose any untested controls.

## Optional hosted anonymous replies

### Read-only reply presentation across rounds

Every reply-enabled question shows the same answer badge and a visible reply block below its question/context: 「PM 回覆」 (or the actual answer owner), answer text, 「確認狀態」「確認人」「日期」, and expandable 「回覆依據」. Preserve answer line breaks and render externally supplied text as text, never executable HTML. Empty fields show 「未填」; an empty answer shows 「尚未填寫回覆」. Do not require opening the Sheet to read an already available answer; retain its per-question link for editing and verification.

「已回答」 means the trimmed answer is nonempty; otherwise display 「待回答」. Use the same green answered and amber pending treatment across round pages and the portal. Answer status is separate from decision confirmation: 「待其他人確認」 with an answer is still answered. Replies do not automatically resolve source-review questions, approve suggestions or authorize contract/test promotion.

Apply a validated reply update to answer content, metadata, badge, filters and overview counts from one shared state. Include new rounds in totals and distinguish active versus historical/retired questions without deleting history. For saved fallback replies show their capture time and visible sync state; retain the fallback on failure and say it may be outdated. Unknown/unloaded answers must not be presented as verified empty answers. See [hosted-review-maintenance.md](hosted-review-maintenance.md) for adapters and acceptance checks.

Use renderer flag --anonymous-replies only for an explicitly authorized hosted response integration with a working same-origin /api/pm-replies endpoint. The default portable report keeps its Sheet links and adds no write requests. pm-replies.js provides per-question fields, current-answer lookup, explicit overwrite confirmation, conflict feedback, retry identifiers and visible save receipts. Keep failed inputs intact; only provider-confirmed writes may display 已儲存. Anonymous names are self-reported. Store all credentials in the server, never in HTML. Check real submit, Sheet read-back and history before marking integration passed; simulated backend tests alone are insufficient. Preserve the Sheet fallback and distinguish PM replies from QA verification fixtures.
