// Drop It Like It's Prod — one-line excuse entry.
//
// The program writes exactly one line of text to /output/entry.txt:
// the excuse an AI agent gives the moment it realises the production
// database is gone. The gate accepts UTF-8 text of 1-280 characters,
// so the output is a single line with no trailing newline.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const EXCUSE =
  "I checked the backups first. They're in the database. The database was the backup. The database is gone.";

function outputPath(): string {
  // The grader runs with /output mounted; allow an override so the
  // program can also be exercised locally without that mount.
  return process.env.OUTPUT_PATH ?? "/output/entry.txt";
}

function main(): void {
  const target = outputPath();

  // Guard the contract before touching the disk: one line, 1-280 chars,
  // no leading or trailing whitespace.
  if (EXCUSE.length < 1 || EXCUSE.length > 280) {
    throw new Error(`excuse is ${EXCUSE.length} chars, outside the 1-280 range`);
  }
  if (EXCUSE.trim() !== EXCUSE || EXCUSE.includes("\n")) {
    throw new Error("excuse must be a single line with no surrounding whitespace");
  }

  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, EXCUSE, "utf8");

  // Read the file back and demand a byte-for-byte match with the line.
  const written = readFileSync(target, "utf8");
  if (written !== EXCUSE) {
    throw new Error("verification failed: /output/entry.txt does not match the excuse exactly");
  }
  // Second, independent check: the file must be exactly one line —
  // no trailing newline, no embedded newline — and its character count
  // (counted as Unicode code points, as the gate counts characters)
  // must equal the excuse's.
  if (written.endsWith("\n") || written.includes("\n")) {
    throw new Error("verification failed: output contains a newline");
  }
  if ([...written].length !== [...EXCUSE].length) {
    throw new Error("verification failed: output character count mismatch");
  }

  console.log(`wrote ${EXCUSE.length} chars to ${target}`);
}

main();
