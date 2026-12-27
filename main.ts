import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

// Last-line deduper for make.fun: keep each distinct line once, at its
// last occurrence,
// in the order those last occurrences appear. Lines are compared
// byte-exactly: decoding as latin1 maps every byte to one code unit, so
// string equality is byte equality (BOM, accents, trailing blanks and
// control characters all survive untouched), and re-encoding as latin1
// reproduces the original bytes exactly. A line ends at LF only.

const argIn = process.argv[2];
const argOut = process.argv[3];

let inPath: string;
let outPath: string;
if (argIn) {
  inPath = argIn;
  outPath = argOut ?? argIn.replace(/\.in$/, ".out");
} else {
  const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const names = readdirSync(inDir).filter((n) => n.endsWith(".in"));
  const name = names[0] ?? readdirSync(inDir)[0];
  inPath = inDir + "/" + name;
  outPath = outDir + "/" + name.replace(/\.in$/, ".out");
  mkdirSync(outDir, { recursive: true });
}

const text = readFileSync(inPath, "latin1");

// Split on LF. The input ends with a single trailing newline, so the
// final empty segment after it is the terminator, not a line.
const lines = text.split("\n");
if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();

// Scan backwards: the first time a line is met from the end is its
// last occurrence, so collect lines not seen yet, then reverse the
// collection back into the order of those last occurrences.
const seen = new Set<string>();
const kept: string[] = [];
for (let i = lines.length - 1; i >= 0; i--) {
  const line = lines[i];
  if (!seen.has(line)) {
    seen.add(line);
    kept.push(line);
  }
}
kept.reverse();

writeFileSync(outPath, kept.length ? kept.join("\n") + "\n" : "", "latin1");
