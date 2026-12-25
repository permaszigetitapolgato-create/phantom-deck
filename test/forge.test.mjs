import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { sign, verify, bump } from "../forge.mjs";

test("az alairas ervenyes, a modositas lebukik", () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pub = publicKey.export({ type: "spki", format: "der" }).toString("base64");
  const code = Buffer.from("console.log(1)");
  const s = sign("1.0.0", code, privateKey);
  assert.ok(verify("1.0.0", code, s, pub));
  assert.ok(!verify("1.0.1", code, s, pub));
  assert.ok(!verify("1.0.0", Buffer.from("console.log(2)"), s, pub));
});

test("verzioleptetes", () => {
  assert.equal(bump("2.1.9", "patch"), "2.1.10");
  assert.equal(bump("2.1.9", "minor"), "2.2.0");
  assert.equal(bump("2.1.9", "major"), "3.0.0");
  assert.throws(() => bump("1.0.0", "x"));
});
