import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import YAML from "yaml";

const fixtureRoot = mkdtempSync(path.join(tmpdir(), "spec-open-questions-"));
const validator = path.resolve(".codex/skills/review-spec-completeness-trial/scripts/validate-open-questions.ts");

function writeCatalog(questions: unknown[]): void {
  writeFileSync(path.join(fixtureRoot, "spec-open-questions.yaml"), YAML.stringify({
    schema_version: "spec_open_question_catalog/v1",
    feature_id: "example",
    reviewed_source: {
      manifest: "manifest.yaml",
      source_file: "source/example.pptx",
      reviewed_at: "2026-09-04", coverage: "complete", limitations: []
    },
    review_summary: "Full fixture review",
    questions
  }));
}

function question(id: string): Record<string, unknown> {
  return {
    id,
    gap_origin: "source_gap", depends_on: [],
    generation_gap: {contract: "Deletion scope", test_case: "Expected outcome"},
    recommendation: {answer: null, rationale: null, evidence: [], normative: false, unavailable_reason: "PM decision needed", options: []},
    user_review: {
      summary: "使用者正在管理一首生成的歌曲。",
      question: "按下刪除後會發生什麼事？",
      why_it_matters: "使用者需要避免誤刪歌曲。"
    },
    semantic_key: { surface: "result-card", trigger: "delete", missing_dimension: "confirmation" },
    question: "Does Delete require confirmation?",
    category: "interaction_semantics",
    status: "open",
    review_area: "ui_element",
    priority: "P2",
    source: {
      markdown: "active/slide-001.md",
      image: "active/slide-001.jpg",
      slide: 1,
      anchors: [{ type: "visible_control", value: "Delete" }]
    },
    known_facts: ["Delete is visible."],
    assumptions: [{ statement: "Confirmation may appear.", normative: false }],
    missing_decisions: ["Whether confirmation is required."],
    impact: {
      contract_generation: "blocked",
      test_case_generation: "blocked",
      affected_contract_ids: []
    },
    answer_needed_from: ["product_owner"],
    resolution: null
  };
}

before(() => {
  mkdirSync(path.join(fixtureRoot, "active"), { recursive: true });
  mkdirSync(path.join(fixtureRoot, "source"), { recursive: true });
  for (const file of ["manifest.yaml", "source/example.pptx", "active/slide-001.md", "active/slide-001.jpg", "spec-completeness-review.md", "spec-completeness-review.html"]) {
    writeFileSync(path.join(fixtureRoot, file), "fixture");
  }
});

after(() => rmSync(fixtureRoot, { recursive: true, force: true }));

test("accepts a valid open-question catalog", () => {
  writeCatalog([question("OQ-EXAMPLE-S001-001")]);
  const output = execFileSync(process.execPath, ["--import", "tsx", validator, "--feature-root", fixtureRoot], { encoding: "utf8" });
  assert.match(output, /OK: 1 open-question record/);
});

test("rejects duplicate active semantic keys", () => {
  writeCatalog([question("OQ-EXAMPLE-S001-001"), question("OQ-EXAMPLE-S001-002")]);
  const result = spawnSync(process.execPath, ["--import", "tsx", validator, "--feature-root", fixtureRoot], { encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /duplicates active semantic_key/);
});

test('requires related Word excerpts instead of a full-page preview', () => {
 const q=question('OQ-WORD-001');(q.source as Record<string,unknown>).document='word';writeCatalog([q]);
 const result=spawnSync(process.execPath,['--import','tsx',validator,'--feature-root',fixtureRoot],{encoding:'utf8'});
 assert.notEqual(result.status,0);assert.match(result.stderr,/Word sources require related snippets/);
});
test('accepts a Word verbatim excerpt with original page and label', () => {
 const q=question('OQ-WORD-002');const source=q.source as Record<string,unknown>;source.document='word';source.snippets=[{page:1,label:'REQ-01',excerpt:'Delete is visible.',markdown:'active/slide-001.md'}];
 writeCatalog([q]);const output=execFileSync(process.execPath,['--import','tsx',validator,'--feature-root',fixtureRoot],{encoding:'utf8'});assert.match(output,/OK: 1/);
});
test('rejects cropped images without their original-page provenance', () => {
 const q=question('OQ-WORD-003');const source=q.source as Record<string,unknown>;source.document='word';source.snippets=[{page:1,label:'REQ-01',image:'active/slide-001.jpg'}];
 writeCatalog([q]);const result=spawnSync(process.execPath,['--import','tsx',validator,'--feature-root',fixtureRoot],{encoding:'utf8'});assert.notEqual(result.status,0);assert.match(result.stderr,/require source_image and crop provenance/);
});
