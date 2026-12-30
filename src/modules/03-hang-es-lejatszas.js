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

