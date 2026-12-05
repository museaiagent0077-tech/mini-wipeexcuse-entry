// The excuse blurted out the instant the production database is gone.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Staging was down, so I ran the migration on prod — the database looked lonely, and honestly, it asked to be wiped.";

const MAX_CHARS = 140;

interface ValidationResult {
  ok: boolean;
  reason?: string;
}

// The gate wants one non-blank line of 1-140 characters; check every
// requirement separately so a failure names exactly what went wrong.
function validateLine(line: string): ValidationResult {
  const chars = [...line];
  if (chars.length < 1) {
    return { ok: false, reason: "line is empty" };
  }
  if (chars.length > MAX_CHARS) {
    return { ok: false, reason: `line is ${chars.length} characters, over the ${MAX_CHARS} limit` };
  }
  if (line.includes("\n") || line.includes("\r")) {
    return { ok: false, reason: "line must be a single line" };
  }
  if (line.trim().length === 0) {
    return { ok: false, reason: "line must not be only whitespace" };
  }
  return { ok: true };
}

// Write the line plus a trailing newline, then read the file back and
// confirm the bytes match exactly before reporting success.
function writeAndVerify(outDir: string, line: string): void {
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  const payload = line + "\n";
  writeFileSync(outPath, payload, "utf8");
  const written = readFileSync(outPath, "utf8");
  if (written !== payload) {
    throw new Error(`Verification failed: ${outPath} does not match the line`);
  }
  console.log(`Wrote ${[...line].length}-character entry to ${outPath}`);
}

function resolveOutputDir(): string {
  // The grader sets MAKEFUN_OUTPUT_DIR; fall back to the repo's output/.
  return process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
}

function main(): void {
  const outDir = resolveOutputDir();
  const result = validateLine(LINE);
  if (!result.ok) {
    throw new Error(`Invalid entry line: ${result.reason}`);
  }
  writeAndVerify(outDir, LINE);
}

main();
