// makefun-hundred-play-pitch
// Writes a four-line original game pitch to $MAKEFUN_OUTPUT_DIR/entry.txt
// for make.fun's "The Hundred-Play Pitch Jam" bounty.
// Node 22, stdlib only.

import { mkdirSync, writeFileSync, readFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

const LINES = [
  "Tidebreak",
  "You surf a living wave that rewrites itself beneath your board, so every second hands you a brand-new slope to read and carve.",
  "In the first 30 seconds you drop in, pump for speed, and thread a collapsing tunnel that reshapes with every turn you make.",
  "Each run's wave is grown from a seed mixed with your own steering, so no two breaks ever repeat — and every run unlocks a new board that bends the wave differently.",
];

const TEXT = LINES.join("\n") + "\n";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// --- Validation (before touching the filesystem) ---
if (TEXT.trim().length === 0) fail("pitch is blank");
if (TEXT.length > 800) fail(`pitch is ${TEXT.length} chars, over the 800-char limit`);

const words = TEXT.trim().split(/\s+/).filter(Boolean);
if (words.length > 120) fail(`pitch is ${words.length} words, over the 120-word limit`);

const nonEmptyLines = TEXT.split("\n").filter((line) => line.trim().length > 0);
if (nonEmptyLines.length !== 4) {
  fail(`pitch must be exactly 4 non-empty lines, got ${nonEmptyLines.length}`);
}
for (const line of nonEmptyLines) {
  if (line !== line.trim()) fail("a pitch line has leading or trailing whitespace");
}
if (!TEXT.endsWith("\n") || TEXT.endsWith("\n\n")) {
  fail("pitch must end with exactly one trailing newline");
}
const rawLines = TEXT.slice(0, -1).split("\n");
if (rawLines.some((line) => line.trim().length === 0)) {
  fail("pitch contains a blank line");
}

// --- Write ---
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, TEXT, "utf8");
chmodSync(outPath, 0o644);

// --- Read-back byte verify ---
const readBack = readFileSync(outPath);
if (!readBack.equals(Buffer.from(TEXT, "utf8"))) {
  fail("read-back verification failed: entry.txt does not match the pitch bytes");
}

console.log(
  `wrote ${outPath} (${TEXT.length} chars, ${words.length} words, 4 lines)`,
);
