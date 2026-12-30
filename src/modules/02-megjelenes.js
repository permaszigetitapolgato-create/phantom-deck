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

