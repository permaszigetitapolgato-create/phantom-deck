  /* ========== 2.3: kereső, napló, előzmények, pillanatok, fókusz, újdonságok, varázsló ========== */
  const errors = [];
  addEventListener("error", e => { errors.push(`${new Date().toISOString()} ${e.message}`); errors.splice(0, errors.length - 20); });
  addEventListener("unhandledrejection", e => { errors.push(`${new Date().toISOString()} ${e.reason?.message || e.reason}`); errors.splice(0, errors.length - 20); });
  function report() {
    const missing = NEEDED.filter(q => !document.querySelector(q));
    copy([`${NAME} ${VERSION}`, navigator.userAgent, `Hiányzó elemek: ${missing.join(", ") || "nincs"}`, "Utolsó hibák:", ...(errors.length ? errors : ["nincs"])].join("\n"));
    note("hibajelentés a vágólapon");
  }

  const rowButton = (text, fn) => { const b = el("button", "text-align:left;margin:3px 0", text); b.onclick = fn; return b; };
  const clock = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
  const history = load(KEY + ":history", []), marks = load(KEY + ":marks", []);
  function record() {
    const uri = P.data?.item?.uri, title = meta().artist_name + " – " + meta().title;
    if (!uri || history[0]?.uri === uri) return;
    history.unshift({ uri, title }); history.length = Math.min(history.length, 50); store("history", history);
  }
  on("songchange", record); setTimeout(record, 1500); setInterval(record, 5000);
  function historyList() {
    const box = el("div", "display:flex;flex-direction:column");
    let shown = "";
    const fill = () => {
      record();
      const key = history[0]?.uri + history.length;
      if (key === shown) return;
      shown = key;
      box.replaceChildren(...(history.length ? history.map(h => rowButton(h.title, () => playUri(h.uri))) : [el("div", "", "Indits el egy dalt.")]));
    };
    fill();
    const timer = setInterval(() => box.isConnected ? fill() : clearInterval(timer), 1000);
    return box;
  }
  function addMark() {
    const uri = P.data?.item?.uri;
    if (!uri) return;
    marks.unshift({ uri, pos: P.getProgress(), title: `${meta().artist_name} – ${meta().title}` });
    marks.length = Math.min(marks.length, 50); store("marks", marks); note("pillanat elmentve"); open();
  }
  function markList() {
    const box = el("div", "display:flex;flex-direction:column");
    marks.forEach((m, i) => {
      const row = el("div", "display:flex;gap:6px");
      const go = rowButton(`${clock(m.pos)}  ${m.title}`, async () => { await playUri(m.uri); setTimeout(() => P.seek(m.pos), 800); });
      go.style.flex = "1";
      row.append(go, rowButton("✕", () => { marks.splice(i, 1); store("marks", marks); open(); }));
      box.append(row);
    });
    return box;
  }

  let focusTimer = null;
  function focus(work, rest) {
    clearTimeout(focusTimer);
    if (!work) return note("fókusz időzítő kikapcsolva");
    note(`fókusz: ${work} perc`); P.play();
    focusTimer = setTimeout(() => {
      P.pause(); note(`szünet: ${rest} perc`);
      focusTimer = setTimeout(() => focus(work, rest), rest * 60000);
    }, work * 60000);
  }

  function card(title, children) {
    const veil = el("div", "position:fixed;inset:0;z-index:9700;display:grid;place-items:center;background:rgba(2,3,6,.75);font-family:Bahnschrift,sans-serif;color:#fff");
    const box = el("div", "width:min(440px,90vw);padding:30px;text-align:center;background:#090b11;border:1px solid #232a3a;border-top:3px solid #ff2a45;border-radius:6px");
    const logo = el("div"); logo.innerHTML = `<svg viewBox="0 20 200 160" width="80" height="64" fill="none">${LAYERS}</svg>`;
    box.append(logo, el("div", "font-size:22px;font-weight:800;margin:10px 0 16px", title), ...children);
    veil.append(box); document.body.append(veil);
    box.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.85,.2,1)" });
    return veil;
  }
  const choice = (text, fn) => rowButton(text, fn);
  async function whatsNew() {
    let notes = "Kereső, előzmények, pillanatok, fókusz időzítő, hibajelentő és beállítás-varázsló.";
    try { const info = await (await fetch(UPDATE_URL("version.json"), { cache: "no-store" })).json(); if (info.version === VERSION && info.notes) notes = String(info.notes).slice(0, 600); } catch {}
    const ok = choice("RENDBEN", () => veil.remove());
    const veil = card(`Mi újság: ${VERSION}`, [el("div", "color:#aeb6c4;white-space:pre-line;line-height:1.7;margin-bottom:16px", notes), ok]);
  }
  function wizard() {
    const steps = [["Válassz stílust", Object.keys(STYLES), n => { Object.assign(cfg, STYLES[n]); save(); }],
      ["Válassz profilt", Object.keys(profiles), n => useProfile(n)],
      ["Legyen indítóképernyő?", ["Igen", "Nem"], n => { cfg.splash = n === "Igen"; save(); }]];
    let at = 0, veil;
    const show = () => {
      veil?.remove();
      if (at >= steps.length) return note("beállítás kész");
      const [title, options, pick] = steps[at], list = el("div", "display:flex;flex-wrap:wrap;gap:8px;justify-content:center");
      for (const o of options) list.append(choice(o, () => { pick(o); at++; show(); }));
      veil = card(`${at + 1}/3 · ${title}`, [list, choice("Kihagyás", () => veil.remove())]);
    };
    show();
  }
  const seen = localStorage.getItem("phantom-deck:seen");
  setTimeout(() => { if (seen && seen !== VERSION) whatsNew(); else if (!seen && !S.LocalStorage.get(KEY)) wizard(); else if (!seen) whatsNew(); }, 7500);
  localStorage.setItem("phantom-deck:seen", VERSION);

  function searchSettings(query, body) {
    const q = query.toLowerCase(), found = [];
    for (const entries of Object.values(TABS))
      for (const entry of entries)
        if (["range", "checkbox", "text", "select", "color", "area"].includes(entry[0]) && entry[2].toLowerCase().includes(q)) found.push(entry);
    body.replaceChildren(...(found.length ? found.map(control) : [el("div", "", "Nincs találat.")]));
  }

  TABS["Előzmények"] = [["custom", historyList]];
  TABS["Pillanatok"] = [BTN([["Mostani pillanat mentése", addMark]]), ["custom", markList]];
  TABS["Fókusz"] = [["info", () => "A zene a munkaidő végén megáll, a szünet után újraindul."],
    BTN([["25 / 5 perc", () => focus(25, 5)], ["50 / 10 perc", () => focus(50, 10)], ["Leállítás", () => focus(0)]])];
  TABS["Segítség"] = [BTN([["Hibajelentés másolása", report], ["Mi újság", () => { S.PopupModal.hide(); whatsNew(); }], ["Beállítás-varázsló", () => { S.PopupModal.hide(); wizard(); }]])];

