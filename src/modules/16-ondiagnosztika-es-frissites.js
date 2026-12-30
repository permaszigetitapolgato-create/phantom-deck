  /* ---------- öndiagnosztika és frissítés ---------- */
  const NEEDED = [".Root__main-view", ".Root__now-playing-bar", ".Root__nav-bar", ".playback-bar", '[data-testid="control-button-playpause"]'];
  setTimeout(() => {
    if (!cfg.selfcheck) return;
    const missing = NEEDED.filter(q => !document.querySelector(q));
    if (missing.length) note(`${missing.length} elem nem található (Spotify-frissítés?). Extra → Diagnosztika`);
  }, 9000);
  const repoOk = () => /^[\w.-]+\/[\w.-]+$/.test(cfg.repo);
  const raw = path => `https://raw.githubusercontent.com/${cfg.repo}/main/${path}`;
  const newer = (x, y) => x.localeCompare(y, undefined, { numeric: true }) > 0;
  const UPDATE_URL = path => `https://raw.githubusercontent.com/${REPO}/main/${path}`;
  let prompting = false;
  function showNotice(info) {
    if (document.getElementById("pd-notice")) return;
    const cmd = 'Stop-Process -Name Spotify -Force -ErrorAction SilentlyContinue; iwr https://raw.githubusercontent.com/' + REPO +
      '/main/src/zero-panel.js -OutFile "$env:APPDATA\\spicetify\\Extensions\\zero-panel.js" -UseBasicParsing; spicetify apply';
    const make = (tag, css, text = "") => { const n = el(tag, css, text); return n; };
    const veil = make("div", "position:fixed;inset:0;z-index:9800;display:grid;place-items:center;background:rgba(2,3,6,.78);color:#fff;font-family:Bahnschrift,sans-serif");
    veil.id = "pd-notice";
    const box = make("div", "width:min(520px,92vw);padding:28px;background:#090b11;border:1px solid #232a3a;border-top:3px solid #ff2a45;border-radius:6px;text-align:center");
    const state = make("div", "min-height:20px;margin:8px 0;font-size:13px;color:#35e0ff");
    const button = (text, bg) => make("button", "margin:4px 6px;padding:10px 20px;border:1px solid #2b3242;border-radius:3px;cursor:pointer;color:#fff;background:" + bg, text);
    const yes = button("PARANCS MÁSOLÁSA", "#ff2a45"), no = button("KÉSŐBB", "transparent");
    yes.onclick = () => { copy(cmd); state.textContent = "Másolva. Nyisd meg a PowerShellt, illeszd be, és nyomj Entert."; };
    no.onclick = () => veil.remove();
    box.append(make("div", "font-size:11px;letter-spacing:.4em;color:#8b94a7", "ÚJ VERZIÓ ELÉRHETŐ"),
      make("div", "font-size:30px;font-weight:800;margin:8px 0", VERSION + " → " + info.version),
      make("div", "font-size:13px;color:#aeb6c4;white-space:pre-line", String(info.notes || "").slice(0, 400)),
      make("pre", "text-align:left;white-space:pre-wrap;word-break:break-all;background:#000;padding:10px;font-size:11px;user-select:text", cmd), state, yes, no);
    veil.append(box); document.body.append(veil);
  }
  async function checkUpdate(manual) {
    try {
      const res = await fetch(UPDATE_URL("version.json"), { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const info = await res.json();
      if (!/^\d+\.\d+\.\d+$/.test(info.version) || !newer(info.version, VERSION)) { if (manual) note(`naprakész (${VERSION})`); return; }
      if (!manual && localStorage.getItem("phantom-deck:bad") === info.version) return;
      showNotice(info);
    } catch { if (manual) note("a frissítés nem ellenőrizhető"); }
  }
  setTimeout(() => cfg.updates && checkUpdate(false), 12000);
  setInterval(() => cfg.updates && checkUpdate(false), 3 * 3600000);

