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

