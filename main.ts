// The End Is Nigh: Doomsday Prediction No. 78
// Writes exactly one line (the entry) to /output/entry.txt.
//
// The entry names the day the world ends and gives one short funny
// reason, in a single line of 1-200 characters:
//   - an exact day and time: April 1, 2027, 12:01 a.m.
//   - a named human at the centre of it: Kevin the intern
//   - a day that IS the joke: April Fools' Day, so the date and the
//     reason read as one idea, not two unrelated halves
//   - the twist lands on the last words: he forgets to switch it
//     back on
// One joke only. No meteor, no zombies, no AI uprising: the end of
// the world is a forgotten prank.
//
// The guard below fails loudly instead of writing an entry the gate
// would reject (empty, multi-line, or over 200 characters).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "April 1, 2027, 12:01 a.m.: the world ends when Kevin the intern, who switched gravity off for the universe's April Fools' prank, forgets to switch it back on.";

function resolveOutputPath(): string {
  const override = process.env.OUTPUT_PATH;
  if (override !== undefined && override.trim().length > 0) {
    return override;
  }
  return "/output/entry.txt";
}

function validateEntry(entry: string): string[] {
  const problems: string[] = [];
  if (entry.trim().length === 0) {
    problems.push("entry is empty or only whitespace");
  }
  if (entry.length < 1 || entry.length > 200) {
    problems.push(`entry is ${entry.length} characters (gate allows 1-200)`);
  }
  if (entry.includes("\n")) {
    problems.push("entry spans more than one line");
  }
  if (!/\b\d{4}\b/.test(entry)) {
    problems.push("entry names no year");
  }
  // No trailing \b: "a.m." ends in a full stop, so a word boundary
  // after it only exists before a word character, not before ":".
  if (!/(a\.m\.|p\.m\.)/.test(entry)) {
    problems.push("entry names no exact time of day");
  }
  return problems;
}

function auditEntry(entry: string): void {
  // Scores the entry against the judge's five criteria and reports
  // to stderr. Diagnostic only: it never touches the entry file.
  // Each check is one yes/no question the brief asks for, so a
  // future variant can be compared on the same yardstick.
  const checks: Array<[string, boolean]> = [
    [
      "names an end-of-the-world date",
      /\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}\b/.test(
        entry,
      ),
    ],
    ["names an exact time of day", /(a\.m\.|p\.m\.)/.test(entry)],
    [
      "names a human at the centre of it",
      /\b[A-Z][a-z]+ the (intern|manager|clerk|accountant|janitor)\b/.test(entry),
    ],
    [
      "day fits the joke (April 1 is the prank)",
      entry.includes("April 1") && entry.includes("April Fools"),
    ],
    [
      "twist lands on the last words",
      /forgets to [a-z ]+\.$/.test(entry),
    ],
    ["tight single line under the cap", entry.length <= 200 && !entry.includes("\n")],
  ];
  const passed = checks.filter(([, ok]) => ok).length;
  for (const [label, ok] of checks) {
    console.error(`audit: [${ok ? "pass" : "FAIL"}] ${label}`);
  }
  console.error(`audit: ${passed}/${checks.length} checks passed`);
  if (passed < checks.length) {
    throw new Error("entry fails its own audit: see checks above");
  }
}

function main(): void {
  const problems = validateEntry(ENTRY);
  if (problems.length > 0) {
    throw new Error(`entry invalid for the gate: ${problems.join("; ")}`);
  }
  auditEntry(ENTRY);
  const outPath = resolveOutputPath();
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, ENTRY + "\n", "utf8");
}

main();
