#!/usr/bin/env node
import {diagnosticGaps,diagnosticSummary,type PdrDiagnostics} from './pdr-diagnostics.ts';
import { freshDescriptionGaps } from "./description.ts";
import { freshFilingGaps } from "./qa-filing.ts";
import {defaultLocalizationTitle,type LocalizationEvidence} from "./localization-tags.ts";
import {defaultSideEffectTitle,type VersionComparison} from "./side-effect.ts";
import { newWorkRequested, validateSpecAgentTitle } from "./spec-agent-title.ts";
import childProcess from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createHash } from "node:crypto";
import { parse } from "yaml";

const DEFAULT_MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const DEFAULT_LABEL_SCALE = 4;
const DEFAULT_STROKE_WIDTH = 8;

type AnyRecord = Record<string, unknown>;
type Color = readonly [number, number, number];
type PngImage = {
  height: number;
  rgba: Buffer;
  width: number;
};
type PngChunk = {
  data: Buffer;
  length: number;
  next: number;
  type: string;
};
type EvidenceItem = {
  boxes?: unknown;
  filename?: unknown;
  highlightFilename?: unknown;
  path?: unknown;
  text?: unknown;
};

const EBUG_TARGET_KEYS = [
  "product",
  "productId",
  "project",
  "templateId",
  "version",
  "buildNo",
  "releaseLabel"
];

const CRC32_TABLE = new Uint32Array(256).map((_, index) => {
  let crc = index;
  for (let bit = 0; bit < 8; bit += 1) {
    crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  }
  return crc >>> 0;
});

const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
  6: ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]
};

function usage(): string {
  return `Usage:
  node --import tsx .codex/skills/ebug-creator/scripts/prepare-ebug-materials.ts <config.json>
  node --import tsx .codex/skills/ebug-creator/scripts/prepare-ebug-materials.ts --config-json '<json>'

Config shape:
{
  "outputDir": ".scratch/create-ebug/my-bug",
  "ebugTarget": {
    "product": "MyEdit",
    "productId": "274",
    "project": "(23209)MyEdit 5.7.0 (2026 July)",
    "templateId": "23209",
    "version": "5.7.0",
    "buildNo": "07072225",
    "releaseLabel": "2026 July"
  },
  "featureName": "Cinematics Shorts",
  "verificationContract": {
    "specSource": "test-specs/features/example/feature.yaml",
    "preflightYaml": "test-cases/generated/example/example-suite-preflight.yaml",
    "testCases": [
      {
        "path": "test-cases/generated/example/TC-EXAMPLE-001.yaml",
        "claimIds": ["EXAMPLE-CLAIM-001"],
        "remoteScope": "exact",
        "reason": "Produces the reproduction published in this eBug"
      }
    ]
  },
  "shortDescription": "MyEdit 5.7.0 - [AIAgent] Cinematics Shorts : concise summary",
  "description": "Full eBug Description/Suggestion text",
  "actual": [
    {
      "path": "evidence/.../screenshot.png",
      "filename": "Actual_clear_name.jpg",
      "highlightFilename": "Highlight_clear_name.png",
      "boxes": [
        { "x": 780, "y": 115, "width": 370, "height": 260, "label": "RETURNS 404" }
      ]
    }
  ],
  "spec": [
    { "path": "test-specs/.../slide.jpg", "filename": "Spec_expected.jpg" },
    { "text": "Expected behavior text", "filename": "Spec_source_expected.txt" }
  ],
  "fixture": [
    { "path": "test-cases/.../fixtures/input.webp", "filename": "Fixture_reproduction_input.webp" }
  ],
  "maxAttachmentBytes": 5242880
}`;
}

function asRecord(value: unknown): AnyRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as AnyRecord) : {};
}

