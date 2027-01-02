import { test } from "node:test";
import assert from "node:assert/strict";
import QRCode from "qrcode";
import { PNG } from "pngjs";
import decode from "jsqr";
import { finderPath, labelOptions, scanDestination } from "../src/lib/tag-qr.ts";

test("printed QR pixels resolve only to a local TagBack finder path", async () => {
  const origin = "http://127.0.0.1:3017";
  const path = "/t/" + "A9_-".repeat(8);
  const png = PNG.sync.read(await QRCode.toBuffer(origin + path, labelOptions));
  const result = decode(new Uint8ClampedArray(png.data), png.width, png.height);
  assert.equal(finderPath(result.data, origin), path);
  for (const value of ["https://example.com" + path, origin + "/workspace", origin + path + "?next=bad", origin + path.slice(0,-1), "javascript:void(0)"]) {
    assert.equal(finderPath(value, origin), null);
  }
});

test("public sample and real finder codes cannot cross modes", () => {
  const origin = "https://tagback-rehan474.vercel.app";
  const tag = "/t/" + "A".repeat(32);
  assert.equal(scanDestination(origin + "/#demo", origin, true), "/#demo");
  assert.equal(scanDestination(origin + tag, origin, false), tag);
  assert.equal(scanDestination(origin + "/#demo", origin, false), null);
  for (const input of [origin + tag, origin + "/#demo?redirect=x", origin + ".example.org/#demo", "/#demo"]) {
    assert.equal(scanDestination(input, origin, true), null);
  }
});
