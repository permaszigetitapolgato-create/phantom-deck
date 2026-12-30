// PHANTOM DECK (Spicetify extension) - created by mateosz
(function phantomDeck() {
  const BUILD = "2.5.2";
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
  const VERSION = "2.5.2";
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
