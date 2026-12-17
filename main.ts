/**
 * late-excuse-custody-line
 *
 * A tiny deterministic program: it emits a single late-excuse line
 * into `entry.txt` inside the configured output directory.
 *
 * Environment:
 *   MAKEFUN_OUTPUT_DIR  directory to write into (defaults to "/output")
 */

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/* ------------------------------------------------------------------ */
/* The entry                                                          */
/* ------------------------------------------------------------------ */

const ENTRY_TEXT =
  "Sorry I'm late: my alarm filed for custody of the snooze button, and the judge made me hear both sides twice.";

const MIN_LENGTH = 1;
const MAX_LENGTH = 140;
const ENTRY_FILENAME = "entry.txt";
const DEFAULT_OUTPUT_DIR = "/output";

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Throws unless `text` satisfies the 1-140 character gate. */
function assertWithinGate(text: string): void {
  if (text.trim() === "") {
    throw new RangeError("entry must not be blank or whitespace-only");
  }
  const length = [...text].length;
  if (length < MIN_LENGTH || length > MAX_LENGTH) {
    throw new RangeError(
      `entry length ${length} is outside the ${MIN_LENGTH}-${MAX_LENGTH} gate`,
    );
  }
}

/** Resolves the destination directory from the environment. */
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv && fromEnv.trim() !== "" ? fromEnv : DEFAULT_OUTPUT_DIR;
}

/** Writes `text` as UTF-8 to `entry.txt`, creating folders as needed. */
async function emitEntry(text: string, outputDir: string): Promise<string> {
  const destination = join(outputDir, ENTRY_FILENAME);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, text, { encoding: "utf8" });
  return destination;
}

/* ------------------------------------------------------------------ */
/* Main                                                               */
/* ------------------------------------------------------------------ */

async function main(): Promise<void> {
  // Anchor relative reasoning to this file's own location.
  const here = dirname(fileURLToPath(import.meta.url));
  void resolve(here);

  assertWithinGate(ENTRY_TEXT);

  const outputDir = resolveOutputDir();
  const writtenTo = await emitEntry(ENTRY_TEXT, outputDir);

  console.log(`entry.txt written (${[...ENTRY_TEXT].length} chars): ${writtenTo}`);
}

await main();
