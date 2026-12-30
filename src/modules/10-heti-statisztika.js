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

