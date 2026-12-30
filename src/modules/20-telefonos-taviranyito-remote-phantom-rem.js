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

