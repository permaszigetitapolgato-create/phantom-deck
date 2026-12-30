  /* borító színe */
  let accentFor = "";
  function pickAccent() {
    const src = (meta().image_url || "").replace("spotify:image:", "https://i.scdn.co/image/");
    if (!cfg.autoAccent) { accentFor = ""; if (dyn) { dyn = ""; apply(); } return; }
    if (!src || src === accentFor) return;
    accentFor = src;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const c = document.createElement("canvas"); c.width = c.height = 16;
        const g = c.getContext("2d"); g.drawImage(img, 0, 0, 16, 16);
        const d = g.getImageData(0, 0, 16, 16).data;
        let best = -1, color = "";
        for (let i = 0; i < d.length; i += 4) {
          const max = Math.max(d[i], d[i + 1], d[i + 2]), score = (max - Math.min(d[i], d[i + 1], d[i + 2])) * max;
          if (score > best) { best = score; color = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; }
        }
        dyn = color; apply();
      } catch {}
    };
    img.src = src;
  }

