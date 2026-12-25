// Uj verzio kiadasa:  node release.js 2.2.0 "Mi valtozott"
const fs = require("fs"), crypto = require("crypto");
const [version, notes = ""] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || "")) { console.error('Hasznalat: node release.js 2.2.0 "leiras"'); process.exit(1); }
const file = "src/zero-panel.js";
const code = fs.readFileSync(file, "utf8").replace(/(const (?:BUILD|VERSION) = )"[\d.]+"/g, `$1"${version}"`);
fs.writeFileSync(file, code);
const sha256 = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
fs.writeFileSync("version.json", JSON.stringify({ version, sha256, notes }, null, 2) + "\n");
console.log("Kesz. Toltsd fel: src/zero-panel.js es version.json");
