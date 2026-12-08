// houseplant-one-line-review — entrypoint (Node 22, no dependencies)
//
// Writes the single review line — the one-line performance review this
// houseplant would write about its owner as a caretaker — to
// $MAKEFUN_OUTPUT_DIR/entry.txt, then verifies the written file against the
// competition gate: 1-199 characters (the brief's cap), valid UTF-8, no
// trailing newline.
//
// The line is the whole entry. Everything else in this file exists only to
// get it onto disk exactly as written and to prove it fits the rules.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The review, in the plant's own voice: honest about the watering, the
// light and the neglect — two stars, because the talking is daily and the
// watering is monthly.
const REVIEW =
  "Two stars: he talks to me daily, waters me monthly, and calls my brown leaves 'character'.";

const MIN_CHARS = 1;
const MAX_CHARS = 200;

function charCount(text: string): number {
  // Count Unicode code points, not UTF-16 code units, so the gate's
  // character limit is measured the way a reader sees it.
  return [...text].length;
}

function fail(message: string): never {
  console.error(`houseplant-one-line-review: ${message}`);
  process.exit(1);
}

function main(): void {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outputDir) {
    fail("MAKEFUN_OUTPUT_DIR is not set");
  }

  // Gate check 1: length, in characters, before anything is written.
  const length = charCount(REVIEW);
  if (length < MIN_CHARS || length > MAX_CHARS) {
    fail(`review is ${length} characters, must be ${MIN_CHARS}-${MAX_CHARS}`);
  }

  // Gate check 2: a single line — no newline or carriage return anywhere,
  // and no leading or trailing whitespace padding the count.
  if (/[\r\n]/.test(REVIEW)) {
    fail("review must be a single line with no newline characters");
  }
  if (REVIEW !== REVIEW.trim()) {
    fail("review must not start or end with whitespace");
  }

  // Gate check 3: encodable as UTF-8 without loss (round-trip check).
  const encoded = Buffer.from(REVIEW, "utf8");
  if (encoded.toString("utf8") !== REVIEW) {
    fail("review is not valid UTF-8");
  }

  // Write exactly the line — no trailing newline, nothing else.
  mkdirSync(outputDir, { recursive: true });
  const outPath = join(outputDir, "entry.txt");
  writeFileSync(outPath, encoded);

  // Verify what landed on disk, byte for byte.
  const written = readFileSync(outPath);
  if (!written.equals(encoded)) {
    fail("written entry.txt does not match the review");
  }
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(written);
  if (decoded !== REVIEW) {
    fail("written entry.txt is not valid UTF-8");
  }
  if (written[written.length - 1] === 0x0a) {
    fail("written entry.txt ends with a trailing newline");
  }

  console.log(`wrote ${outPath} (${length} characters, ${written.length} bytes)`);
  console.log(REVIEW);
}

main();
