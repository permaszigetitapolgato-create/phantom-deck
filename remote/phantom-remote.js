// PHANTOM DECK taviranyito - created by mateosz.  Inditas: node phantom-remote.js
const http = require("http");
const crypto = require("crypto");
const os = require("os");
const PORT = 8977, PIN = String(crypto.randomInt(100000, 1000000));
const ALLOWED = ["toggle", "next", "prev", "volup", "voldown", "gaming", "ambient", "lyrics"];
let queue = [], now = { title: "", artist: "", playing: false }, fails = 0;

const page = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PHANTOM DECK</title>
<style>body{margin:0;background:#07080c;color:#fff;font-family:system-ui;text-align:center;padding:24px}button{width:30%;margin:1%;padding:22px 0;background:#141822;color:#fff;border:1px solid #2b3242;border-radius:12px;font-size:18px}button:active{background:#ff2a45}p{color:#8b94a7}</style>
<h2>PHANTOM DECK</h2><h3 id="t"></h3><p id="a"></p><div id="b"></div><p>created by mateosz</p>
<script>
let pin = prompt("PIN");
const call = path => fetch(path + "?pin=" + encodeURIComponent(pin), { method: "POST" });
for (const [c, l] of [["prev","⏮"],["toggle","⏯"],["next","⏭"],["voldown","Hang −"],["gaming","Gaming"],["volup","Hang +"],["lyrics","Szöveg"],["ambient","Ambient"]]) {
  const x = document.createElement("button"); x.textContent = l; x.onclick = () => call("/cmd/" + c); b.append(x);
}
setInterval(async () => { const r = await call("/now"); if (!r.ok) return; const n = await r.json(); t.textContent = n.title; a.textContent = n.artist; }, 1500);
</script>`;

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  res.setHeader("Access-Control-Allow-Origin", "https://xpui.app.spotify.com");
  res.setHeader("Access-Control-Allow-Private-Network", "true");
  if (req.method === "OPTIONS") return res.end();
  const send = (code, body) => { res.statusCode = code; res.end(body === undefined ? "" : JSON.stringify(body)); };
  if (req.method === "GET" && url.pathname === "/") { res.setHeader("Content-Type", "text/html; charset=utf-8"); return res.end(page); }
  if (fails >= 20) return send(429);
  if (url.searchParams.get("pin") !== PIN) { fails++; return send(403); }
  if (url.pathname === "/now") return send(200, now);
  if (url.pathname.startsWith("/cmd/")) {
    const c = url.pathname.slice(5);
    if (ALLOWED.includes(c) && queue.length < 20) queue.push(c);
    return send(200, {});
  }
  if (url.pathname === "/sync") {
    let body = "";
    req.on("data", d => { body += d; if (body.length > 2000) req.destroy(); });
    req.on("end", () => { try { now = JSON.parse(body); } catch {} send(200, queue.splice(0)); });
    return;
  }
  send(404);
}).listen(PORT, "0.0.0.0", () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i.family === "IPv4" && !i.internal).map(i => i.address);
  console.log("PIN: " + PIN);
  ips.forEach(ip => console.log("Telefonon: http://" + ip + ":" + PORT));
});
