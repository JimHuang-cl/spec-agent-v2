// PNG annotation primitives adapted from the repository create-ebug material helper.
// This standalone helper never rewrites source evidence or deletes an output directory.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { pathToFileURL } from "node:url";
const DEFAULT_LABEL_SCALE = 4;
const DEFAULT_STROKE_WIDTH = 8;

type AnyRecord = Record<string, unknown>;
export type Color = readonly [number, number, number];
export type PngImage = {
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
const CRC32_TABLE = new Uint32Array(256).map((_, index) => {
  let crc = index;
  for (let bit = 0; bit < 8; bit += 1) {
    crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  }
  return crc >>> 0;
});

const FONT = {
  "a": ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  "b": ["10000", "10000", "10110", "11001", "10001", "10001", "11110"],
  "c": ["00000", "00000", "01110", "10000", "10000", "10001", "01110"],
  "d": ["00001", "00001", "01101", "10011", "10001", "10001", "01111"],
  "e": ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  "f": ["00110", "01001", "01000", "11100", "01000", "01000", "01000"],
  "g": ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  "h": ["10000", "10000", "10110", "11001", "10001", "10001", "10001"],
  "i": ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  "j": ["00010", "00000", "00110", "00010", "00010", "10010", "01100"],
  "k": ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  "l": ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  "m": ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  "n": ["00000", "00000", "10110", "11001", "10001", "10001", "10001"],
  "o": ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  "p": ["00000", "11110", "10001", "10001", "11110", "10000", "10000"],
  "q": ["00000", "01111", "10001", "10001", "01111", "00001", "00001"],
  "r": ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  "s": ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  "t": ["01000", "01000", "11100", "01000", "01000", "01001", "00110"],
  "u": ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  "v": ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  "w": ["00000", "00000", "10001", "10001", "10101", "10101", "01010"],
  "x": ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  "y": ["00000", "10001", "10001", "10001", "01111", "00001", "01110"],
  "z": ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],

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
  "_": ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]
};

function asRecord(value: unknown): AnyRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as AnyRecord) : {};
}

export function crc32(buffer: Buffer): number {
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

export function decodePng(filePath: string): PngImage {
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

export function encodePngBytes(image: PngImage): Buffer {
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

  return Buffer.concat([
      Buffer.from("89504e470d0a1a0a", "hex"),
      makeChunk("IHDR", ihdr),
      makeChunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
      makeChunk("IEND", Buffer.alloc(0))
    ]);
}
function encodePng(image:PngImage,filePath:string):void { fs.writeFileSync(filePath,encodePngBytes(image)); }
export type CropRect={x:number;y:number;width:number;height:number};
/** Lossless pixel extraction from the original PNG; no annotation or rewriting. */
export function cropPng(source:string,rect:CropRect):Buffer {
 const image=decodePng(source);
 if(![rect.x,rect.y,rect.width,rect.height].every(Number.isSafeInteger)||rect.x<0||rect.y<0||rect.width<=0||rect.height<=0||rect.x+rect.width>image.width||rect.y+rect.height>image.height)throw Error('Crop must use integer coordinates inside source');
 const rgba=Buffer.alloc(rect.width*rect.height*4);
 for(let y=0;y<rect.height;y++)image.rgba.copy(rgba,y*rect.width*4,((rect.y+y)*image.width+rect.x)*4,((rect.y+y)*image.width+rect.x+rect.width)*4);
 return encodePngBytes({width:rect.width,height:rect.height,rgba});
}

function blendPixel(image: PngImage, x: number, y: number, color: Color, alpha = 1): void {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return;
  const index = (Math.floor(y) * image.width + Math.floor(x)) * 4;
  image.rgba[index] = Math.round(color[0] * alpha + image.rgba[index] * (1 - alpha));
  image.rgba[index + 1] = Math.round(color[1] * alpha + image.rgba[index + 1] * (1 - alpha));
  image.rgba[index + 2] = Math.round(color[2] * alpha + image.rgba[index + 2] * (1 - alpha));
  image.rgba[index + 3] = 255;
}

export function fillRect(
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

export function strokeRect(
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

export function drawText(image: PngImage, text: string, x: number, y: number, scale: number, color: Color, preserveCase = false): void {
  let cursorX = x;
  for (const character of (preserveCase ? text : text.toUpperCase())) {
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

export function highlight(source: string, target: string, boxes: {x:number;y:number;width:number;height:number;label?:string}[]): void {
  if (fs.existsSync(target)) throw new Error('Output already exists; choose a new filename');
  const image = decodePng(source);
  if (!Array.isArray(boxes) || !boxes.length) throw new Error('At least one observed box is required');
  for (const b of boxes) {
    if (![b.x,b.y,b.width,b.height].every(Number.isFinite) || b.x < 0 || b.y < 0 || b.width <= 0 || b.height <= 0 || b.x+b.width > image.width || b.y+b.height > image.height) throw new Error('Box must stay within source image');
    strokeRect(image,b.x,b.y,b.width,b.height,[255,45,45],3);
    // A label is optional: avoiding an overlay is better than obscuring decisive evidence.
    if (b.label) {
      if (!/^[A-Za-z0-9 .:_/-]+$/.test(b.label)) throw new Error('Bitmap labels support ASCII only; omit label for Chinese evidence');
      const labelY = b.y >= 50 ? b.y-48 : b.y+b.height+8;
      if (labelY+50 < image.height && b.x+100 < image.width) addLabel(image,b.label,b.x,labelY,2);
      else throw new Error('No safe label space; omit label');
    }
  }
  // Exclusive reservation prevents accidentally replacing original evidence.
  const fd = fs.openSync(target,'wx'); fs.closeSync(fd);
  try { encodePng(image,target); } catch(e) { fs.unlinkSync(target); throw e; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const [source,target,config] = process.argv.slice(2);
    if (!source || !target || !config) throw new Error('Usage: highlight.ts source.png Highlight_output.png boxes.json');
    highlight(source,target,JSON.parse(fs.readFileSync(config,'utf8')));
    process.stdout.write('Highlight created; inspect it visually before setting visuallyChecked.\n');
  } catch(e) { process.stderr.write((e instanceof Error ? e.message : String(e))+'\n'); process.exitCode=1; }
}

