#!/usr/bin/env node
import {readinessErrors} from './source-readiness.ts';
import {isWord, snippetErrors} from './pm-source.ts';
import {loadSupplements} from './review-supplements.ts';
import {sourceAnswerReviewErrors} from './source-answer-review.ts';

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import YAML from "yaml";

type YamlMap = Record<string, unknown>;

const categories = new Set([
  "interaction_semantics", "state_transition", "validation", "error_handling", "recovery",
  "persistence", "permission_or_entitlement", "boundary_condition", "user_journey",
  "content_or_copy", "external_dependency"
]);
const statuses = new Set(["open", "awaiting_product", "awaiting_design", "awaiting_observation", "deferred", "resolved", "obsolete"]);
const priorities = new Set(["P1", "P2", "P3"]);
const reviewAreas = new Set(["user_journey", "ui_element", "error_or_edge_case", "other_user_behavior"]);
const impacts = new Set(["blocked", "partial", "none"]);
const dispositions = new Set(["create_contract", "update_contract", "classify_not_testable", "classify_limitation", "no_product_requirement", "duplicate"]);

function arg(name: string): string | null {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] ?? null : null;
}

function map(value: unknown): YamlMap | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as YamlMap : null;
}

function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

const featureRootArg = arg("--feature-root");
if (!featureRootArg) {
  console.error("--feature-root is required");
  process.exit(1);
}

const featureRoot = path.resolve(featureRootArg);
const catalogPath = path.join(featureRoot, "spec-open-questions.yaml");
const errors: string[] = [];
const warnings: string[] = [];

if (!existsSync(catalogPath)) {
  console.error(`missing ${catalogPath}`);
  process.exit(1);
}

const parsed = map(YAML.parse(readFileSync(catalogPath, "utf8")));
if (!parsed) {
  console.error(`${catalogPath} must contain a YAML object`);
  process.exit(1);
}

if(process.argv.includes('--preliminary')){const errors=readinessErrors(parsed,true);for(const e of errors)console.error(e);console.log('Preliminary structure only; formal review not certified.');process.exit(errors.length?1:0);}

if (parsed.schema_version !== "spec_open_question_catalog/v1") errors.push("schema_version must be spec_open_question_catalog/v1");
if (!nonEmpty(parsed.feature_id)) errors.push("feature_id is required");

const reviewedSource = map(parsed.reviewed_source);
errors.push(...sourceAnswerReviewErrors(parsed,featureRoot));
if ((parsed.reviewed_source as any)?.source_answer_review?.schema_version==='source_answer_review/v2'&&!process.argv.includes('--legacy-presentation-only')&&!(parsed.reviewed_source as any)?.readiness)errors.push('Formal readiness metadata is required; use --legacy-presentation-only for historical validation');
if (!reviewedSource) errors.push("reviewed_source must be an object");
else {
  if (!nonEmpty(reviewedSource.manifest)) errors.push("reviewed_source.manifest is required");
  else if (!existsSync(path.join(featureRoot, reviewedSource.manifest))) errors.push(`reviewed_source.manifest does not exist: ${reviewedSource.manifest}`);
  if (!nonEmpty(reviewedSource.source_file)) errors.push("reviewed_source.source_file is required");
  else if (!existsSync(path.join(featureRoot, reviewedSource.source_file))) errors.push(`reviewed_source.source_file does not exist: ${reviewedSource.source_file}`);
  if (!nonEmpty(reviewedSource.reviewed_at)) errors.push("reviewed_source.reviewed_at is required");
}

const contractIds = new Set<string>();
for (const filename of ["testable-contracts.yaml", "not-testable-contracts.yaml", "limitation-to-testable-contracts.yaml", "human-testable-contracts.yaml"]) {
  const contractPath = path.join(featureRoot, filename);
  if (!existsSync(contractPath)) continue;
  const document = map(YAML.parse(readFileSync(contractPath, "utf8")));
  for (const item of list(document?.contracts)) {
    const contract = map(item);
    if (nonEmpty(contract?.id)) contractIds.add(contract.id);
  }
}

const ids = new Set<string>();
const semanticKeys = new Set<string>();
const questions = list(parsed.questions);
if (!Array.isArray(parsed.questions)) errors.push("questions must be an array");

