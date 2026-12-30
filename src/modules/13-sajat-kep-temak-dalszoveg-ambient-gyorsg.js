  /* ---------- saját kép, témák, dalszöveg, ambient, gyorsgombok ---------- */
  function picker(text, accept, onFile) {
    const row = el("div"); row.className = "row";
    const input = el("input", "display:none"); input.type = "file"; input.accept = accept;
    const b = el("button", "", text); b.onclick = () => input.click();
    input.onchange = () => input.files[0] && onFile(input.files[0]);
    row.append(b, input); return row;
  }
  function useImage(file) {
    const img = new Image(), src = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1920 / img.width), c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(src);
      try { store("image", c.toDataURL("image/jpeg", 0.88)); cfg.source = "file"; save(); note("háttérkép beállítva"); }
      catch { note("a kép túl nagy a tároláshoz"); }
    };
    img.onerror = () => note("ez nem olvasható kép");
    img.src = src;
  }

