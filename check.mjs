// check.mjs — the repository's own verification script.
// Runs main.ts into a temp directory and checks the gate from RULES.txt:
// /output/entry.txt must be UTF-8 text of 1 to 200 characters, not only
// whitespace, a single line naming an end-of-the-world date and a funny
// reason. Exits 1 on any failure.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "doomsday-check-"));
try {
  const out = join(dir, "entry.txt");
  execFileSync(process.execPath, ["main.ts", out], { stdio: "inherit" });
  const text = readFileSync(out, "utf8");
  const checks = [
    ["non-empty and not only whitespace", text.trim().length > 0],
    ["1-200 characters", text.length >= 1 && text.length <= 200],
    ["single line", !text.includes("\n")],
    [
      "names a date",
      /(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}/.test(
        text,
      ),
    ],
    ["ends with a full stop", text.trimEnd().endsWith(".")],
  ];
  let failed = 0;
  for (const [name, ok] of checks) {
    console.log(`${ok ? "PASS" : "FAIL"} ${name} (${text.length} chars)`);
    if (!ok) failed++;
  }
  console.log(`entry: ${text}`);
  if (failed > 0) process.exit(1);
  console.log("all checks passed");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
