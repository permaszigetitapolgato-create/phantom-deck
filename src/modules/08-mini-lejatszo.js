  /* mini lejátszó */
  const mini = el("div", "position:fixed;left:90px;top:90px;z-index:9000;display:none;gap:10px;align-items:center;padding:10px;border-radius:14px;background:rgba(0,0,0,.6);cursor:move;user-select:none");
  const cover = el("img", "width:52px;height:52px;border-radius:8px;pointer-events:none"), title = el("div", "max-width:180px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px");
  const btn = (t, fn) => { const x = el("button", "background:none;border:0;color:#fff;font-size:16px;cursor:pointer", t); x.onclick = fn; return x; };
  const playBtn = btn("▶", () => P.togglePlay());
  mini.append(cover, title, btn("⏮", () => P.back()), playBtn, btn("⏭", () => P.next()));
  document.body.append(mini);
  mini.onpointerdown = e => {
    if (e.target.tagName === "BUTTON") return;
    const dx = e.clientX - mini.offsetLeft, dy = e.clientY - mini.offsetTop;
    mini.setPointerCapture(e.pointerId);
    mini.onpointermove = m => {
      mini.style.left = Math.max(0, Math.min(innerWidth - mini.offsetWidth, m.clientX - dx)) + "px";
      mini.style.top = Math.max(0, Math.min(innerHeight - mini.offsetHeight, m.clientY - dy)) + "px";
    };
    mini.onpointerup = () => (mini.onpointermove = null);
  };
  function sync() {
    mini.style.display = cfg.mini ? "flex" : "none";
    cover.src = (meta().image_url || "").replace("spotify:image:", "https://i.scdn.co/image/");
    title.textContent = `${meta().title || ""} · ${meta().artist_name || ""}`;
    playBtn.textContent = P.isPlaying() ? "⏸" : "▶";
    pickAccent();
  }
  on("onplaypause", () => setTimeout(sync, 100));

