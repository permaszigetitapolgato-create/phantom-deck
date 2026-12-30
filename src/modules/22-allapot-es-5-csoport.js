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
