// Run after npm run build. No provider credentials or database connection required.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const origin = "http://127.0.0.1:3068";
const managed = {
  TAGBACK_MANAGED_FINDER: "1",
  TAGBACK_SUPABASE_URL: "https://provider.invalid",
  TAGBACK_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
  TAGBACK_PUBLIC_ORIGIN: origin,
};
const modes = [
  ["sample", {}, "practice return"],
  ["incomplete", { TAGBACK_MANAGED_FINDER: "1" }, "practice return"],
  ["local", { TAGBACK_LOCAL_WORKSPACE: "1" }, "SQLite"],
  ["managed", managed, "managed database"],
];

for (const [name, settings, expected] of modes) {
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3068"], {
    env: { PATH: process.env.PATH, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1",
      VERCEL: "0", TAGBACK_LOCAL_WORKSPACE: "0", TAGBACK_MANAGED_FINDER: "0",
      TAGBACK_SUPABASE_URL: "", TAGBACK_PUBLIC_ORIGIN: "", TAGBACK_SUPABASE_PUBLISHABLE_KEY: "", ...settings },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const exit = once(server, "exit");
  try {
    let ready = false;
    server.stdout.on("data", data => { if (data.toString().includes("Ready in")) ready = true; });
    for (let i = 0; i < 100 && !ready && server.exitCode === null; i++) await delay(100);
    assert(ready, "Test server could not start on port 3068");
    const read = async route => {
      const response = await fetch(origin + route, { signal: AbortSignal.timeout(10000) });
      assert.equal(response.status, 200);
      return response.text();
    };
    const [privacy, scan] = await Promise.all([read("/privacy"), read("/scan")]);
    for (const phrase of new Set(modes.map(row => row[2]))) {
      assert.equal(privacy.includes(phrase), phrase === expected, name + " privacy " + phrase);
    }
    assert.equal(scan.includes("Download sample QR"), expected === "practice return");
    console.log(name, "passed");
  } finally {
    server.kill();
    await exit;
  }
}