questions.forEach((item, index) => {
  const question = map(item);
  const label = `questions[${index}]`;
  if (!question) {
    errors.push(`${label} must be an object`);
    return;
  }

  const id = nonEmpty(question.id) ? question.id : "";
  if (!id) errors.push(`${label}.id is required`);
  else if (ids.has(id)) errors.push(`duplicate question id: ${id}`);
  else ids.add(id);

  if (!nonEmpty(question.question)) errors.push(`${label}.question is required`);
  const userReview = map(question.user_review);
  if (!userReview || !nonEmpty(userReview.summary) || !nonEmpty(userReview.question) || !nonEmpty(userReview.why_it_matters)) {
    errors.push(`${label}.user_review requires summary, question, and why_it_matters`);
  }
  if (!categories.has(String(question.category))) errors.push(`${label}.category is invalid: ${String(question.category)}`);
  if (!reviewAreas.has(String(question.review_area))) errors.push(`${label}.review_area is invalid: ${String(question.review_area)}`);
  if (!statuses.has(String(question.status))) errors.push(`${label}.status is invalid: ${String(question.status)}`);
  if (!priorities.has(String(question.priority))) errors.push(`${label}.priority is invalid: ${String(question.priority)}`);

  const semanticKey = map(question.semantic_key);
  if (!semanticKey || !nonEmpty(semanticKey.surface) || !nonEmpty(semanticKey.trigger) || !nonEmpty(semanticKey.missing_dimension)) {
    errors.push(`${label}.semantic_key requires surface, trigger, and missing_dimension`);
  } else {
    const normalized = [semanticKey.surface, semanticKey.trigger, semanticKey.missing_dimension].map((value) => String(value).trim().toLowerCase()).join("|");
    if (semanticKeys.has(normalized) && !["resolved", "obsolete"].includes(String(question.status))) errors.push(`${label} duplicates active semantic_key ${normalized}`);
    else if (!["resolved", "obsolete"].includes(String(question.status))) semanticKeys.add(normalized);
  }

  const source = map(question.source);
  if (!source) errors.push(`${label}.source must be an object`);
  else {
    for (const key of ["markdown", "image"] as const) {
      if (!nonEmpty(source[key])) errors.push(`${label}.source.${key} is required`);
      else if (!existsSync(path.join(featureRoot, source[key]))) errors.push(`${label}.source.${key} does not exist: ${source[key]}`);
    }
    if (!Number.isInteger(source.slide) || Number(source.slide) < 1) errors.push(`${label}.source.slide must be a positive integer`);
    if (list(source.anchors).length === 0) errors.push(`${label}.source.anchors must not be empty`);
  }

  if (list(question.known_facts).length === 0) errors.push(`${label}.known_facts must not be empty`);
  if (list(question.missing_decisions).length === 0) errors.push(`${label}.missing_decisions must not be empty`);
  if (list(question.answer_needed_from).length === 0) errors.push(`${label}.answer_needed_from must not be empty`);

  list(question.assumptions).forEach((value, assumptionIndex) => {
    const assumption = map(value);
    if (!assumption || assumption.normative !== false) errors.push(`${label}.assumptions[${assumptionIndex}].normative must be false`);
  });

  const impact = map(question.impact);
  if (!impact) errors.push(`${label}.impact must be an object`);
  else {
    if (!impacts.has(String(impact.contract_generation))) errors.push(`${label}.impact.contract_generation is invalid`);
    if (!impacts.has(String(impact.test_case_generation))) errors.push(`${label}.impact.test_case_generation is invalid`);
    for (const contractId of list(impact.affected_contract_ids)) {
      if (!nonEmpty(contractId)) errors.push(`${label}.impact.affected_contract_ids contains an invalid id`);
      else if (!contractIds.has(contractId)) warnings.push(`${label} references unknown affected contract id ${contractId}`);
    }
  }

  const resolution = map(question.resolution);
  if (question.status === "resolved") {
    if (!resolution) errors.push(`${label}.resolution is required when status is resolved`);
    else {
      if (!nonEmpty(resolution.answered_at) || !nonEmpty(resolution.answer)) errors.push(`${label}.resolution requires answered_at and answer`);
      if (list(resolution.evidence).length === 0) errors.push(`${label}.resolution.evidence must not be empty`);
      for (const evidence of list(resolution.evidence)) {
        if (!nonEmpty(evidence) || !existsSync(path.join(featureRoot, evidence))) errors.push(`${label}.resolution evidence does not exist: ${String(evidence)}`);
      }
      if (!dispositions.has(String(resolution.disposition))) errors.push(`${label}.resolution.disposition is invalid`);
      for (const contractId of list(resolution.resulting_contract_ids)) {
        if (!nonEmpty(contractId) || !contractIds.has(contractId)) errors.push(`${label}.resolution references missing resulting contract id ${String(contractId)}`);
      }
    }
  } else if (question.resolution !== null && question.resolution !== undefined) {
    errors.push(`${label}.resolution must be null unless status is resolved`);
  }
});

