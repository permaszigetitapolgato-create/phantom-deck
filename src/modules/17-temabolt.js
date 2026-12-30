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

