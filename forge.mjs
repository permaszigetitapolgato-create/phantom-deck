#!/usr/bin/env node
// PHANTOM FORGE - a PHANTOM DECK fejlesztoi eszkoze. created by mateosz
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = "src/zero-panel.js";
const KEYFILE = path.join(os.homedir(), ".phantom-deck", "signing-key.pem");
const color = n => t => `\x1b[${n}m${t}\x1b[0m`;
const red = color(31), green = color(32), cyan = color(36), dim = color(2);
const ok = m => console.log(`${green("✔")} ${m}`);
const die = m => { console.error(`${red("✘")} ${m}`); process.exit(1); };

const payload = (version, code) => Buffer.concat([Buffer.from(version + "\n"), code]);
export const sign = (version, code, privateKey) =>
  crypto.sign("sha256", payload(version, code), { key: privateKey, dsaEncoding: "ieee-p1363" }).toString("base64");
export const verify = (version, code, signature, spkiBase64) =>
  crypto.verify("sha256", payload(version, code),
    { key: Buffer.from(spkiBase64, "base64"), format: "der", type: "spki", dsaEncoding: "ieee-p1363" },
    Buffer.from(signature, "base64"));

export function bump(current, step) {
  if (/^\d+\.\d+\.\d+$/.test(step)) return step;
  const [a, b, c] = current.split(".").map(Number);
  if (step === "major") return `${a + 1}.0.0`;
  if (step === "minor") return `${a}.${b + 1}.0`;
  if (step === "patch") return `${a}.${b}.${c + 1}`;
  throw new Error("verzió: patch, minor, major vagy x.y.z");
}

const read = () => fs.readFileSync(SRC, "utf8");
const field = (code, name) => code.match(new RegExp(`const ${name} = "([^"]*)"`))?.[1];

const commands = {
  keys() {
    if (fs.existsSync(KEYFILE)) die(`Már van kulcs: ${KEYFILE}`);
    const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
    fs.mkdirSync(path.dirname(KEYFILE), { recursive: true });
    fs.writeFileSync(KEYFILE, privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
    const pub = publicKey.export({ type: "spki", format: "der" }).toString("base64");
    fs.writeFileSync(SRC, read().replace(/const PUBKEY = "[^"]*"/, `const PUBKEY = "${pub}"`));
    ok(`Titkos kulcs: ${KEYFILE}`);
    ok("A nyilvános kulcs bekerült a bővítménybe");
    console.log(red("Mentsd el a kulcsfájlt biztonságos helyre. Soha ne töltsd fel sehova."));
  },
  release([step = "patch", ...words]) {
    if (!fs.existsSync(KEYFILE)) die("Nincs kulcs. Előbb: node forge.mjs keys");
    let code = read();
    const version = bump(field(code, "VERSION"), step);
    code = code.replace(/(const (?:BUILD|VERSION) = )"[\d.]+"/g, `$1"${version}"`);
    new Function(code);
    ok("Szintaxis rendben");
    fs.writeFileSync(SRC, code);
    const bytes = fs.readFileSync(SRC);
    const signature = sign(version, bytes, fs.readFileSync(KEYFILE));
    if (!verify(version, bytes, signature, field(code, "PUBKEY"))) die("A kulcs nem egyezik a bővítményben lévő nyilvános kulccsal");
    fs.writeFileSync("version.json", JSON.stringify({ version, signature, notes: words.join(" ") }, null, 2) + "\n");
    ok(`Aláírva: ${cyan(version)}`);
    console.log(dim("Következő: node forge.mjs publish"));
  },
  verify() {
    const info = JSON.parse(fs.readFileSync("version.json", "utf8"));
    const key = field(read(), "PUBKEY");
    if (!key || !info.signature) return ok("Még nincs aláírt kiadás");
    if (!verify(info.version, fs.readFileSync(SRC), info.signature, key)) die("Hibás aláírás: futtasd újra a release parancsot");
    ok(`Aláírás érvényes: ${info.version}`);
  },
  publish() {
    commands.verify();
    const { version } = JSON.parse(fs.readFileSync("version.json", "utf8"));
    const pending = execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { encoding: "utf8" });
    const secret = pending.split("\n").find(line => /\.(pem|key|pfx|env)\b|password|jelszo/i.test(line));
    if (secret) die("Gyanús fájl, nem töltöm fel: " + secret.slice(3));
    console.log(pending);
    const git = (...args) => execFileSync("git", args, { stdio: "inherit" });
    try {
      git("add", "-A"); git("commit", "-m", `release: v${version}`); git("tag", `v${version}`);
      git("push", "origin", "HEAD:main"); git("push", "origin", `v${version}`);
    } catch { die("A git nem futott le. A README „Git beállítása” részét kövesd."); }
    ok("Feltöltve. A GitHub most lefordítja az .exe-t és kiadja.");
  },
  doctor() {
    const has = cmd => { try { execFileSync(cmd, ["--version"], { stdio: "ignore" }); return true; } catch { return false; } };
    const checks = [["Node.js 18+", Number(process.versions.node.split(".")[0]) >= 18], ["git", has("git")],
      ["aláíró kulcs", fs.existsSync(KEYFILE)], ["nyilvános kulcs a kódban", !!field(read(), "PUBKEY")], ["bővítmény", fs.existsSync(SRC)]];
    for (const [name, good] of checks) console.log(`${good ? green("✔") : red("✘")} ${name}`);
  },
  async undo() {
    const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
    const [current, previous] = git("tag", "--list", "v*", "--sort=-v:refname").trim().split(/\r?\n/);
    if (!previous) die("Nincs előző kiadás");
    const version = field(read(), "VERSION");
    const old = git("show", previous + ":" + SRC).replace(/(const (?:BUILD|VERSION) = )"[\d.]+"/g, '$1"' + version + '"');
    if (field(old, "PUBKEY") !== field(read(), "PUBKEY")) die("Az előző kiadás más kulccsal készült");
    fs.copyFileSync(SRC, SRC + ".bak");
    fs.writeFileSync(SRC, old);
    commands.release(["patch", "Visszaállás erre: " + previous]);
    ok("Ellenőrizd, majd: node forge.mjs publish");
  },
  async remote() { await import("./remote/phantom-remote.mjs"); },
  help() {
    console.log(`${cyan("PHANTOM FORGE")} ${dim("created by mateosz")}
  doctor                       környezet ellenőrzése
  keys                         aláíró kulcs készítése (egyszer)
  release [patch|minor|major]  új verzió, aláírással  (utána a leírás)
  verify                       aláírás ellenőrzése
  publish                      commit, tag, push
  remote                       telefonos távirányító`);
  }
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.chdir(path.dirname(fileURLToPath(import.meta.url)));
  const [name = "help", ...args] = process.argv.slice(2);
  await (commands[name] ?? commands.help)(args);
}
