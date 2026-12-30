  /* ---------- panel ---------- */
  document.head.appendChild(document.createElement("style")).textContent = `
    .zp { display:grid; grid-template-columns:130px 1fr; gap:20px; height:56vh; }
    .zp nav, .zp main { display:flex; flex-direction:column; overflow:auto; }
    .zp button { background:rgba(255,255,255,.06); color:#fff; border:0; border-radius:8px; padding:8px 12px; cursor:pointer; }
    .zp button:hover, .zp button.on { background:#fff; color:#000; }
    .zp nav { gap:4px; } .zp nav button { text-align:left; }
    .zp label { display:grid; grid-template-columns:1fr 200px 36px; align-items:center; gap:10px; padding:9px 2px; }
    .zp input, .zp select, .zp textarea { width:100%; accent-color:#fff; background:#161616; color:#fff; border:0; border-radius:6px; padding:5px; }
    .zp input[type=range] { padding:0; background:none; }
    .zp input[type=checkbox] { appearance:none; width:36px; height:20px; border-radius:20px; justify-self:end; cursor:pointer;
      background:radial-gradient(circle at 10px 10px,#fff 7px,transparent 8px) #444; }
    .zp input[type=checkbox]:checked { background:radial-gradient(circle at 26px 10px,#000 7px,transparent 8px) #fff; }
    .zp .row { display:flex; flex-wrap:wrap; gap:8px; padding:10px 0; }
    .zp footer { grid-column:1/-1; text-align:center; opacity:.5; font-size:11px; letter-spacing:2px; }`;

  const R = (k, l, min, max) => ["range", k, l, { min, max }];
  const C = (k, l) => ["checkbox", k, l];
  const T = (k, l) => ["text", k, l];
  const BTN = list => ["buttons", list];
  const preset = o => () => { Object.assign(cfg, o); save(); open(); };
  const clean = { dim: 90, blur: 0, sat: 100, con: 100, hue: 0, gray: 0, vig: 0, tintA: 0, ui: 100, main: 100 };

  const TABS = {
    "Háttér": [["select", "source", "Forrás", [["link", "Saját link"], ["cover", "Aktuális borító"], ["slides", "Diavetítés"], ["file", "Saját kép a gépről"]]], ["custom", () => picker("Kép kiválasztása…", "image/*", useImage)],
      T("url", "Kép linkje"), ["area", "slides", "Diák (soronként egy link)"], R("slideMin", "Váltás (perc)", 1, 60),
      ["select", "fit", "Illesztés", [["stretch", "Nyújtott"], ["cover", "Kitöltő"], ["contain", "Teljes kép"]]],
      R("posX", "Vízszintes pozíció", 0, 100), R("posY", "Függőleges pozíció", 0, 100), R("zoom", "Nagyítás %", 100, 160), C("drift", "Lassú mozgás")],
    "Képszűrők": [R("dim", "Fényerő", 20, 140), R("con", "Kontraszt", 50, 160), R("sat", "Színtelítettség", 0, 200), R("blur", "Elmosás", 0, 25),
      R("hue", "Színforgatás", 0, 360), R("gray", "Fekete-fehér", 0, 100), R("vig", "Sötét szélek", 0, 90), ["color", "tint", "Fátyol színe"], R("tintA", "Fátyol erőssége", 0, 60),
      BTN([["Tiszta", preset(clean)], ["Éjszaka", preset({ ...clean, dim: 50, sat: 70, vig: 60 })], ["Neon", preset({ ...clean, sat: 180, con: 120, tintA: 12 })], ["Film", preset({ ...clean, gray: 100, con: 125, vig: 50 })]])],
    "Felület": [["color", "accent", "Kiemelőszín"], R("main", "Tartalom láthatósága", 5, 100), R("ui", "Könyvtár és lejátszó", 5, 100), R("radius", "Képek lekerekítése", 0, 30),
      ["select", "font", "Betűtípus", [["", "Alap"], ["Bahnschrift", "Bahnschrift"], ["'Cascadia Code'", "Cascadia"], ["Georgia", "Georgia"]]],
      C("side", "Jobb oldali panel"), C("lift", "Kártyák emelkedése"), C("round", "Kerek borító"), C("spin", "Forgó borító"),
      C("mark", "Készítő felirata"), R("markA", "Felirat láthatósága", 10, 100), R("markSize", "Felirat mérete", 9, 40)],
    "Hang": [R("cap", "Maximális hangerő %", 5, 100), C("night", "Éjszakai hangerőkorlát"), R("nightFrom", "Éjszaka kezdete (óra)", 0, 23),
      R("nightTo", "Éjszaka vége (óra)", 0, 23), R("nightCap", "Éjszakai maximum %", 0, 100), R("step", "Alt+↑↓ lépésköz %", 1, 20), C("fade", "Halkulás az időzítő végén"),
      BTN([[15, 30, 45, 60, 90].map(m => [`${m} perc`, () => { sleepAt = Date.now() + m * 60000; note(`leállás ${m} perc múlva`); }]), [["Időzítő ki", () => { sleepAt = 0; note("időzítő ki"); }]]].flat())],
    "Lejátszás": [R("intro", "Intro átugrása (mp)", 0, 60), R("outro", "Outro átugrása (mp)", 0, 60), R("minLen", "Rövidebbek átugrása (mp)", 0, 180),
      C("explicit", "Explicit dalok átugrása"), T("block", "Tiltott szavak (vesszővel)"),
      BTN([["A–B ismétlés", loopMark], ["Megállás a dal végén", () => { stopAfter = true; note("megállok a dal végén"); }],
        ["Keverés", () => P.toggleShuffle()], ["Ismétlés", () => P.toggleRepeat()], ["Kedvelés", () => P.toggleHeart()],
        ["Cím másolása", () => { copy(`${meta().artist_name} – ${meta().title}`); note("másolva"); }]])],
    "Extra": [C("keys", "Gyorsgombok (Alt+…)"), R("jump", "Alt+←→ ugrás (mp)", 1, 60), R("breakMin", "Szünet emlékeztető (perc)", 0, 120),
      ["info", () => `Ma hallgatva: ${Math.floor((stats[new Date().toLocaleDateString("sv")] || 0) / 60)} perc · Összesen: ${(Object.values(stats).reduce((x, y) => x + y, 0) / 3600).toFixed(1)} óra`],
      ["info", () => "Alt+B panel · Alt+H UI elrejtése · Alt+L A–B pont"],
      BTN([["Beállítások mentése vágólapra", () => { copy(JSON.stringify(cfg)); note("kimásolva"); }],
        ["Betöltés vágólapról", async () => { try { cfg = { ...DEF, ...JSON.parse(await (S.Platform?.ClipboardAPI?.paste?.() ?? navigator.clipboard.readText())) }; save(); open(); } catch { note("hibás adat"); } }],
        ["Alaphelyzet", preset(DEF)]])]
  };

  function control(entry) {
    try { return controlRaw(entry); }
    catch (e) { console.error(NAME, e); return el("div", "color:#ff2a45", "Hiba ebben a beállításban: " + e.message); }
  }
  function controlRaw([type, key, label, extra]) {
    if (type === "custom") return key();
    const el = document.createElement("div");
    if (type === "info") { el.textContent = key(); el.className = "row"; return el; }
    if (type === "buttons") {
      el.className = "row";
      for (const [name, fn] of key) { const x = el.appendChild(document.createElement("button")); x.textContent = name; x.onclick = fn; }
      return el;
    }
    const wrap = document.createElement("label"), out = document.createElement("small");
    const i = document.createElement(type === "select" ? "select" : type === "area" ? "textarea" : "input");
    if (type === "select") extra.forEach(([v, n]) => i.add(new Option(n, v)));
    else if (type !== "area") Object.assign(i, { type, ...extra });
    if (type === "checkbox") i.checked = cfg[key]; else i.value = cfg[key];
    if (type === "range") out.textContent = cfg[key];
    i.addEventListener(type === "range" || type === "color" ? "input" : "change", () => {
      cfg[key] = type === "checkbox" ? i.checked : type === "range" ? Number(i.value) : i.value.trim();
      if ((key === "posX" || key === "posY") && cfg.fit === "stretch") cfg.fit = "cover";
      if (type === "range") out.textContent = i.value;
      save();
    });
    wrap.append(label, i, out);
    return wrap;
  }

  let tab = "Kinézet";
  function open() {
    const root = document.createElement("div"), nav = document.createElement("nav"), body = document.createElement("main"), foot = document.createElement("footer");
    root.className = "zp"; foot.innerHTML = `<svg viewBox="0 20 200 160" width="34" height="28" fill="none">${LAYERS}</svg><br>${TAG}`;
    const show = name => {
      tab = name;
      body.replaceChildren(...TABS[name].map(control));
      [...nav.children].forEach(x => x.classList.toggle("on", x.textContent === name));
    };
    const search = nav.appendChild(el("input", "background:#161616;color:#fff;border:0;border-radius:6px;padding:7px;width:100%"));
    search.placeholder = "Keresés…";
    search.oninput = () => search.value.trim() ? searchSettings(search.value.trim(), body) : show(tab);
    for (const name of Object.keys(TABS)) { const x = nav.appendChild(document.createElement("button")); x.textContent = name; x.onclick = () => show(name); }
    show(tab);
    root.append(nav, body, foot);
    S.PopupModal.display({ title: NAME, content: root, isLarge: true });
  }