if (!['complete','partial'].includes(String(reviewedSource?.coverage))) errors.push('reviewed_source.coverage is required');
if (!Array.isArray(reviewedSource?.limitations)) errors.push('reviewed_source.limitations must be an array');
if (!nonEmpty(parsed.review_summary)) errors.push('review_summary is required');
const dependencies = new Map<string, string[]>();
questions.forEach((item,index) => {
  const q=map(item); if (!q) return;
  const label='questions['+index+']';
  const pm=map(q.pm_review);
  if (q.pm_review!=null && (!nonEmpty(pm?.title)||!nonEmpty(pm?.answer_requested))) errors.push(label+'.pm_review requires title and answer_requested');
  const src=map(q.source);
  if(src) for(const sourceItem of [src,...list(src.related_sources).map(map).filter(Boolean)]) {
    if(!sourceItem)continue;
    const snippets=list(sourceItem.snippets);
    if(isWord(sourceItem)&&!snippets.length && (sourceItem===src || !list(src.snippets).some(v=>map(v)?.page===sourceItem.slide)))errors.push(label+' Word sources require related snippets; whole-page fallback is disabled');
    snippets.forEach((s,i)=>snippetErrors(featureRoot,map(s)??{}).forEach(error=>errors.push(label+'.source.snippets['+i+']: '+error)));
  }

  if (!['source_gap','source_conflict','journey_derived'].includes(String(q.gap_origin))) errors.push(label+'.gap_origin is invalid');
  if (q.gap_origin==='journey_derived' && !nonEmpty(q.journey_basis)) errors.push(label+'.journey_basis is required');
  if (!Array.isArray(q.depends_on)) errors.push(label+'.depends_on must be an array');
  const deps=list(q.depends_on).map(String); dependencies.set(String(q.id),deps);
  for (const d of deps) if (!ids.has(d) || d===q.id) errors.push(label+' has invalid dependency '+d);
  const g=map(q.generation_gap);
  if (!nonEmpty(g?.contract) || !nonEmpty(g?.test_case)) errors.push(label+'.generation_gap requires contract and test_case');
  const r=map(q.recommendation);
  if (!r || r.normative!==false) errors.push(label+'.recommendation must be non-normative');
  if (r?.answer!=null) {
    if (!nonEmpty(r.answer) || !nonEmpty(r.rationale) || !list(r.evidence).length || !list(r.evidence).every(nonEmpty) || r.unavailable_reason!=null) errors.push(label+' recommendation needs answer, rationale and evidence');
  } else if (!nonEmpty(r?.unavailable_reason) || r?.rationale!=null || list(r?.evidence).length) errors.push(label+' needs a reason for no recommendation');
  if (!Array.isArray(r?.options)) errors.push(label+'.recommendation.options must be an array');
  for (const o of list(r?.options).map(map)) if (!nonEmpty(o?.answer) || !nonEmpty(o?.tradeoff)) errors.push(label+' option needs answer and tradeoff');
});
const visiting=new Set<string>(), visited=new Set<string>();
function visit(id:string):void {
  if (visiting.has(id)) { errors.push('dependency cycle at '+id); return; }
  if (visited.has(id)) return;
  visiting.add(id); for (const d of dependencies.get(id) ?? []) visit(d);
  visiting.delete(id); visited.add(id);
}
for (const id of dependencies.keys()) visit(id);

const supplements=loadSupplements(featureRoot,parsed);
errors.push(...supplements.errors);warnings.push(...supplements.warnings);

const reviewPath = path.join(featureRoot, "spec-completeness-review.md");
if (!existsSync(reviewPath)) errors.push("spec-completeness-review.md is missing");
const htmlReviewPath = path.join(featureRoot, "spec-completeness-review.html");
if (!existsSync(htmlReviewPath)) errors.push("spec-completeness-review.html is missing; run render-spec-completeness-review.ts");

if (errors.length) {
  console.error(`Found ${errors.length} open-question validation error(s):`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
if (warnings.length) {
  console.warn(`Found ${warnings.length} non-blocking warning(s):`);
  warnings.forEach((warning) => console.warn(`- ${warning}`));
}
console.log(`OK: ${questions.length} open-question record(s), ${contractIds.size} known contract id(s)`);
