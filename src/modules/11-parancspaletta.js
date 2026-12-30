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

