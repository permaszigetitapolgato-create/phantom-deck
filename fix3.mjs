// PHANTOM DECK: allapot + 5 csoportos panel.  A phantom-deck mappaban:  node fix3.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SRC = "src/zero-panel.js";
let code = fs.readFileSync(SRC, "utf8");

const BLOCK = `/* ---------- allapot es 5 csoport ---------- */
  const seenAt = load(KEY + ":seenAt", {});
  if (!seenAt[VERSION]) { seenAt[VERSION] = Date.now(); store("seenAt", seenAt); }
  function statusCard() {
    const box = el("div", "border:1px solid #333;border-left:3px solid var(--spice-button, #ff2a45);border-radius:8px;padding:14px;margin-bottom:10px;line-height:1.9");
    let fromUpdate = false;
    try { fromUpdate = JSON.parse(localStorage.getItem("phantom-deck:update"))?.version === VERSION; } catch {}
    const latest = el("div", "", "Legfrissebb kiadás: ellenőrzés…");
    box.append(el("div", "font-size:22px;font-weight:700", NAME + " " + VERSION),
      el("div", "", "Forrás: " + (fromUpdate ? "Spotifyon belüli frissítés" : "telepített fájl")),
      el("div", "", "Ez a verzió először futott: " + new Date(seenAt[VERSION]).toLocaleString("hu-HU")), latest);
    fetch("https://raw.githubusercontent.com/" + REPO + "/main/version.json", { cache: "no-store" })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(i => latest.textContent = i.version === VERSION ? "Naprakész ✔" : "A GitHubon ez a kiadás van: " + i.version)
      .catch(() => latest.textContent = "A GitHub most nem érhető el.");
    return box;
  }
  const head = t => ["custom", () => el("h3", "margin:16px 0 4px;letter-spacing:.2em;font-size:12px;opacity:.55;text-transform:uppercase", t)];
  const old = { ...TABS }, used = new Set();
  const group = names => names.flatMap(n => { if (!old[n]) return []; used.add(n); return [head(n), ...old[n]]; });
  const grouped = {
    "Kinézet": group(["Háttér", "Képszűrők", "Felület", "Témák", "Témabolt", "Jelenetek"]),
    "Lejátszás": group(["Hang", "Lejátszás", "Pillanatok", "Fókusz"]),
    "Eszközök": group(["Profilok", "Eszközök", "Módok", "Gombok"]),
    "Statisztika": [BTN([["Heti statisztika", weekly], ["Évi összefoglaló", () => { S.PopupModal.hide(); setTimeout(wrapped, 250); }]]), ...group(["Előzmények"])]
  };
  grouped["Rendszer"] = [["custom", statusCard], ...group(Object.keys(old).filter(n => !used.has(n)))];
  for (const n of Object.keys(TABS)) delete TABS[n];
  Object.assign(TABS, grouped);

  `;

if (code.includes("allapot es 5 csoport")) console.log("- mar bovitve");
else {
  const anchor = "const icon = `<svg", tab = 'let tab = "Háttér";';
  for (const need of [anchor, tab]) if (!code.includes(need)) throw new Error("Nem talalom: " + need);
  code = code.replace(anchor, () => BLOCK + anchor).replace(tab, 'let tab = "Kinézet";');
  new Function(code);
  fs.writeFileSync(SRC, code);
  console.log("✔ forras bovitve");
}
if (process.argv.includes("--only-source")) process.exit(0);
fs.copyFileSync(SRC, path.join(process.env.APPDATA, "spicetify", "Extensions", "zero-panel.js"));
execFileSync("spicetify", ["apply"], { stdio: "inherit" });
console.log("✔ KESZ");
