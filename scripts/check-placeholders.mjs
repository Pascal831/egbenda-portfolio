// Lists every [placeholder] still present in src/content/profile.ts.
// Exits with code 1 if any remain, so you can use it as a pre-deploy check.
import { readFileSync } from "node:fs";

const file = new URL("../src/content/profile.ts", import.meta.url);
const lines = readFileSync(file, "utf8").split("\n");
const hits = [];
lines.forEach((line, i) => {
  if (line.trim().startsWith("*") || line.trim().startsWith("//")) return; // skip comments
  const matches = line.match(/\[[^\]\["'`\n]+\]/g);
  if (matches && /["'`]/.test(line)) hits.push({ line: i + 1, text: matches.join("  ") });
});

if (hits.length === 0) {
  console.log("✓ No placeholders left in profile.ts");
} else {
  console.log(`✗ ${hits.length} line(s) in src/content/profile.ts still contain placeholders:\n`);
  for (const h of hits) console.log(`  line ${String(h.line).padStart(3)}  ${h.text.slice(0, 110)}`);
  process.exitCode = 1;
}
