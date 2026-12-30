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
  async function checkUpdate(manual) {
    try {
      const res = await fetch(UPDATE_URL("version.json"), { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const info = await res.json();
      if (!/^\d+\.\d+\.\d+$/.test(info.version) || !newer(info.version, VERSION)) { if (manual) note(`naprakész (${VERSION})`); return; }
      if (!manual && localStorage.getItem("phantom-deck:bad") === info.version) return;
      showUpdate(info, cfg.autoUpdate);
    } catch { if (manual) note("a frissítés nem ellenőrizhető"); }
  }
  async function installUpdate(info, step) {
    step(15, "Letöltés…");
    const res = await fetch(UPDATE_URL("src/zero-panel.js"), { cache: "no-store" });
    if (!res.ok) throw new Error("a letöltés nem sikerült");
    const bytes = await res.arrayBuffer();
    step(55, "Ellenőrzés…");
    const b64 = t => Uint8Array.from(atob(t), ch => ch.charCodeAt(0));
    if (!PUBKEY) throw new Error("ebben a példányban nincs aláíró kulcs");
    const key = await crypto.subtle.importKey("spki", b64(PUBKEY), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    const head = new TextEncoder().encode(info.version + "\n"), signed = new Uint8Array(head.length + bytes.byteLength);
    signed.set(head); signed.set(new Uint8Array(bytes), head.length);
    if (!await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, b64(String(info.signature)), signed)) throw new Error("érvénytelen aláírás");
    let code = new TextDecoder().decode(bytes);
    if (!INSTALL_SPLASH) code = code.replace("const INSTALL_SPLASH = true;", "const INSTALL_SPLASH = false;");
    new Function(code); // szintaxis-ellenőrzés, nem futtatja
    step(85, "Telepítés…");
    localStorage.setItem("phantom-deck:update", JSON.stringify({ version: info.version, code }));
    step(100, "Kész, újraindítás…");
    setTimeout(() => location.reload(), 900);
  }
  function showUpdate(info, automatic) {
    if (prompting) return;
    prompting = true;
    closeLayer();
    const veil = el("div", "position:fixed;inset:0;z-index:9800;display:grid;place-items:center;background:rgba(2,3,6,.78);font-family:Bahnschrift,sans-serif;color:#fff");
    const card = el("div", "position:relative;width:min(440px,90vw);padding:34px 34px 28px;text-align:center;background:#090b11;border:1px solid #232a3a;border-radius:6px;box-shadow:0 30px 90px #000");
    for (const [y, x] of [["top", "left"], ["top", "right"], ["bottom", "left"], ["bottom", "right"]])
      card.append(el("div", `position:absolute;${y}:-1px;${x}:-1px;width:22px;height:22px;border-${y}:2px solid #ff2a45;border-${x}:2px solid #ff2a45`));
    const logo = el("div"); logo.innerHTML = `<svg viewBox="0 20 200 160" width="96" height="77" fill="none">${LAYERS}</svg>`;
    const status = el("div", "min-height:20px;margin:14px 0 8px;font:12px Consolas,monospace;color:#35e0ff");
    const track = el("div", "height:3px;background:#1a1f2c"), fill = el("div", "height:100%;width:0;background:linear-gradient(90deg,#ff2a45,#35e0ff);transition:width .4s");
    track.append(fill);
    const notes = el("div", "font-size:13px;line-height:1.7;color:#aeb6c4;white-space:pre-line", String(info.notes || "").slice(0, 600));
    const button = (text, bg) => el("button", `margin:18px 6px 0;padding:11px 22px;border:1px solid ${bg || "#2b3242"};border-radius:3px;background:${bg || "transparent"};color:#fff;cursor:pointer;font:700 13px Bahnschrift,sans-serif;letter-spacing:.12em`, text);
    const yes = button("TELEPÍTÉS", "#ff2a45"), later = button("KÉSŐBB");
    const close = () => { veil.remove(); prompting = false; };
    later.onclick = close;
    yes.onclick = async () => {
      yes.disabled = later.disabled = true;
      try { await installUpdate(info, (pct, text) => { fill.style.width = pct + "%"; status.textContent = text; }); }
      catch (err) { status.style.color = "#ff2a45"; status.textContent = `HIBA: ${err.message}`; fill.style.width = "0"; later.disabled = yes.disabled = false; }
    };
    card.append(logo, el("div", "font-size:11px;letter-spacing:.5em;color:#8b94a7;margin-top:8px", "ÚJ VERZIÓ ELÉRHETŐ"),
      el("div", "font-size:34px;font-weight:800;margin:8px 0 12px", `${VERSION}  →  ${info.version}`), notes, status, track, yes, later,
      el("div", "margin-top:16px;font-size:10px;opacity:.4;letter-spacing:.2em", TAG));
    veil.append(card); document.body.append(veil);
    card.animate([{ opacity: 0, transform: "translateY(30px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "cubic-bezier(.2,.85,.2,1)" });
    logo.animate([{ transform: "translateY(-4px)" }, { transform: "translateY(4px)" }], { duration: 1600, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
    if (automatic) yes.click();
  }
  setTimeout(() => !EXTERNAL_UPDATER && cfg.updates && checkUpdate(false), 12000);
  setInterval(() => !EXTERNAL_UPDATER && cfg.updates && checkUpdate(false), 3 * 3600000);

