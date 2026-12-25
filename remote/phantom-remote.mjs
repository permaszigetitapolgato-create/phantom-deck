// PHANTOM DECK elo taviranyito (Server-Sent Events). created by mateosz
import http from "node:http";
import crypto from "node:crypto";
import os from "node:os";

const PORT = 8977, PIN = String(crypto.randomInt(100000, 1000000));
const ALLOWED = new Set(["toggle", "next", "prev", "volup", "voldown", "gaming", "ambient", "lyrics"]);
const phones = new Set();
let queue = [], now = { title: "", artist: "", playing: false }, fails = 0;

const page = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PHANTOM DECK</title>
<style>body{margin:0;background:radial-gradient(circle at 50% 0,#1a1f2e,#07080c 60%);min-height:100vh;color:#fff;font-family:system-ui;text-align:center;padding:24px;box-sizing:border-box}
h2{letter-spacing:.4em;font-size:15px}#t{font-size:26px;margin:36px 0 4px}p{color:#8b94a7}#b{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:30px}
button{padding:24px 0;background:#141822;color:#fff;border:1px solid #2b3242;border-radius:14px;font-size:18px;transition:.15s}button:active{transform:scale(.93);background:#ff2a45}</style>
<h2>PHANTOM DECK</h2><h3 id="t">Kapcsolódás…</h3><p id="a"></p><div id="b"></div><p>created by mateosz</p>
<script>
const pin = prompt("PIN"), q = "?pin=" + encodeURIComponent(pin);
for (const [c, l] of [["prev","⏮"],["toggle","⏯"],["next","⏭"],["voldown","Hang −"],["gaming","Gaming"],["volup","Hang +"],["lyrics","Szöveg"],["ambient","Ambient"]]) {
  const x = document.createElement("button"); x.textContent = l;
  x.onclick = () => { navigator.vibrate?.(15); fetch("/cmd/" + c + q, { method: "POST" }); }; b.append(x);
}
const events = new EventSource("/events" + q);
events.onmessage = e => { const n = JSON.parse(e.data); t.textContent = n.title || "Nincs lejátszás"; a.textContent = n.artist; };
events.onerror = () => { t.textContent = "Nincs kapcsolat (PIN?)"; };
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
  if (url.pathname === "/events") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
    res.write(`data: ${JSON.stringify(now)}\n\n`);
    phones.add(res);
    return req.on("close", () => phones.delete(res));
  }
  if (url.pathname.startsWith("/cmd/")) {
    const c = url.pathname.slice(5);
    if (ALLOWED.has(c) && queue.length < 20) queue.push(c);
    return send(200, {});
  }
  if (url.pathname === "/sync") {
    let body = "";
    req.on("data", d => { body += d; if (body.length > 2000) req.destroy(); });
    req.on("end", () => {
      try {
        const next = JSON.parse(body), changed = JSON.stringify(next) !== JSON.stringify(now);
        now = next;
        if (changed) phones.forEach(p => p.write(`data: ${JSON.stringify(now)}\n\n`));
      } catch {}
      send(200, queue.splice(0));
    });
    return;
  }
  send(404);
}).listen(PORT, "0.0.0.0", () => {
  console.log("PIN: " + PIN);
  Object.values(os.networkInterfaces()).flat().filter(i => i.family === "IPv4" && !i.internal)
    .forEach(i => console.log(`Telefonon: http://${i.address}:${PORT}`));
});
