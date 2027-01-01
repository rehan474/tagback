import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("submission includes local judging instructions, agent rules and evidence", () => {
  for (const file of ["AGENTS.md", "JUDGING.md", "EVIDENCE.md", "README.md", "docs/design.md", "docs/build-plan.md", "docs/next-build.md"]) {
    assert.ok(readFileSync(file, "utf8").trim(), file);
  }
  const evidence = readFileSync("EVIDENCE.md", "utf8");
  assert.match(evidence, /^## Competition evidence index$/m);
  assert.match(evidence, /^## Model record$/m);
  const guide = readFileSync("JUDGING.md", "utf8");
  assert.match(guide, /TAGBACK_LOCAL_WORKSPACE=1/);
  for (const [, path] of guide.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
    if (!path.startsWith("http")) assert.ok(existsSync(path), path);
  }
});