function arrayValue(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function requireString(record: AnyRecord, key: string): string {
  const value = typeof record[key] === "string" ? record[key].trim() : "";
  if (!value) throw new Error(`${key} is required`);
  return value;
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function requireEbugTarget(config: AnyRecord): AnyRecord {
  const record = asRecord(config.ebugTarget);
  const values: AnyRecord = {};
  for (const key of EBUG_TARGET_KEYS) {
    const value = typeof record[key] === "string" ? record[key].trim() : "";
    if (!value && key === "releaseLabel") { values[key] = "Not captured"; continue; }
    if (!value) throw new Error(`ebugTarget.${key} is required`);
    if (value) values[key] = value;
  }
  return values;
}



function normalizeVerificationContract(value: unknown): AnyRecord | undefined {
  const contract = asRecord(value);
  if (!Object.keys(contract).length) return undefined;
  const specSource = requireString(contract, "specSource");
  const preflightYaml = requireString(contract, "preflightYaml");
  for (const [key, filePath] of [["specSource", specSource], ["preflightYaml", preflightYaml]]) {
    if (path.isAbsolute(filePath) || filePath.split(/[\\/]/).includes("..")) {
      throw new Error(`verificationContract.${key} must be a safe repository-relative path`);
    }
    ensureFile(path.resolve(filePath));
  }
  const cases = arrayValue(contract.testCases).map((rawCase, index) => {
    const item = asRecord(rawCase);
    const testCasePath = requireString(item, "path");
    if (path.isAbsolute(testCasePath) || testCasePath.split(/[\\/]/).includes("..")) {
      throw new Error(`verificationContract.testCases[${index}].path must be repository-relative`);
    }
    ensureFile(path.resolve(testCasePath));
    const claimIds = arrayValue(item.claimIds).map(stringValue).filter(Boolean);
    if (!claimIds.length) throw new Error(`verificationContract.testCases[${index}].claimIds is required`);
    const remoteScope = stringValue(item.remoteScope) || "exact";
    if (remoteScope !== "exact" && remoteScope !== "related_only") {
      throw new Error(`verificationContract.testCases[${index}].remoteScope must be exact or related_only`);
    }
    const yaml = asRecord(parse(fs.readFileSync(testCasePath, "utf8")));
    const declaredClaims = new Set(
      arrayValue(yaml.claims).map((claim) => stringValue(asRecord(claim).id)).filter(Boolean)
    );
    for (const claimId of claimIds) {
      if (!declaredClaims.has(claimId)) throw new Error(`${claimId} is not declared by ${testCasePath}`);
    }
    return {
      path: testCasePath,
      claimIds,
      remoteScope,
      reason: requireString(item, "reason")
    };
  });
  if (!cases.length) throw new Error("verificationContract.testCases is required");
  if (!cases.some((item) => item.remoteScope === "exact")) {
    throw new Error("verificationContract requires at least one exact remote-scope Test Case");
  }
  const normalized: AnyRecord = { specSource, preflightYaml, testCases: cases };
  for (const key of ["collectionProfile", "executionProfile", "actionAuthorizations"]) {
    if (Object.keys(asRecord(contract[key])).length) normalized[key] = contract[key];
  }
  return normalized;
}

function readableFilename(value: unknown, fallback: string): string {
  const raw = (typeof value === "string" && value.trim()) || fallback;
  return raw.replace(/[\\/]/g, "_").replace(/[^A-Za-z0-9._-]/g, "_");
}

function fileStem(filePath: string): string {
  return path.basename(filePath).replace(/\.[^.]+$/, "");
}

function ensureFile(filePath: string): void {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    throw new Error(`File not found: ${filePath}`);
  }
}

function ensureAttachmentSize(filePath: string, maxAttachmentBytes: number): number {
  const size = fs.statSync(filePath).size;
  if (size > maxAttachmentBytes) {
    throw new Error(`${path.basename(filePath)} is ${size} bytes and exceeds the per-file limit of ${maxAttachmentBytes} bytes`);
  }
  return size;
}

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC32_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function readChunk(buffer: Buffer, offset: number): PngChunk {
  const length = buffer.readUInt32BE(offset);
  const type = buffer.toString("ascii", offset + 4, offset + 8);
  const data = buffer.subarray(offset + 8, offset + 8 + length);
  return { data, length, next: offset + 12 + length, type };
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePng(filePath: string): PngImage {
  const buffer = fs.readFileSync(filePath);
  if (buffer.toString("hex", 0, 8) !== "89504e470d0a1a0a") {
    throw new Error(`Not a PNG file: ${filePath}`);
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idats: Buffer[] = [];

  while (offset < buffer.length) {
    const chunk = readChunk(buffer, offset);
    offset = chunk.next;
    if (chunk.type === "IHDR") {
      width = chunk.data.readUInt32BE(0);
      height = chunk.data.readUInt32BE(4);
      bitDepth = chunk.data[8];
      colorType = chunk.data[9];
      interlace = chunk.data[12];
    } else if (chunk.type === "IDAT") {
      idats.push(chunk.data);
    } else if (chunk.type === "IEND") {
      break;
    }
  }

  if (bitDepth !== 8 || interlace !== 0 || ![2, 6].includes(colorType)) {
    throw new Error(`Unsupported PNG format: bitDepth=${bitDepth} colorType=${colorType} interlace=${interlace}`);
  }

  if (width <= 0 || height <= 0 || !Number.isSafeInteger(width * height) || width * height > 100000000) throw new Error("Invalid/oversized PNG dimensions");
  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const raw = zlib.inflateSync(Buffer.concat(idats));
  if (raw.length !== height * (stride + 1)) throw new Error("Incomplete PNG scanlines; do not synthesize missing evidence pixels");
  const reconstructed = Buffer.alloc(height * stride);
  let sourceOffset = 0;

  for (let y = 0; y < height; y += 1) {
    const filter = raw[sourceOffset];
    sourceOffset += 1;
    const rowStart = y * stride;
    const previousRowStart = (y - 1) * stride;

    for (let x = 0; x < stride; x += 1) {
      const value = raw[sourceOffset];
      sourceOffset += 1;
      const left = x >= channels ? reconstructed[rowStart + x - channels] : 0;
      const up = y > 0 ? reconstructed[previousRowStart + x] : 0;
      const upLeft = y > 0 && x >= channels ? reconstructed[previousRowStart + x - channels] : 0;
      let output: number;
      if (filter === 0) output = value;
      else if (filter === 1) output = (value + left) & 255;
      else if (filter === 2) output = (value + up) & 255;
      else if (filter === 3) output = (value + Math.floor((left + up) / 2)) & 255;
      else if (filter === 4) output = (value + paeth(left, up, upLeft)) & 255;
      else throw new Error(`Unsupported PNG row filter: ${filter}`);
      reconstructed[rowStart + x] = output;
    }
  }

  const rgba = Buffer.alloc(width * height * 4);
  for (let input = 0, output = 0; input < reconstructed.length; input += channels, output += 4) {
    rgba[output] = reconstructed[input];
    rgba[output + 1] = reconstructed[input + 1];
    rgba[output + 2] = reconstructed[input + 2];
    rgba[output + 3] = colorType === 6 ? reconstructed[input + 3] : 255;
  }
  return { height, rgba, width };
}

function makeChunk(type: string, data: Buffer): Buffer {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(image: PngImage, filePath: string): void {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(image.width, 0);
  ihdr.writeUInt32BE(image.height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(image.height * (1 + image.width * 4));
  for (let y = 0; y < image.height; y += 1) {
    const rowOutput = y * (1 + image.width * 4);
    raw[rowOutput] = 0;
    image.rgba.copy(raw, rowOutput + 1, y * image.width * 4, (y + 1) * image.width * 4);
  }

  fs.writeFileSync(
    filePath,
    Buffer.concat([
      Buffer.from("89504e470d0a1a0a", "hex"),
      makeChunk("IHDR", ihdr),
      makeChunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
      makeChunk("IEND", Buffer.alloc(0))
    ])
  );
}

function blendPixel(image: PngImage, x: number, y: number, color: Color, alpha = 1): void {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return;
  const index = (Math.floor(y) * image.width + Math.floor(x)) * 4;
  image.rgba[index] = Math.round(color[0] * alpha + image.rgba[index] * (1 - alpha));
  image.rgba[index + 1] = Math.round(color[1] * alpha + image.rgba[index + 1] * (1 - alpha));
  image.rgba[index + 2] = Math.round(color[2] * alpha + image.rgba[index + 2] * (1 - alpha));
  image.rgba[index + 3] = 255;
}

function fillRect(
  image: PngImage,
  x: number,
  y: number,
  width: number,
  height: number,
  color: Color,
  alpha = 1
): void {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(image.width, Math.ceil(x + width));
  const y1 = Math.min(image.height, Math.ceil(y + height));
  for (let yy = y0; yy < y1; yy += 1) {
    for (let xx = x0; xx < x1; xx += 1) {
      blendPixel(image, xx, yy, color, alpha);
    }
  }
}

function strokeRect(
  image: PngImage,
  x: number,
  y: number,
  width: number,
  height: number,
  color: Color,
  thickness = DEFAULT_STROKE_WIDTH
): void {
  fillRect(image, x, y, width, thickness, color, 1);
  fillRect(image, x, y + height - thickness, width, thickness, color, 1);
  fillRect(image, x, y, thickness, height, color, 1);
  fillRect(image, x + width - thickness, y, thickness, height, color, 1);
}

function drawText(image: PngImage, text: string, x: number, y: number, scale: number, color: Color): void {
  let cursorX = x;
  for (const character of text.toUpperCase()) {
    const glyph = FONT[character as keyof typeof FONT] || FONT[" "];
    for (let gy = 0; gy < glyph.length; gy += 1) {
      for (let gx = 0; gx < 5; gx += 1) {
        if (glyph[gy][gx] === "1") {
          fillRect(image, cursorX + gx * scale, y + gy * scale, scale, scale, color, 1);
        }
      }
    }
    cursorX += 6 * scale;
  }
}

function addLabel(image: PngImage, text: string, x: number, y: number, scale = DEFAULT_LABEL_SCALE): void {
  const safeText = String(text || "").toUpperCase();
  const width = Math.min(image.width - x - 20, safeText.length * 6 * scale + 30);
  const height = scale * 11 + 14;
  fillRect(image, x, y, width, height, [16, 24, 39], 0.95);
  strokeRect(image, x, y, width, height, [255, 204, 0], Math.max(3, Math.floor(scale)));
  const maxChars = Math.floor((width - 30) / (6 * scale));
  drawText(image, safeText.slice(0, maxChars), x + 15, y + 15, scale, [255, 255, 255]);
}

function convertToPng(sourcePath: string, targetPath: string): void {
  if (fs.readFileSync(sourcePath).toString("hex", 0, 8) === "89504e470d0a1a0a") {
    fs.copyFileSync(sourcePath, targetPath);
    return;
  }
  if (process.platform === "darwin") {
    childProcess.execFileSync("/usr/bin/sips", ["-s", "format", "png", sourcePath, "--out", targetPath], {
      stdio: "ignore"
    });
    return;
  }
  childProcess.execFileSync("ffmpeg", ["-y", "-i", sourcePath, "-frames:v", "1", targetPath], {
    stdio: "ignore"
  });
}

function annotateImage(sourcePath: string, targetPath: string, boxes: unknown[], tempDir: string): void {
  const convertedPath = path.join(tempDir, `${fileStem(targetPath)}.png`);
  convertToPng(sourcePath, convertedPath);
  const image = decodePng(convertedPath);
  for (const rawBox of boxes) {
    const box = asRecord(rawBox);
    const x = Number(box.x);
    const y = Number(box.y);
    const width = Number(box.width ?? box.w);
    const height = Number(box.height ?? box.h);
    if (![x, y, width, height].every(Number.isFinite) || x < 0 || y < 0 || width <= 0 || height <= 0 || x + width > image.width || y + height > image.height) {
      throw new Error(`Invalid highlight box for ${sourcePath}`);
    }
    fillRect(image, x, y, width, height, [255, 214, 10], 0.1);
    strokeRect(image, x, y, width, height, [255, 45, 45], Number(box.strokeWidth) || DEFAULT_STROKE_WIDTH);
    const labelY = y > 68 ? y - 66 : y + height + 14;
    addLabel(image, String(box.label || "HIGHLIGHT"), x, labelY, Number(box.labelScale) || DEFAULT_LABEL_SCALE);
  }
  encodePng(image, targetPath);
}

function writeTextItem(item: EvidenceItem, outputDir: string, fallbackFilename: string): string {
  const filename = readableFilename(item.filename, fallbackFilename);
  const finalName = filename.toLowerCase().endsWith(".txt") ? filename : `${filename}.txt`;
  const target = path.join(outputDir, finalName);
  fs.writeFileSync(target, String(item.text), "utf8");
  return target;
}

function copyPathItem(item: EvidenceItem, outputDir: string, fallbackFilename: string): string {
  const source = path.resolve(requireString(asRecord(item), "path"));
  ensureFile(source);
  const target = path.join(outputDir, readableFilename(item.filename, fallbackFilename || path.basename(source)));
  fs.copyFileSync(source, target);
  return target;
}

function loadConfig(): unknown {
  const [first, second] = process.argv.slice(2);
  if (!first || first === "--help" || first === "-h") {
    process.stdout.write(`${usage()}\n`);
    process.exit(first ? 0 : 1);
  }
  if (first === "--config-json") {
    if (!second) throw new Error("--config-json requires a JSON string");
    return JSON.parse(second);
  }
  return JSON.parse(fs.readFileSync(first, "utf8"));
}

function main(): void {
  const config = asRecord(loadConfig());
  const outputDir = path.resolve(requireString(config, "outputDir"));
  const ebugTarget = requireEbugTarget(config);
  const featureName = requireString(config, "featureName");

  const freshQa = newWorkRequested(config.newWork) && stringValue(config.source) !== "rd-pm";
  const originalTitle = requireString(config, "shortDescription");
  const comparisonTitle = freshQa ? defaultSideEffectTitle(originalTitle,{source:stringValue(config.source),fullBuild:stringValue(config.fullBuild),versionComparison:config.versionComparison as VersionComparison|undefined}) : originalTitle;
  const shortDescription = freshQa ? defaultLocalizationTitle(comparisonTitle,{source:stringValue(config.source),localization:config.localization as LocalizationEvidence|undefined}) : comparisonTitle;
  requireString(config, "description");
  const description = config.description as string;
  const verificationContract = normalizeVerificationContract(config.verificationContract);
  const shortDescriptionPrefix = validateSpecAgentTitle(shortDescription, { product: stringValue(ebugTarget.product), project: stringValue(ebugTarget.project), version: stringValue(ebugTarget.version), originPolicy: config.originPolicy as Parameters<typeof validateSpecAgentTitle>[1]['originPolicy'], source: stringValue(config.source) || undefined });
  if (freshQa) {
    const draft = {disposition:"draft",localization:config.localization as LocalizationEvidence|undefined,versionComparison:config.versionComparison as VersionComparison|undefined,source:stringValue(config.source),originPolicy:config.originPolicy as Parameters<typeof validateSpecAgentTitle>[1]['originPolicy'],title:shortDescription,description,filingChecks:config.filingChecks as Parameters<typeof freshDescriptionGaps>[0]["filingChecks"],fullBuild:stringValue(config.fullBuild),target:{product:stringValue(ebugTarget.product),version:stringValue(ebugTarget.version)}};
    const gaps = [...freshDescriptionGaps(draft), ...freshFilingGaps(draft)];
    if (gaps.length) throw new Error(gaps.join("; "));
  }
  // Reserve server-visible filenames globally before any cleanup or output writes.
  const planned = new Set<string>();
  const reserve = (name: string): void => {
    if (name === "." || name === ".." || planned.has(name.toLowerCase())) throw new Error(`Duplicate/invalid attachment filename: ${name}`);
    planned.add(name.toLowerCase());
  };
  for (const [index, raw] of arrayValue(config.actual).entries()) {
    const item = asRecord(raw); const source = path.resolve(requireString(item, "path")); ensureFile(source);
    reserve(readableFilename(item.filename, `Actual_${index + 1}_${path.basename(source)}`));
    const name = readableFilename(item.highlightFilename, `Highlight_${index + 1}_${fileStem(source)}.png`);
    reserve(name.toLowerCase().endsWith(".png") ? name : `${name}.png`);
  }
  for (const [index, raw] of arrayValue(config.spec).entries()) {
    const item = asRecord(raw);
    if (typeof item.text === "string" && item.text.trim()) {
      const name = readableFilename(item.filename, `Spec_source_${index + 1}.txt`); reserve(name.toLowerCase().endsWith(".txt") ? name : `${name}.txt`);
    } else { const source = path.resolve(requireString(item, "path")); ensureFile(source); reserve(readableFilename(item.filename, `Spec_${index + 1}_${path.basename(source)}`)); }
  }
  for (const [index, raw] of arrayValue(config.fixture).entries()) {
    const item = asRecord(raw), source = path.resolve(requireString(item, "path")); ensureFile(source);
    reserve(readableFilename(item.filename, `Fixture_${index + 1}_${path.basename(source)}`));
  }
  const clean = config.clean === true;
  if (fs.existsSync(outputDir) && fs.readdirSync(outputDir).length) {
    const oldPath = path.join(outputDir, "manifest.json");
    const owned = fs.existsSync(oldPath) ? asRecord(JSON.parse(fs.readFileSync(oldPath, "utf8"))) : {};
    if (!clean || owned.preparedBy !== "ebug-creator" || owned.ebug) throw new Error("Use a new outputDir; cleanup requires an explicitly selected owned unpublished preparation");
    const inputs = [...arrayValue(config.actual), ...arrayValue(config.spec), ...arrayValue(config.fixture)]
      .map(item => stringValue(asRecord(item).path)).filter(Boolean);
    if (inputs.some(file => { const rel = path.relative(outputDir, path.resolve(file)); return rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel); })) throw new Error("Cannot clean a preparation containing source inputs");
  }
  const maxAttachmentBytes = config.maxAttachmentBytes === undefined ? DEFAULT_MAX_ATTACHMENT_BYTES : Number(config.maxAttachmentBytes);
  if (!Number.isSafeInteger(maxAttachmentBytes) || maxAttachmentBytes <= 0) throw new Error("maxAttachmentBytes must be a positive safe integer");

  if (clean && fs.existsSync(outputDir)) fs.rmSync(outputDir, { recursive: true, force: true });

  const expandedDir = path.join(outputDir, "expanded");
  const tempDir = path.join(outputDir, "tmp");
  const actualDir = path.join(expandedDir, "actual");
  const fixtureDir = path.join(expandedDir, "fixture");
  const highlightDir = path.join(expandedDir, "highlight");
  const specDir = path.join(expandedDir, "spec");
  for (const dir of [actualDir, fixtureDir, highlightDir, specDir, tempDir]) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const actualFiles: string[] = [];
  const fixtureFiles: string[] = [];
  const highlightFiles: string[] = [];
  const specFiles: string[] = [];

  for (const [index, rawItem] of arrayValue(config.actual).entries()) {
    const item = asRecord(rawItem) as EvidenceItem;
    const source = path.resolve(requireString(item, "path"));
    ensureFile(source);
    const actualFile = copyPathItem(item, actualDir, `Actual_${index + 1}_${path.basename(source)}`);
    actualFiles.push(actualFile);

    const boxes = arrayValue(item.boxes);
    if (!boxes.length) throw new Error(`actual[${index}].boxes is required to create highlight evidence`);
    const highlightFilename = readableFilename(
      item.highlightFilename,
      `Highlight_${index + 1}_${fileStem(source)}.png`
    );
    const highlightFile = path.join(highlightDir, highlightFilename.toLowerCase().endsWith(".png")
      ? highlightFilename
      : `${highlightFilename}.png`);
    annotateImage(source, highlightFile, boxes, tempDir);
    highlightFiles.push(highlightFile);
  }

  if (!actualFiles.length) throw new Error("actual evidence is required");
  if (!highlightFiles.length) throw new Error("highlight evidence is required");

  for (const [index, rawItem] of arrayValue(config.spec).entries()) {
    const item = asRecord(rawItem) as EvidenceItem;
    if (typeof item.text === "string" && item.text.trim()) {
      specFiles.push(writeTextItem(item, specDir, `Spec_source_${index + 1}.txt`));
    } else {
      specFiles.push(copyPathItem(item, specDir, `Spec_${index + 1}_${path.basename(String(item.path || "source"))}`));
    }
  }
  if (!specFiles.length) throw new Error("spec evidence is required");

  for (const [index, rawItem] of arrayValue(config.fixture).entries()) {
    const item = asRecord(rawItem) as EvidenceItem;
    const source = path.resolve(requireString(item, "path"));
    ensureFile(source);
    fixtureFiles.push(copyPathItem(item, fixtureDir, `Fixture_${index + 1}_${path.basename(source)}`));
  }

  const diagnosticFiles=arrayValue(config.diagnostic).map(raw=>{
    const item=asRecord(raw) as EvidenceItem;
    const dir=path.join(expandedDir,'diagnostic');fs.mkdirSync(dir,{recursive:true});
    return copyPathItem(item,dir,path.basename(requireString(item,'path')));
  });
  const pdrDiagnostics=config.pdrDiagnostics as PdrDiagnostics|undefined;
  // Resolve declared source paths to their staged copies, keeping collected evidence unchanged.
  if(pdrDiagnostics)for(const item of [pdrDiagnostics.userLog,pdrDiagnostics.crashDump]){
    if(item?.status==='attached'&&item.path){const index=arrayValue(config.diagnostic).findIndex(raw=>path.resolve(String(asRecord(raw).path))===path.resolve(item.path!));if(index>=0)item.path=diagnosticFiles[index];}
  }
  const uploadFiles = [
    ...diagnosticFiles.map(filePath=>({group:"diagnostic",path:filePath})),
    ...highlightFiles.map((filePath) => ({ group: "highlight", path: filePath })),
    ...specFiles.map((filePath) => ({ group: "spec", path: filePath })),
    ...actualFiles.map((filePath) => ({ group: "actual", path: filePath })),
    ...fixtureFiles.map((filePath) => ({ group: "fixture", path: filePath }))
  ];
  const attachmentSizes = uploadFiles.map((item) => ({
    group: item.group,
    path: item.path,
    bytes: ensureAttachmentSize(item.path, maxAttachmentBytes),
    sha256: createHash("sha256").update(fs.readFileSync(item.path)).digest("hex")
  }));

  const pdr=ebugTarget.product==='PowerDirector'&&config.source!=='rd-pm';
  const pdrDiagnosticGaps=pdr?diagnosticGaps(pdrDiagnostics,stringValue(config.fullBuild),uploadFiles,process.cwd()):[];
  fs.writeFileSync(
    path.join(outputDir, "ebug-draft.md"),
    `Short Description:\n${shortDescription}\n\nDescription/Suggestion:\n${description}\n${pdr?`\n## PDR Diagnostics (local review metadata)\n${diagnosticSummary(pdrDiagnostics)}\n${pdrDiagnosticGaps.join("\n")}\n`:""}`,
    "utf8"
  );

  const manifest = {
    ...(config.originPolicy ? {originPolicy:config.originPolicy} : {}),
    ...(config.versionComparison ? {versionComparison:config.versionComparison,fullBuild:stringValue(config.fullBuild)} : {}),
    ...(config.localization ? {localization:config.localization} : {}),
    preparedBy: "ebug-creator",
    ...(pdr?{fullBuild:stringValue(config.fullBuild),pdrDiagnostics,pdrDiagnosticGaps}:{}),
    ebugTarget,
    featureName,
    ...(freshQa ? {qaFilingPolicy:"rd-fields-unset-v1",priorityRdRequired:"N/A"} : {}),
    ...(stringValue(config.source) ? { source: stringValue(config.source) } : {}),
    ...(verificationContract ? { verificationContract } : {}),
    ...(Object.keys(asRecord(config.severityAssessment)).length ? { severityAssessment: config.severityAssessment } : {}),
    ...(stringValue(config.severity) ? { severity: stringValue(config.severity) } : {}),
    shortDescriptionPrefix,
    shortDescription,
    description,
    uploadFiles,
    attachmentSizes,
    maxAttachmentBytes,
    expanded: {
      actual: actualDir,
      fixture: fixtureDir,
      highlight: highlightDir,
      spec: specDir
    },
    counts: {
      actual: actualFiles.length,
      fixture: fixtureFiles.length,
      highlight: highlightFiles.length,
      spec: specFiles.length
    }
  };
  fs.writeFileSync(path.join(outputDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  fs.rmSync(tempDir, { recursive: true, force: true });
  process.stdout.write(`${JSON.stringify({ outputDir, ...manifest }, null, 2)}\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.stderr.write(`${usage()}\n`);
  process.exit(1);
}