function selfTest() {
    const checks = {
      "dal adatai": () => P.data?.item?.uri && meta().title, "lejatszas inditasa": () => P.playUri || S.Platform?.PlayerAPI?.play,
      "hangero": () => Number.isFinite(P.getVolume()), "pozicio": () => Number.isFinite(P.getProgress()),
      "keveres": () => P.toggleShuffle, "kedveles": () => P.toggleHeart, "lista azonosito": () => context(),
      "vagolap": () => S.Platform?.ClipboardAPI || navigator.clipboard, "tarolo": () => (store("test", 1), true),
      "lejatszo sav": () => document.querySelector(".Root__now-playing-bar"), "borito kep": () => document.querySelector('.Root__now-playing-bar img[src*="/image/"]'),
      "jobb panel": () => document.querySelector(".Root__right-sidebar")
    };
    const text = [NAME + " " + VERSION, ...Object.entries(checks).map(([n, f]) => { try { return (f() ? "OK    " : "HIBA  ") + n; } catch (e) { return "HIBA  " + n + ": " + e.message; } })].join("\n");
    copy(text);
    S.PopupModal.display({ title: NAME + " · önteszt", content: el("pre", "white-space:pre-wrap;user-select:text", text), isLarge: true });
  }
  TABS["Segítség"].unshift(BTN([["Önteszt futtatása", selfTest]]));

