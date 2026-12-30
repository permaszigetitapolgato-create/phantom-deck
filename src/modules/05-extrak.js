  /* ========== EXTRÁK ========== */
  const store = (k, v) => S.LocalStorage.set(`${KEY}:${k}`, JSON.stringify(v));
  const el = (tag, css = "", text = "") => { const n = document.createElement(tag); n.style.cssText = css; n.textContent = text; return n; };
  const today = (back = 0) => new Date(Date.now() - back * 864e5).toLocaleDateString("sv");

