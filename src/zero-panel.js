// PHANTOM DECK (Spicetify extension) - created by mateosz
(function phantomDeck() {
  const BUILD = "2.5.1";
  if (!window.__pdUpdate) { if (window.__pdLoaded) return; window.__pdLoaded = true; }
  try {
    const update = JSON.parse(localStorage.getItem("phantom-deck:update"));
    if (update && update.version.localeCompare(BUILD, undefined, { numeric: true }) > 0) {
      const tries = Number(localStorage.getItem("phantom-deck:tries") || 0);
      if (tries >= 5) throw new Error("a frissites otszor nem indult el");
      localStorage.setItem("phantom-deck:tries", tries + 1);
      localStorage.setItem("phantom-deck:pending", update.version);
      window.__pdUpdate = true;
      try { new Function(update.code)(); } finally { window.__pdUpdate = false; }
      return;
    }
  } catch (err) {
    console.error("PHANTOM DECK: visszaállás a beépített verzióra", err);
    const bad = localStorage.getItem("phantom-deck:pending");
    if (bad) localStorage.setItem("phantom-deck:bad", bad);
    localStorage.removeItem("phantom-deck:update");
    localStorage.removeItem("phantom-deck:pending"); localStorage.removeItem("phantom-deck:tries");
  }

(function boss() {
  const S = window.Spicetify;
  if (!(S?.Topbar && S?.PopupModal && S?.Player && S?.LocalStorage)) return setTimeout(boss, 300);

  const INSTALL_SPLASH = true;
  const EXTERNAL_UPDATER = false; // a telepito allitja igazra
  const VERSION = "2.5.1";
  const PUBKEY = "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAELlvNiitDJzvYGm0Bw9ypTDI9CcDAzb5POhik5B74lFY8RVeHz/1ZD2Z4Gx33j65KhuarFxZAUmnm68lpmbOk8g=="; // a "node forge.mjs keys" tölti ki
  const REPO = "permaszigetitapolgato-create/phantom-deck"; // a frissítés CSAK innen jöhet
  const BASE_CSS = "/* ===== ZERO: Spicetify UI ===== */\n\n/* 1. Be\u00e1ll\u00edt\u00e1sok: itt hangolhatod */\n.Root {\n  --bg-url: url(\"https://images.steamusercontent.com/ugc/10113173347311594691/872D26B78C2355A06EDAE799D91C227602502D86/\");\n  --bg-light: 0.85;                 /* k\u00e9p f\u00e9nyereje, 1 = eredeti */\n  --glass: rgba(10, 10, 12, 0.42);  /* kisebb utols\u00f3 sz\u00e1m = jobban l\u00e1tszik a k\u00e9p */\n  --hover: rgba(255, 255, 255, 0.09);\n  --line: rgba(255, 255, 255, 0.08);\n  --radius: 12px;\n  position: relative !important;\n  isolation: isolate !important;\n  background: #000 !important;\n}\n\n/* 2. H\u00e1tt\u00e9rk\u00e9p */\n.Root::before {\n  content: \"\" !important;\n  position: fixed !important;\n  inset: 0 !important;\n  z-index: -1 !important;\n  background: var(--bg-url) 0 0 / 100% 100% no-repeat !important;\n  filter: brightness(var(--bg-light)) !important;\n  pointer-events: none !important;\n}\n\n/* 3. \u00c1tl\u00e1tsz\u00f3 alapr\u00e9tegek */\n.Root__top-container, .Root__globalNav, .Root__nav-bar, .Root__main-view,\n.Root__right-sidebar, .Root__now-playing-bar,\n.Root__nav-bar *:is(.main-yourLibraryX-library, .main-yourLibraryX-libraryContainer, .main-yourLibraryX-header),\n.main-nowPlayingBar-container, .main-nowPlayingBar-nowPlayingBar,\n.main-nowPlayingView-section, .main-view-container,\n.main-view-container__scroll-node, .main-view-container__scroll-node > div,\n.main-view-container__scroll-node-child, .main-home-content,\n.main-home-filterChipsSection, .main-trackList-trackListHeader,\n.main-actionBar-ActionBar {\n  background: transparent !important;\n}\n\n.Root__top-container, .Root__top-container .encore-dark-theme {\n  --background-base: transparent !important;\n}\n\n.under-main-view, .main-home-homeHeader, .main-entityHeader-backgroundColor,\n.main-entityHeader-overlay, .main-entityHeader-background,\n.main-actionBarBackground-background, .main-topBar-background,\n.main-home-filterChipsSection::before, .main-home-filterChipsSection::after {\n  display: none !important;\n}\n\n/* 4. Panelek */\n.Root__nav-bar, .Root__main-view, .Root__right-sidebar, .Root__now-playing-bar {\n  background: var(--glass) !important;\n  border: 1px solid var(--line) !important;\n  border-radius: var(--radius) !important;\n}\n.Root__now-playing-bar { margin: 0 8px 8px !important; }\n\n/* 5. K\u00e1rty\u00e1k \u00e9s dalsorok */\n.main-card-card, .main-trackList-trackListRow {\n  background: transparent !important;\n  border-radius: 8px !important;\n  transition: background-color .15s !important;\n}\n.main-card-card:hover, .main-card-card:focus-within,\n.main-trackList-trackListRow:hover,\n.main-trackList-trackListRow[aria-selected=\"true\"] {\n  background: var(--hover) !important;\n}\n\n/* 6. Keres\u0151 \u00e9s g\u00f6rget\u0151s\u00e1v */\n.Root__globalNav input {\n  background: var(--glass) !important;\n  border: 1px solid var(--line) !important;\n}\n.os-scrollbar-handle {\n  background: rgba(255, 255, 255, 0.25) !important;\n  width: 4px !important;\n  border-radius: 4px !important;\n}\n\n/* 7. Feh\u00e9r vez\u00e9rl\u0151k */\n[data-testid=\"play-button\"] > span {\n  background: #fff !important;\n  color: #000 !important;\n}\n.playback-bar, .volume-bar {\n  --fg-color: #fff !important;\n  --is-active-fg-color: #fff !important;\n}\n\n/* 8. Olvashat\u00f3s\u00e1g */\n.Root__main-view, .Root__nav-bar, .Root__now-playing-bar {\n  text-shadow: 0 1px 3px rgba(0, 0, 0, .7);\n}\n\n/* ===== ZERO: mintha nem is lenne UI ===== */\n.Root {\n  --dim: 0.82;                       /* k\u00e9p f\u00e9nyereje, 1 = eredeti */\n  --ease: cubic-bezier(.2, .8, .2, 1);\n}\n.Root::before { filter: brightness(var(--dim)) !important; }\n\n/* Nincs doboz, nincs keret */\n.Root__nav-bar, .Root__main-view, .Root__right-sidebar, .Root__now-playing-bar,\n.Root__globalNav input, .main-card-card,\n.Root__right-sidebar aside, .Root__right-sidebar aside * ,\n.Root__nav-bar [class*=\"yourLibrary\"] {\n  background-color: transparent !important;\n  background-image: none !important;\n  border-color: transparent !important;\n  box-shadow: none !important;\n}\n\n/* A sz\u00f6veg saj\u00e1t \u00e1rny\u00e9kt\u00f3l marad olvashat\u00f3 */\n.Root__main-view, .Root__nav-bar, .Root__right-sidebar,\n.Root__now-playing-bar, .Root__globalNav {\n  text-shadow: 0 0 2px rgba(0,0,0,.9), 0 1px 10px rgba(0,0,0,.85);\n}\n.Root__globalNav svg, .Root__now-playing-bar svg, .main-actionBar-ActionBar svg {\n  filter: drop-shadow(0 1px 3px rgba(0,0,0,.9));\n}\n\n/* Bor\u00edt\u00f3k lebegnek */\n.main-card-card img { box-shadow: 0 10px 30px rgba(0,0,0,.45) !important; }\n.main-card-card { transition: transform .3s var(--ease) !important; }\n.main-card-card:hover { transform: translateY(-6px); }\n\n/* Keres\u0151: egyetlen hajsz\u00e1lvonal */\n.Root__globalNav input {\n  border-radius: 0 !important;\n  border-bottom: 1px solid rgba(255,255,255,.3) !important;\n}\n\n/* Dalsorok: r\u00e1mutat\u00e1sra finom vonal rajzol\u00f3dik */\n.main-trackList-trackListHeaderRow { border-bottom-color: transparent !important; }\n[data-testid=\"tracklist-row\"] {\n  background: linear-gradient(#fff 0 0) left bottom / 0% 1px no-repeat !important;\n  transition: background-size .4s var(--ease) !important;\n}\n[data-testid=\"tracklist-row\"]:hover { background-size: 100% 1px !important; }\n\n/* Feh\u00e9r, csendes vez\u00e9rl\u0151k */\n.playback-bar, .volume-bar { --fg-color: #fff !important; --is-active-fg-color: #fff !important; }\n[data-testid=\"control-button-playpause\"] { transition: transform .25s var(--ease) !important; }\n[data-testid=\"control-button-playpause\"]:hover { transform: scale(1.1); }\n.os-scrollbar { opacity: 0 !important; }\n.Root__main-view:hover .os-scrollbar { opacity: 1 !important; }\n\n/* Egyszeri, puha megjelen\u00e9s */\n.Root__top-container { animation: appear .8s var(--ease) backwards; }\n@keyframes appear { from { opacity: 0; } }\n";
  const NAME = "PHANTOM DECK", TAG = "created by mateosz", KEY = "zero-panel", P = S.Player;
  const DEF = {
    source: "link", url: "", slides: "", slideMin: 5, fit: "stretch", posX: 50, posY: 20, zoom: 100, drift: false,
    dim: 82, blur: 0, sat: 100, con: 100, hue: 0, gray: 0, vig: 0, tint: "#ff2a45", tintA: 0,
    accent: "#ffffff", ui: 100, main: 100, radius: 8, font: "", side: true, lift: true, spin: false, round: false,
    mark: true, markA: 45, markSize: 13,
    cap: 100, night: false, nightFrom: 22, nightTo: 7, nightCap: 35, step: 5, fade: true,
    intro: 0, outro: 0, minLen: 0, explicit: false, block: "",
    keys: true, jump: 10, breakMin: 0,
    base: true, ambientMin: 0, repo: REPO, autoUpdate: false, selfcheck: true, updates: true, remote: false, remotePin: "", hotkeys: {}, gaming: false, autoAccent: false, mini: false, autoProfile: false, splash: true
  };
  const load = (k, d) => { try { return JSON.parse(S.LocalStorage.get(k)) ?? d; } catch { return d; } };
  let cfg = { ...DEF, ...load(KEY, {}) };
  const stats = load(KEY + ":stats", {});
  const note = m => S.showNotification(`${NAME} · ${m}`);
  const meta = () => {
    const i = P.data?.item || P.data?.track, m = i?.metadata || {};
    return { ...m, title: m.title || i?.name || "", artist_name: m.artist_name || i?.artists?.map(x => x.name).join(", ") || "",
      image_url: m.image_url || i?.images?.[0]?.url || "", is_explicit: m.is_explicit ?? String(!!i?.isExplicit) };
  };
  /* sajat esemenyfigyelo: akkor is mukodik, ha a Spotify nem kuld esemenyt */
  const listeners = { songchange: [], onplaypause: [] };
  const on = (n, f) => listeners[n].push(f);
  const emit = n => listeners[n].forEach(f => { try { f(); } catch (e) { console.error("PHANTOM DECK", e); } });
  let lastUri = P.data?.item?.uri, lastPlay;
  setInterval(() => {
    const uri = P.data?.item?.uri, playing = !!P.isPlaying();
    if (uri && uri !== lastUri) { lastUri = uri; emit("songchange"); }
    if (playing !== lastPlay) { lastPlay = playing; emit("onplaypause"); }
  }, 500);
  const playUri = async uri => {
    try { if (P.playUri) await P.playUri(uri); else await S.Platform.PlayerAPI.play({ uri }, {}, {}); }
    catch (e) { note("nem indithato: " + e.message); }
  };
  async function getLyrics(uri) {
    try {
      const r = await S.CosmosAsync.get("https://spclient.wg.spotify.com/color-lyrics/v2/track/" + uri.split(":")[2] + "?format=json&market=from_token");
      if (r?.lyrics?.lines?.length) return { lines: r.lyrics.lines, synced: r.lyrics.syncType === "LINE_SYNCED" };
    } catch {}
    const m = meta(), q = new URLSearchParams({ artist_name: m.artist_name.split(",")[0], track_name: m.title });
    const d = await (await fetch("https://lrclib.net/api/get?" + q)).json();
    const synced = !!d.syncedLyrics;
    const lines = String(d.syncedLyrics || d.plainLyrics || "").split("\n").map(row => {
      const t = row.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
      return t ? { startTimeMs: (+t[1] * 60 + +t[2]) * 1000, words: t[3] } : { startTimeMs: 0, words: row };
    });
    if (!lines.some(l => l.words)) throw new Error("nincs dalszoveg");
    return { lines, synced };
  }
  const copy = t => S.Platform?.ClipboardAPI?.copy ? S.Platform.ClipboardAPI.copy(t) : navigator.clipboard.writeText(t);

  /* ---------- megjelenés ---------- */
  const base = document.head.appendChild(document.createElement("style"));
  const style = document.head.appendChild(document.createElement("style"));
  let slide = 0, dyn = "";
  function bgUrl() {
    if (cfg.source === "file") return load(KEY + ":image", "");
    if (cfg.source === "cover") {
      const img = meta().image_xlarge_url || meta().image_url || "";
      return img.replace("spotify:image:", "https://i.scdn.co/image/");
    }
    const list = cfg.slides.split(/\s+/).filter(Boolean);
    if (cfg.source === "slides" && list.length) return list[slide % list.length];
    return cfg.url;
  }
  function apply() {
    const url = bgUrl();
    base.textContent = cfg.base ? BASE_CSS : "";
    const size = cfg.fit === "stretch" ? "0 0 / 100% 100%" : `${cfg.posX}% ${cfg.posY}% / ${cfg.fit}`;
    style.textContent = `
      ${url ? `.Root.Root { --bg-url: url(${JSON.stringify(url)}); }` : ""}
      .Root.Root { position: relative; isolation: isolate; }
      .Root.Root::before {
        content: ""; position: fixed; inset: 0; z-index: -1; pointer-events: none;
        background: var(--bg-url) ${size} no-repeat !important;
        filter: brightness(${cfg.dim}%) blur(${cfg.blur}px) saturate(${cfg.sat}%) contrast(${cfg.con}%) hue-rotate(${cfg.hue}deg) grayscale(${cfg.gray}%) !important;
        transform: scale(${cfg.zoom / 100});
        ${cfg.drift ? "animation: zpdrift 40s ease-in-out infinite alternate !important;" : "animation: none !important;"}
      }
      @keyframes zpdrift { to { transform: scale(${cfg.zoom / 100 + 0.07}); } }
      .Root.Root::after {
        content: ""; position: fixed; inset: 0; z-index: -1; pointer-events: none;
        background: radial-gradient(transparent 45%, rgba(0,0,0,${cfg.vig / 100})),
          color-mix(in srgb, ${cfg.tint} ${cfg.tintA}%, transparent);
      }
      .Root .playback-bar, .Root .volume-bar { --fg-color: ${dyn || cfg.accent} !important; --is-active-fg-color: ${dyn || cfg.accent} !important; }
      .Root, .Root .encore-dark-theme { --text-bright-accent: ${dyn || cfg.accent} !important; --essential-bright-accent: ${dyn || cfg.accent} !important; }
      .Root [data-testid="control-button-playpause"], .Root [data-testid="play-button"] > span { background: ${dyn || cfg.accent} !important; color: #000 !important; }
      .Root__nav-bar, .Root__now-playing-bar { opacity: ${cfg.ui / 100}; transition: opacity .25s; }
      .Root__main-view { opacity: ${cfg.main / 100}; transition: opacity .25s; }
      .Root__nav-bar:hover, .Root__now-playing-bar:hover, .Root__main-view:hover { opacity: 1; }
      .Root img { border-radius: ${cfg.radius}px !important; }
      ${cfg.font ? `.Root :is(h1,h2,h3,a,span,p,div,button,input) { font-family: ${cfg.font} !important; }` : ""}
      ${cfg.side ? "" : ".Root__right-sidebar { display: none !important; }"}
      ${cfg.lift ? "" : ".main-card-card:hover { transform: none !important; }"}
      ${cfg.round || cfg.spin ? '.Root .Root__now-playing-bar img[src*="/image/"] { border-radius: 50% !important; }' : ""}
      ${cfg.spin ? '.Root .Root__now-playing-bar img[src*="/image/"] { animation: zpspin 8s linear infinite; }' : ""}
      @keyframes zpspin { to { transform: rotate(1turn); } }
      ${cfg.mark ? `body::after { content: "${TAG}" !important; position: fixed !important; right: 14px !important; bottom: 96px !important;
        top: auto !important; left: auto !important; width: auto !important; height: auto !important; background: none !important; animation: none !important;
        font: 700 ${cfg.markSize}px Bahnschrift, sans-serif; letter-spacing: 1px; color: #fff; opacity: ${cfg.markA / 100};
        text-shadow: 0 1px 6px #000; pointer-events: none; z-index: 9999; }
      .Root__now-playing-bar { position: relative; }
      .Root__now-playing-bar::before { content: "${TAG}"; position: absolute; left: 16px; bottom: 0; font: 10px Bahnschrift, sans-serif; opacity: ${cfg.markA / 100}; pointer-events: none; }` : ""}
    `;
    if (cfg.gaming) style.textContent += `
      *, *::before, *::after { animation: none !important; transition: none !important; }
      .Root.Root::before { filter: brightness(${cfg.dim}%) !important; }`;
    sync();
  }
  const save = () => { S.LocalStorage.set(KEY, JSON.stringify(cfg)); apply(); };

  /* ---------- hang és lejátszás ---------- */
  let sleepAt = 0, stopAfter = false, a = null, b = null, skips = 0, outroDone = false, fading = false;
  const skip = why => { if (skips++ < 8) { P.next(); note(`átugorva: ${why}`); } };
  const setVol = v => P.setVolume(Math.min(1, Math.max(0, v)));

  on("songchange", () => {
    a = b = null; outroDone = false;
    if (stopAfter) { stopAfter = false; setTimeout(() => P.pause(), 200); return; }
    const m = meta(), text = `${m.title} ${m.artist_name}`.toLowerCase();
    const word = cfg.block.toLowerCase().split(",").map(w => w.trim()).filter(Boolean).find(w => text.includes(w));
    if (cfg.explicit && m.is_explicit === "true") return skip("explicit");
    if (word) return skip(word);
    setTimeout(() => {
      if (cfg.minLen && P.getDuration() < cfg.minLen * 1000) return skip("túl rövid");
      skips = 0;
      if (cfg.intro) P.seek(cfg.intro * 1000);
    }, 400);
    if (cfg.source === "cover") apply();
  });

  async function sleepNow() {
    fading = true;
    const v = P.getVolume();
    for (let i = 19; cfg.fade && i >= 0; i--) { setVol(v * i / 20); await new Promise(r => setTimeout(r, 500)); }
    P.pause();
    setTimeout(() => { setVol(v); fading = false; }, 800);
  }

  let secs = 0;
  setInterval(() => {
    const h = new Date().getHours();
    const night = cfg.night && (cfg.nightFrom > cfg.nightTo ? h >= cfg.nightFrom || h < cfg.nightTo : h >= cfg.nightFrom && h < cfg.nightTo);
    const cap = Math.min(cfg.cap, night ? cfg.nightCap : 100) / 100;
    if (!fading && P.getVolume() > cap + 0.01) setVol(cap);
    if (sleepAt && Date.now() >= sleepAt) { sleepAt = 0; sleepNow(); }
    if (!P.isPlaying()) return;
    const pos = P.getProgress(), dur = P.getDuration();
    if (a !== null && b !== null && pos >= b) P.seek(a);
    else if (cfg.outro && !outroDone && dur > cfg.outro * 2000 && dur - pos <= cfg.outro * 1000) { outroDone = true; P.next(); }
    if (++secs % 2) return;
    const day = new Date().toLocaleDateString("sv");
    stats[day] = (stats[day] || 0) + 1;
    if (stats[day] % 30 === 0) S.LocalStorage.set(KEY + ":stats", JSON.stringify(stats));
    if (cfg.breakMin && secs % (cfg.breakMin * 120) === 0) note("tarts egy kis szünetet");
    if (cfg.source === "slides" && !cfg.gaming && secs % (cfg.slideMin * 120) === 0) { slide++; apply(); }
  }, 500);

  const jump = s => P.seek(Math.max(0, P.getProgress() + s * 1000));
  function loopMark() {
    if (a === null) { a = P.getProgress(); note("A pont"); }
    else if (b === null && P.getProgress() > a) { b = P.getProgress(); note("B pont, ismétlés"); }
    else { a = b = null; note("A–B törölve"); }
  }
  const ACTIONS = {
    volUp: ["Hangerő fel", "ArrowUp", () => setVol(P.getVolume() + cfg.step / 100)],
    volDown: ["Hangerő le", "ArrowDown", () => setVol(P.getVolume() - cfg.step / 100)],
    fwd: ["Ugrás előre", "ArrowRight", () => jump(cfg.jump)], back: ["Ugrás vissza", "ArrowLeft", () => jump(-cfg.jump)],
    loop: ["A–B pont", "KeyL", loopMark], panel: ["Panel", "KeyB", () => open()],
    hide: ["Felület elrejtése", "KeyH", () => { cfg.main = cfg.main < 50 ? 100 : 5; cfg.ui = cfg.main; save(); }],
    lyrics: ["Dalszöveg mód", "KeyT", () => lyricsMode()], ambient: ["Ambient mód", "KeyA", () => ambient()]
  };
  const keyOf = id => cfg.hotkeys[id] || ACTIONS[id][1];
  let capturing = null;
  document.addEventListener("keydown", e => {
    if (capturing) {
      if (/^(Alt|Control|Shift|Meta)/.test(e.code)) return;
      e.preventDefault(); e.stopPropagation(); capturing(e.code); capturing = null; return;
    }
    if (!cfg.keys || !e.altKey || e.ctrlKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const id = Object.keys(ACTIONS).find(k => keyOf(k) === e.code);
    if (id) { e.preventDefault(); ACTIONS[id][2](); }
  }, true);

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

  /* ========== EXTRÁK ========== */
  const store = (k, v) => S.LocalStorage.set(`${KEY}:${k}`, JSON.stringify(v));
  const el = (tag, css = "", text = "") => { const n = document.createElement(tag); n.style.cssText = css; n.textContent = text; return n; };
  const today = (back = 0) => new Date(Date.now() - back * 864e5).toLocaleDateString("sv");

  /* profilok */
  const LOOK = ["source", "url", "dim", "blur", "sat", "con", "hue", "gray", "vig", "tintA", "accent", "ui", "main", "cap", "drift", "spin", "gaming"];
  const profiles = load(KEY + ":profiles", {
    Gaming: { gaming: true, dim: 70, drift: false, spin: false, cap: 60 },
    "Éjszaka": { gaming: false, dim: 45, sat: 70, vig: 60, cap: 35 },
    Chill: { gaming: false, dim: 85, sat: 110, vig: 30, cap: 80, drift: true }
  });
  const useProfile = n => { Object.assign(cfg, profiles[n]); save(); note(`profil: ${n}`); };
  const saveProfile = n => { profiles[n] = Object.fromEntries(LOOK.map(k => [k, cfg[k]])); store("profiles", profiles); note(`${n} elmentve`); };
  let period = "";
  setInterval(() => {
    if (!cfg.autoProfile) { period = ""; return; }
    const h = new Date().getHours(), now = h >= 22 || h < 7 ? "Éjszaka" : "Chill";
    if (now !== period) useProfile(period = now);
  }, 5000);

  /* borító színe */
  let accentFor = "";
  function pickAccent() {
    const src = (meta().image_url || "").replace("spotify:image:", "https://i.scdn.co/image/");
    if (!cfg.autoAccent) { accentFor = ""; if (dyn) { dyn = ""; apply(); } return; }
    if (!src || src === accentFor) return;
    accentFor = src;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const c = document.createElement("canvas"); c.width = c.height = 16;
        const g = c.getContext("2d"); g.drawImage(img, 0, 0, 16, 16);
        const d = g.getImageData(0, 0, 16, 16).data;
        let best = -1, color = "";
        for (let i = 0; i < d.length; i += 4) {
          const max = Math.max(d[i], d[i + 1], d[i + 2]), score = (max - Math.min(d[i], d[i + 1], d[i + 2])) * max;
          if (score > best) { best = score; color = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; }
        }
        dyn = color; apply();
      } catch {}
    };
    img.src = src;
  }

  /* mini lejátszó */
  const mini = el("div", "position:fixed;left:90px;top:90px;z-index:9000;display:none;gap:10px;align-items:center;padding:10px;border-radius:14px;background:rgba(0,0,0,.6);cursor:move;user-select:none");
  const cover = el("img", "width:52px;height:52px;border-radius:8px;pointer-events:none"), title = el("div", "max-width:180px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px");
  const btn = (t, fn) => { const x = el("button", "background:none;border:0;color:#fff;font-size:16px;cursor:pointer", t); x.onclick = fn; return x; };
  const playBtn = btn("▶", () => P.togglePlay());
  mini.append(cover, title, btn("⏮", () => P.back()), playBtn, btn("⏭", () => P.next()));
  document.body.append(mini);
  mini.onpointerdown = e => {
    if (e.target.tagName === "BUTTON") return;
    const dx = e.clientX - mini.offsetLeft, dy = e.clientY - mini.offsetTop;
    mini.setPointerCapture(e.pointerId);
    mini.onpointermove = m => {
      mini.style.left = Math.max(0, Math.min(innerWidth - mini.offsetWidth, m.clientX - dx)) + "px";
      mini.style.top = Math.max(0, Math.min(innerHeight - mini.offsetHeight, m.clientY - dy)) + "px";
    };
    mini.onpointerup = () => (mini.onpointermove = null);
  };
  function sync() {
    mini.style.display = cfg.mini ? "flex" : "none";
    cover.src = (meta().image_url || "").replace("spotify:image:", "https://i.scdn.co/image/");
    title.textContent = `${meta().title || ""} · ${meta().artist_name || ""}`;
    playBtn.textContent = P.isPlaying() ? "⏸" : "▶";
    pickAccent();
  }
  on("onplaypause", () => setTimeout(sync, 100));

  /* dalonkénti emlékezet + előadó statisztika */
  const songs = load(KEY + ":songs", {}), artists = load(KEY + ":artists", {});
  let volBefore = null;
  function rememberSong() {
    const uri = P.data?.item?.uri;
    if (!uri) return;
    songs[uri] = { pos: P.getProgress(), vol: P.getVolume(), a, b };
    store("songs", songs); note("megjegyezve: hangerő, A–B, kezdőpont");
  }
  function forgetSong() { delete songs[P.data?.item?.uri]; store("songs", songs); note("elfelejtve"); }
  on("songchange", () => {
    const uri = P.data?.item?.uri, name = meta().artist_name;
    if (volBefore !== null) { setVol(volBefore); volBefore = null; }
    setTimeout(() => {
      sync();
      const m = songs[uri];
      if (!m || P.data?.item?.uri !== uri) return;
      volBefore = P.getVolume(); setVol(m.vol);
      a = m.a; b = m.b;
      const start = m.a ?? m.pos;
      if (start > 0 && start < P.getDuration() - 5000) P.seek(start);
    }, 700);
    setTimeout(() => {
      if (!name || P.data?.item?.uri !== uri) return;
      const day = (artists[today()] ||= {});
      day[name] = (day[name] || 0) + 1;
      for (const d of Object.keys(artists)) if (d < today(14)) delete artists[d];
      store("artists", artists);
    }, 30000);
  });

  /* heti statisztika */
  function weekly() {
    const box = el("div"), days = [6, 5, 4, 3, 2, 1, 0].map(n => today(n)), max = Math.max(60, ...days.map(d => stats[d] || 0));
    const chart = el("div", "display:flex;align-items:flex-end;gap:10px;height:170px");
    for (const d of days) {
      const col = el("div", "flex:1;text-align:center;font-size:11px");
      col.append(el("div", "", `${Math.floor((stats[d] || 0) / 60)} p`),
        el("div", `height:${(stats[d] || 0) / max * 120}px;background:${dyn || cfg.accent};border-radius:4px 4px 0 0`), el("div", "", d.slice(5)));
      chart.append(col);
    }
    const sum = {};
    for (const d of days) for (const [n, c] of Object.entries(artists[d] || {})) sum[n] = (sum[n] || 0) + c;
    box.append(chart, el("h3", "margin:18px 0 8px", "Legtöbbet játszott előadók"));
    Object.entries(sum).sort((x, y) => y[1] - x[1]).slice(0, 5).forEach(([n, c]) => box.append(el("div", "padding:3px 0", `${n} · ${c}×`)));
    S.PopupModal.display({ title: `${NAME} · heti statisztika`, content: box, isLarge: true });
  }

  /* parancspaletta */
  let palette;
  function run(line) {
    const [cmd, ...rest] = line.trim().split(/\s+/), arg = rest.join(" "), n = Number(arg), low = cmd.toLowerCase();
    const num = (k, min, max) => { if (arg && !isNaN(n)) { cfg[k] = Math.min(max, Math.max(min, n)); save(); } };
    const profile = Object.keys(profiles).find(p => p.toLowerCase() === arg.toLowerCase());
    if (low === "fényerő") num("dim", 20, 140);
    else if (low === "elmosás") num("blur", 0, 25);
    else if (low === "hangerő" && arg && !isNaN(n)) setVol(n / 100);
    else if (low === "időzítő" && n > 0) { sleepAt = Date.now() + n * 60000; note(`leállás ${n} perc múlva`); }
    else if (low === "profil" && profile) useProfile(profile);
    else if (low === "gaming") { cfg.gaming = !cfg.gaming; save(); }
    else if (low === "mini") { cfg.mini = !cfg.mini; save(); }
    else if (low === "heti") weekly();
    else if (low === "panel") open();
    else if (low === "boot") boot();
    else if (line.trim()) S.Platform.History.push(`/search/${encodeURIComponent(line.trim())}`);
  }
  function togglePalette() {
    if (palette) { palette.remove(); palette = null; return; }
    palette = el("div", "position:fixed;left:50%;top:18%;transform:translateX(-50%);width:min(520px,90vw);z-index:10000;background:#111;border:1px solid #444;border-radius:14px;padding:14px;box-shadow:0 20px 60px #000");
    const input = el("input", "width:100%;background:none;border:0;outline:0;color:#fff;font-size:18px");
    input.placeholder = "Parancs vagy keresés…";
    palette.append(input, el("div", "opacity:.55;font-size:11px;margin-top:10px", `fényerő 60 · elmosás 5 · hangerő 40 · időzítő 30 · profil chill · gaming · mini · heti · panel · boot   ${TAG}`));
    input.onkeydown = e => {
      if (e.key === "Enter") { const v = input.value; togglePalette(); run(v); }
      if (e.key === "Escape") togglePalette();
    };
    document.body.append(palette); input.focus();
  }
  document.addEventListener("keydown", e => {
    if (cfg.keys && e.ctrlKey && !e.altKey && e.code === "KeyK") { e.preventDefault(); e.stopPropagation(); togglePalette(); }
  }, true);

  /* indítóképernyő: tervrajz -> összeszerelés -> gyújtás -> aláírás */
  const LAYERS = `
    <g class="l3"><path d="M40 128L100 160L160 128" stroke="#35e0ff" stroke-width="3" stroke-dasharray="9 6"/></g>
    <g class="l2"><path d="M40 101L100 133L160 101" stroke="#fff" stroke-width="5"/><path d="M40 101v10M160 101v10" stroke="#fff" stroke-width="2"/></g>
    <g class="l1"><path d="M100 36L162 69L150 75.5M138 82L100 102L38 69L100 36" stroke="#fff" stroke-width="5"/>
      <path class="core" d="M100 53L130 69L100 85L70 69Z" fill="#ff2a45"/></g>`;

  function boot() {
    document.getElementById("pd-boot")?.remove();
    const scr = el("div", "position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;overflow:hidden;cursor:pointer;background:radial-gradient(circle,#10141c 0,#030305 70%);color:#fff;font-family:Bahnschrift,sans-serif");
    scr.id = "pd-boot";
    const anim = (n, frames, delay, duration, extra = {}) => n.animate(frames, { delay, duration, fill: "both", easing: "cubic-bezier(.2,.85,.2,1)", ...extra });
    const stage = el("div", "width:min(52vh,70vw);aspect-ratio:1");
    stage.innerHTML = `<svg viewBox="0 0 200 200" width="100%" height="100%" fill="none" stroke-linejoin="miter" style="overflow:visible">
      <g class="plan" stroke="#35e0ff" stroke-width=".5" opacity=".65">
        <circle pathLength="1" cx="100" cy="98" r="92"/><circle pathLength="1" cx="100" cy="98" r="70"/>
        <path pathLength="1" d="M-30 98H230"/><path pathLength="1" d="M100 -30V230"/>
        <path pathLength="1" d="M-20 6L220 130"/><path pathLength="1" d="M220 6L-20 130"/>
        <path pathLength="1" d="M38 176H162M38 170v12M162 170v12"/>
        <text x="100" y="188" fill="#35e0ff" stroke="none" font-size="7" text-anchor="middle">124.00 mm · PD-01</text>
      </g>${LAYERS}</svg>`;

    /* 1. a tervrajz megrajzolja magát */
    stage.querySelectorAll(".plan [pathLength]").forEach((line, n) => {
      line.style.strokeDasharray = "1";
      anim(line, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], n * 90, 800);
    });
    /* 2. a rétegek robbantott nézetből a helyükre csapódnak */
    [["l3", 160, 900], ["l2", -130, 1350], ["l1", -220, 1800]].forEach(([cls, from, delay]) =>
      anim(stage.querySelector("." + cls), [
        { opacity: 0, transform: `translateY(${from}px)` },
        { opacity: 1, transform: `translateY(${from < 0 ? 5 : -5}px)`, offset: 0.75 },
        { opacity: 1, transform: "translateY(0)" }], delay, 520));
    /* 3. gyújtás, a tervrajz eltűnik */
    anim(stage.querySelector(".core"), [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.1, offset: 0.4 }, { opacity: 1 }], 2350, 450);
    anim(stage.querySelector(".plan"), [{ opacity: 0.65 }, { opacity: 0.08 }], 2500, 600);
    anim(stage, [
      { filter: "drop-shadow(0 0 0 #ff2a45)" },
      { filter: "drop-shadow(-12px 0 0 #ff2a45) drop-shadow(12px 0 0 #35e0ff)", offset: 0.25 },
      { filter: "drop-shadow(0 0 22px rgba(255,42,69,.7))" }], 2400, 600);

    const name = el("div", "display:flex;font:800 min(6vw,54px) Bahnschrift,sans-serif;letter-spacing:.3em");
    [...NAME].forEach((ch, n) => {
      const letter = el("span", "display:inline-block;white-space:pre", ch);
      name.append(letter);
      anim(letter, [{ opacity: 0, transform: "translateY(30px) rotateX(90deg)" }, { opacity: 1, transform: "none" }], 2600 + n * 55, 420);
    });

    /* 4. aláírás: a logó feljebb úszik, a név maszk mögül érkezik */
    const sign = el("div", "position:absolute;left:0;right:0;bottom:13vh;display:flex;flex-direction:column;align-items:center;text-transform:uppercase;line-height:1.05");
    const by = el("div", "font-size:min(2.2vw,20px);letter-spacing:.9em;margin-right:-.9em;color:#aeb6c4", "created by");
    const mask = el("div", "overflow:hidden;padding:0 20px");
    const who = el("div", "font:italic 900 min(12vw,128px) Bahnschrift,sans-serif;letter-spacing:.02em", "mateosz");
    const rule = el("div", "width:min(60vw,560px);height:3px;margin-top:12px;background:linear-gradient(90deg,transparent,#ff2a45 30%,#fff 50%,#35e0ff 70%,transparent)");
    mask.append(who); sign.append(by, mask, rule);
    anim(stage, [{ translate: "0 0", scale: 1 }, { translate: "0 -13vh", scale: 0.72 }], 3700, 700, { composite: "replace" });
    anim(name, [{ translate: "0 0", opacity: 1 }, { translate: "0 -22vh", opacity: 0.85 }], 3700, 700);
    anim(by, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], 4050, 450);
    anim(who, [{ transform: "translateY(110%) skewX(-12deg)" }, { transform: "none" }], 4150, 650);
    anim(rule, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 4400, 700);

    /* finom keret: rács, sarokjelek, folyamatcsík */
    const grid = el("div", "position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/44px 44px,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/44px 44px;-webkit-mask-image:radial-gradient(#000,transparent 70%)");
    anim(grid, [{ opacity: 0 }, { opacity: 1 }], 0, 1200);
    const corners = [["top", "left"], ["top", "right"], ["bottom", "left"], ["bottom", "right"]].map(([y, x], n) => {
      const c = el("div", `position:absolute;${y}:28px;${x}:28px;width:34px;height:34px;border-${y}:2px solid #fff;border-${x}:2px solid #fff`);
      anim(c, [{ opacity: 0, transform: "scale(2)" }, { opacity: 0.6, transform: "scale(1)" }], 150 + n * 80, 600);
      return c;
    });
    const bar = el("div", "position:absolute;left:0;bottom:0;width:100%;height:2px;background:#ff2a45;transform-origin:left");
    anim(bar, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 0, 5700, { easing: "cubic-bezier(.45,.05,.35,1)" });

    scr.append(grid, ...corners, stage, name, sign, bar);
    document.body.append(scr);
    /* 5. írisz: a képernyő bezárul, és előjön a felület */
    anim(scr, [{ clipPath: "circle(150% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)" }], 5900, 700, { easing: "cubic-bezier(.7,0,.25,1)" })
      .onfinish = () => scr.remove();
    scr.onclick = () => scr.remove();
  }
  if (cfg.splash && INSTALL_SPLASH) setTimeout(boot, 600);

  function diagnose() {
    const list = [".Root", ".Root__now-playing-bar", '.Root__now-playing-bar img[src*="/image/"]', ".Root__main-view", ".Root__nav-bar",
      ".Root__right-sidebar", ".main-card-card", ".playback-bar", ".volume-bar", '[data-testid="control-button-playpause"]', '[data-testid="play-button"]'];
    const text = list.map(q => `${document.querySelectorAll(q).length ? "OK " : "NINCS "}${q}`).join("\n");
    copy(text);
    S.PopupModal.display({ title: `${NAME} · diagnosztika`, content: el("pre", "white-space:pre-wrap;user-select:text", text), isLarge: true });
  }
  TABS["Extra"].push(BTN([["Diagnosztika", diagnose]]));

  TABS["Profilok"] = [C("gaming", "Gaming mód (minden animáció ki)"), C("autoProfile", "Napszak szerinti váltás"),
    BTN(Object.keys(profiles).map(n => [n, () => useProfile(n)])),
    BTN(Object.keys(profiles).map(n => [`Mostani mentése: ${n}`, () => saveProfile(n)]))];
  TABS["Eszközök"] = [C("autoAccent", "Borítóhoz igazodó szín"), C("mini", "Mini lejátszó (húzható)"), C("splash", "Indítóképernyő"), BTN([["Indítóképernyő lejátszása", () => { S.PopupModal.hide(); boot(); }]]),
    BTN([["Parancspaletta (Ctrl+K)", () => { S.PopupModal.hide(); togglePalette(); }], ["Heti statisztika", weekly]]),
    BTN([["Megjegyzés ehhez a dalhoz", rememberSong], ["Dal elfelejtése", forgetSong]])];

  /* ---------- saját kép, témák, dalszöveg, ambient, gyorsgombok ---------- */
  function picker(text, accept, onFile) {
    const row = el("div"); row.className = "row";
    const input = el("input", "display:none"); input.type = "file"; input.accept = accept;
    const b = el("button", "", text); b.onclick = () => input.click();
    input.onchange = () => input.files[0] && onFile(input.files[0]);
    row.append(b, input); return row;
  }
  function useImage(file) {
    const img = new Image(), src = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1920 / img.width), c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(src);
      try { store("image", c.toDataURL("image/jpeg", 0.88)); cfg.source = "file"; save(); note("háttérkép beállítva"); }
      catch { note("a kép túl nagy a tároláshoz"); }
    };
    img.onerror = () => note("ez nem olvasható kép");
    img.src = src;
  }

  /* témák: csak ismert, ellenőrzött értékeket fogadunk el */
  function applyTheme(text) {
    try {
      const data = JSON.parse(text), ok = {};
      for (const k of LOOK) {
        const v = data[k];
        if (typeof v !== typeof DEF[k]) continue;
        if (k === "url" && v && !/^https:\/\/[^\s"\\]+$/.test(v)) continue;
        if (k === "accent" && !/^#[0-9a-f]{6}$/i.test(v)) continue;
        if (k === "source" && !["link", "cover", "file"].includes(v)) continue;
        ok[k] = v;
      }
      if (!Object.keys(ok).length) throw new Error("üres");
      Object.assign(cfg, ok); save(); note("téma betöltve");
    } catch { note("hibás témafájl"); }
  }
  const themeText = () => JSON.stringify(Object.fromEntries(LOOK.map(k => [k, cfg[k]])), null, 2);
  function exportTheme() {
    const a = el("a"); a.href = URL.createObjectURL(new Blob([themeText()], { type: "application/json" }));
    a.download = "phantom-deck-tema.json"; document.body.append(a); a.click(); a.remove();
    copy(themeText()); note("téma mentve, és a vágólapra másolva");
  }
  const STYLES = {
    "Obszidián": { dim: 45, sat: 80, con: 115, vig: 60, accent: "#ffffff", tintA: 0, gray: 0, blur: 0 },
    "Versenypálya": { dim: 85, sat: 130, con: 110, vig: 35, accent: "#ff2a45", tintA: 6, gray: 0, blur: 0 },
    "Jég": { dim: 90, sat: 75, con: 105, vig: 30, accent: "#35e0ff", tintA: 0, gray: 0, blur: 0 },
    "Arany": { dim: 75, sat: 110, con: 110, vig: 45, accent: "#ffc857", tintA: 0, gray: 0, blur: 0 },
    "Monokróm": { dim: 70, sat: 100, con: 130, vig: 55, accent: "#ffffff", tintA: 0, gray: 100, blur: 0 },
    "Álom": { dim: 80, sat: 120, con: 95, vig: 25, accent: "#d7b3ff", tintA: 0, gray: 0, blur: 6 }
  };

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

  /* ---------- témabolt ---------- */
  async function loadTheme(url) {
    if (!/^https:\/\//.test(url)) return note("https link kell");
    try { const res = await fetch(url); if (!res.ok) throw new Error(); applyTheme(await res.text()); }
    catch { note("a téma nem tölthető le"); }
  }
  function store_() {
    const box = el("div"), link = el("input", "width:100%;margin:6px 0"), list = el("div"); list.className = "row";
    link.placeholder = "téma linkje (https://…json)";
    const go = el("button", "", "Betöltés linkről"); go.onclick = () => loadTheme(link.value.trim());
    const browse = el("button", "margin-left:8px", "Témák a repóból");
    browse.onclick = async () => {
      if (!repoOk()) return note("előbb add meg a GitHub repót az Extra fülön");
      try {
        const items = await (await fetch(raw("themes/index.json"), { cache: "no-store" })).json();
        list.replaceChildren(...items.map(t => { const b = el("button", "", String(t.name)); b.onclick = () => loadTheme(raw("themes/" + encodeURIComponent(t.file))); return b; }));
      } catch { note("nem találok témalistát"); }
    };
    box.append(link, go, browse, list); return box;
  }

  /* ---------- jelenetek lejátszási listánként ---------- */
  const scenes = load(KEY + ":scenes", {});
  const context = () => P.data?.context?.uri || P.data?.context_uri || "";
  const lookNow = () => Object.fromEntries(LOOK.map(k => [k, cfg[k]]));
  let sceneFor = "", before = load(KEY + ":before", null);
  function switchScene() {
    const uri = context(), scene = scenes[uri];
    if (uri === sceneFor) return;
    sceneFor = uri;
    if (scene) {
      if (!before) { before = lookNow(); store("before", before); }
      Object.assign(cfg, scene); save();
    } else if (before) { Object.assign(cfg, before); before = null; store("before", null); save(); }
  }
  on("songchange", switchScene);
  setTimeout(switchScene, 3000);
  function saveScene() {
    if (!context()) return note("indíts el egy listát");
    scenes[context()] = lookNow(); store("scenes", scenes); sceneFor = context(); note("jelenet elmentve ehhez a listához");
  }
  function dropScene() { delete scenes[context()]; store("scenes", scenes); sceneFor = ""; switchScene(); note("jelenet törölve"); }

  /* ---------- évi összefoglaló ---------- */
  const yearly = load(KEY + ":year", {});
  on("songchange", () => {
    const uri = P.data?.item?.uri, name = meta().artist_name;
    setTimeout(() => {
      if (!name || P.data?.item?.uri !== uri) return;
      const y = (yearly[new Date().getFullYear()] ||= {});
      y[name] = (y[name] || 0) + 1; store("year", yearly);
    }, 30000);
  });
  function wrapped() {
    const year = new Date().getFullYear(), days = Object.keys(stats).filter(d => d.startsWith(String(year)));
    const hours = days.reduce((n, d) => n + stats[d], 0) / 3600;
    const top = Object.entries(yearly[year] || {}).sort((x, y) => y[1] - x[1]).slice(0, 5);
    const c = el("canvas", "width:100%;max-height:52vh;object-fit:contain"); c.width = 1080; c.height = 1350;
    const g = c.getContext("2d"), t0 = performance.now();
    const text = (t, x, y, size, color = "#fff", weight = 700) => { g.font = `${weight} ${size}px Bahnschrift, sans-serif`; g.fillStyle = color; g.fillText(t, x, y, 920); };
    function draw(now) {
      const p = Math.min(1, Math.max(0, (now - t0) / 1600)), e = 1 - (1 - p) ** 3;
      g.fillStyle = "#07080c"; g.fillRect(0, 0, 1080, 1350);
      g.strokeStyle = "rgba(255,255,255,.06)"; g.lineWidth = 1;
      for (let i = 0; i < 1350; i += 54) { g.beginPath(); g.moveTo(0, i); g.lineTo(1080, i); g.moveTo(i, 0); g.lineTo(i, 1350); g.stroke(); }
      g.fillStyle = "#ff2a45"; g.fillRect(80, 92, 920 * e, 8);
      text(NAME, 80, 180, 46); text(`${year} · a te éved`, 80, 232, 30, "#8b94a7", 400);
      text((hours * e).toFixed(1), 80, 450, 220, "#fff", 900); text("óra zene", 88, 510, 40, "#35e0ff");
      text(`${Math.round(days.length * e)} aktív nap`, 88, 580, 40, "#ffc857");
      text("Kedvenc előadóid", 80, 700, 36, "#8b94a7", 400);
      top.forEach(([n, count], i) => {
        const y = 780 + i * 92, w = 920 * (count / top[0][1]) * e;
        g.fillStyle = i ? "rgba(255,255,255,.1)" : "rgba(255,42,69,.45)"; g.fillRect(80, y - 48, w, 66);
        text(`${i + 1}.  ${n}`, 100, y, 40);
      });
      text(TAG, 80, 1290, 30, "#8b94a7", 400);
      if (p < 1) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    const row = el("div"); row.className = "row";
    const png = el("button", "", "Mentés képként"), clip = el("button", "", "Kép vágólapra");
    png.onclick = () => { const a = el("a"); a.href = c.toDataURL("image/png"); a.download = `phantom-deck-${year}.png`; document.body.append(a); a.click(); a.remove(); };
    clip.onclick = () => c.toBlob(async blob => { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); note("kép a vágólapon"); } catch { note("a képmásolás itt nem engedélyezett"); } });
    row.append(png, clip);
    const box = el("div", "text-align:center"); box.className = "zp-w"; box.append(c, row);
    S.PopupModal.display({ title: `${NAME} · évi összefoglaló`, content: box, isLarge: true });
  }

  /* ---------- telefonos távirányító (remote/phantom-remote.mjs kell hozzá) ---------- */
  const COMMANDS = { toggle: () => P.togglePlay(), next: () => P.next(), prev: () => P.back(),
    volup: () => setVol(P.getVolume() + 0.05), voldown: () => setVol(P.getVolume() - 0.05),
    gaming: () => { cfg.gaming = !cfg.gaming; save(); }, ambient: () => ambient(), lyrics: () => lyricsMode() };
  let polling = false;
  setInterval(async () => {
    if (!cfg.remote || !cfg.remotePin || polling) return;
    polling = true;
    try {
      const res = await fetch(`http://127.0.0.1:8977/sync?pin=${encodeURIComponent(cfg.remotePin)}`, {
        method: "POST", body: JSON.stringify({ title: meta().title || "", artist: meta().artist_name || "", playing: P.isPlaying() }) });
      if (res.ok) for (const c of await res.json()) if (Object.hasOwn(COMMANDS, c)) COMMANDS[c]();
    } catch {} finally { polling = false; }
  }, 1000);

  TABS["Témabolt"] = [["custom", store_]];
  TABS["Jelenetek"] = [["info", () => "Állítsd be a kinézetet, majd mentsd a most szóló listához."],
    BTN([["Mostani kinézet mentése ehhez a listához", saveScene], ["Jelenet törlése", dropScene]]),
    BTN([["Évi összefoglaló", () => { S.PopupModal.hide(); setTimeout(wrapped, 250); }]])];
  TABS["Kapcsolat"] = [T("repo", "GitHub repó (felhasználó/repó)"), C("updates", "Frissítés keresése"), C("autoUpdate", "Frissítés telepítése kérdés nélkül"), C("selfcheck", "Öndiagnosztika induláskor"),
    BTN([["Frissítés keresése", () => checkUpdate(true)]]), C("remote", "Telefonos távirányító"), T("remotePin", "Távirányító PIN"),
    ["info", () => `Verzió: ${VERSION}`]];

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

  /* ---------- allapot es 5 csoport ---------- */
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

  const icon = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M8 1.2L14.5 4.8L8 8.4L1.5 4.8Z"/><path d="M8 3.4L10.6 4.8L8 6.2L5.4 4.8Z" fill="currentColor" stroke="none"/><path d="M1.5 8.4L8 12L14.5 8.4"/><path d="M1.5 11.4L8 15L14.5 11.4" stroke-dasharray="2.2 1.3" opacity=".7"/></svg>`;
  new S.Topbar.Button(NAME, icon, open);
  apply();
  localStorage.removeItem("phantom-deck:pending"); localStorage.removeItem("phantom-deck:tries");
  note("betöltve");
})();
})();
