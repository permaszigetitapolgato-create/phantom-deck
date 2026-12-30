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

