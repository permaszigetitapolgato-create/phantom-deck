  /* teljes képernyős rétegek */
  let layer = null, layerTimer = null;
  function closeLayer() { clearInterval(layerTimer); layer?.remove(); layer = null; }
  function openLayer(bg) {
    closeLayer();
    layer = el("div", `position:fixed;inset:0;z-index:9500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#fff;text-align:center;text-shadow:0 2px 12px #000;background:${bg}`);
    document.body.append(layer); return layer;
  }
  async function lyricsMode() {
    if (layer) return closeLayer();
    const box = openLayer("rgba(0,0,0,.55)");
    box.onclick = closeLayer;
    let shownFor = "", lines = [], synced = false, rows = [];
    async function tick() {
      const uri = P.data?.item?.uri || "";
      if (uri !== shownFor) {
        shownFor = uri; rows = []; box.replaceChildren(el("div", "font-size:22px", "Dalszöveg betöltése…"));
        try {
          const got = await getLyrics(uri);
          if (layer !== box || uri !== shownFor) return;
          lines = got.lines; synced = got.synced;
          rows = Array.from({ length: 7 }, () => el("div", "font:700 min(4vw,40px) Bahnschrift,sans-serif;padding:0 8vw;min-height:1.2em"));
          box.replaceChildren(...rows);
        } catch { if (layer === box) box.replaceChildren(el("div", "font-size:22px", "Ehhez a dalhoz nem érhető el dalszöveg.")); return; }
      }
      if (!rows.length) return;
      const pos = P.getProgress();
      let now = synced ? lines.findLastIndex(l => Number(l.startTimeMs) <= pos) : Math.floor(pos / Math.max(1, P.getDuration()) * lines.length);
      rows.forEach((r, i) => { r.textContent = lines[now + i - 3]?.words || ""; r.style.opacity = i === 3 ? 1 : 0.6 - Math.abs(i - 3) * 0.14; });
    }
    tick(); layerTimer = setInterval(tick, 300);
  }
  let idleSince = Date.now(), ambientOpen = false;
  function ambient() {
    const box = openLayer("rgba(3,3,6,.88)");
    ambientOpen = true;
    const clock = el("div", "font:200 min(16vw,170px) Bahnschrift,sans-serif"), art = el("img", "width:200px;height:200px;border-radius:14px"), name = el("div", "font-size:18px");
    const logo = el("div"); logo.innerHTML = `<svg viewBox="0 20 200 160" width="64" height="52" fill="none">${LAYERS}</svg>`;
    box.append(logo, clock, art, name, el("div", "opacity:.45;font-size:11px;letter-spacing:.3em", TAG));
    const tick = () => {
      clock.textContent = new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" });
      art.src = (meta().image_url || "").replace("spotify:image:", "https://i.scdn.co/image/");
      name.textContent = `${meta().title || ""} · ${meta().artist_name || ""}`;
    };
    tick(); layerTimer = setInterval(tick, 1000);
  }
  for (const type of ["mousemove", "mousedown", "keydown", "wheel"])
    document.addEventListener(type, () => {
      idleSince = Date.now();
      if (ambientOpen) { ambientOpen = false; closeLayer(); }
    }, true);
  setInterval(() => {
    if (cfg.ambientMin && !layer && !cfg.gaming && Date.now() - idleSince > cfg.ambientMin * 60000) ambient();
  }, 5000);

  function hotkeyList() {
    const box = el("div");
    for (const id of Object.keys(ACTIONS)) {
      const row = el("div", "display:flex;justify-content:space-between;align-items:center;padding:5px 0"), b = el("button", "", `Alt + ${keyOf(id)}`);
      b.onclick = () => {
        b.textContent = "nyomj egy billentyűt…";
        capturing = code => {
          const taken = Object.keys(ACTIONS).find(k => k !== id && keyOf(k) === code);
          if (taken) note(`foglalt: ${ACTIONS[taken][0]}`);
          else if (code !== "Escape") { cfg.hotkeys = { ...cfg.hotkeys, [id]: code }; save(); }
          b.textContent = `Alt + ${keyOf(id)}`;
        };
      };
      row.append(el("span", "", ACTIONS[id][0]), b); box.append(row);
    }
    return box;
  }

  TABS["Témák"] = [C("base", "Beépített letisztult felület"),
    BTN(Object.entries(STYLES).map(([n, look]) => [n, preset(look)])),
    BTN([["Téma mentése fájlba", exportTheme], ["Téma beillesztése vágólapról", async () => applyTheme(await (S.Platform?.ClipboardAPI?.paste?.() ?? navigator.clipboard.readText()))]]),
    ["custom", () => picker("Témafájl megnyitása…", ".json", async f => applyTheme(await f.text()))]];
  TABS["Módok"] = [BTN([["Dalszöveg mód", () => { S.PopupModal.hide(); lyricsMode(); }], ["Ambient mód", () => { S.PopupModal.hide(); setTimeout(ambient, 600); }]]),
    R("ambientMin", "Ambient tétlenség után (perc, 0 = ki)", 0, 30)];
  TABS["Gombok"] = [C("keys", "Gyorsgombok bekapcsolva"), ["custom", hotkeyList]];

