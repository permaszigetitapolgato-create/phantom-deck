  /* indítóképernyő: tervrajz -> összeszerelés -> gyújtás -> aláírás */
  const LAYERS = `
    <g class="l3"><path d="M40 128L100 160L160 128" stroke="#35e0ff" stroke-width="3" stroke-dasharray="9 6"/></g>
    <g class="l2"><path d="M40 101L100 133L160 101" stroke="#fff" stroke-width="5"/><path d="M40 101v10M160 101v10" stroke="#fff" stroke-width="2"/></g>
    <g class="l1"><path d="M100 36L162 69L150 75.5M138 82L100 102L38 69L100 36" stroke="#fff" stroke-width="5"/>
      <path class="core" d="M100 53L130 69L100 85L70 69Z" fill="#ff2a45"/></g>`;

  function boot() {
    document.getElementById("pd-boot")?.remove();
    const scr = el("div", "position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;overflow:hidden;cursor:pointer;background:radial-gradient(circle,#10141c 0,#030305 70%);color:#fff;font-family:Bahnschrift,sans-serif");
    scr.id = "pd-boot";
    const anim = (n, frames, delay, duration, extra = {}) => n.animate(frames, { delay, duration, fill: "both", easing: "cubic-bezier(.2,.85,.2,1)", ...extra });
    const stage = el("div", "width:min(52vh,70vw);aspect-ratio:1");
    stage.innerHTML = `<svg viewBox="0 0 200 200" width="100%" height="100%" fill="none" stroke-linejoin="miter" style="overflow:visible">
      <g class="plan" stroke="#35e0ff" stroke-width=".5" opacity=".65">
        <circle pathLength="1" cx="100" cy="98" r="92"/><circle pathLength="1" cx="100" cy="98" r="70"/>
        <path pathLength="1" d="M-30 98H230"/><path pathLength="1" d="M100 -30V230"/>
        <path pathLength="1" d="M-20 6L220 130"/><path pathLength="1" d="M220 6L-20 130"/>
        <path pathLength="1" d="M38 176H162M38 170v12M162 170v12"/>
        <text x="100" y="188" fill="#35e0ff" stroke="none" font-size="7" text-anchor="middle">124.00 mm · PD-01</text>
      </g>${LAYERS}</svg>`;

    /* 1. a tervrajz megrajzolja magát */
    stage.querySelectorAll(".plan [pathLength]").forEach((line, n) => {
      line.style.strokeDasharray = "1";
      anim(line, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], n * 90, 800);
    });
    /* 2. a rétegek robbantott nézetből a helyükre csapódnak */
    [["l3", 160, 900], ["l2", -130, 1350], ["l1", -220, 1800]].forEach(([cls, from, delay]) =>
      anim(stage.querySelector("." + cls), [
        { opacity: 0, transform: `translateY(${from}px)` },
        { opacity: 1, transform: `translateY(${from < 0 ? 5 : -5}px)`, offset: 0.75 },
        { opacity: 1, transform: "translateY(0)" }], delay, 520));
    /* 3. gyújtás, a tervrajz eltűnik */
    anim(stage.querySelector(".core"), [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.1, offset: 0.4 }, { opacity: 1 }], 2350, 450);
    anim(stage.querySelector(".plan"), [{ opacity: 0.65 }, { opacity: 0.08 }], 2500, 600);
    anim(stage, [
      { filter: "drop-shadow(0 0 0 #ff2a45)" },
      { filter: "drop-shadow(-12px 0 0 #ff2a45) drop-shadow(12px 0 0 #35e0ff)", offset: 0.25 },
      { filter: "drop-shadow(0 0 22px rgba(255,42,69,.7))" }], 2400, 600);

    const name = el("div", "display:flex;font:800 min(6vw,54px) Bahnschrift,sans-serif;letter-spacing:.3em");
    [...NAME].forEach((ch, n) => {
      const letter = el("span", "display:inline-block;white-space:pre", ch);
      name.append(letter);
      anim(letter, [{ opacity: 0, transform: "translateY(30px) rotateX(90deg)" }, { opacity: 1, transform: "none" }], 2600 + n * 55, 420);
    });

    /* 4. aláírás: a logó feljebb úszik, a név maszk mögül érkezik */
    const sign = el("div", "position:absolute;left:0;right:0;bottom:13vh;display:flex;flex-direction:column;align-items:center;text-transform:uppercase;line-height:1.05");
    const by = el("div", "font-size:min(2.2vw,20px);letter-spacing:.9em;margin-right:-.9em;color:#aeb6c4", "created by");
    const mask = el("div", "overflow:hidden;padding:0 20px");
    const who = el("div", "font:italic 900 min(12vw,128px) Bahnschrift,sans-serif;letter-spacing:.02em", "mateosz");
    const rule = el("div", "width:min(60vw,560px);height:3px;margin-top:12px;background:linear-gradient(90deg,transparent,#ff2a45 30%,#fff 50%,#35e0ff 70%,transparent)");
    mask.append(who); sign.append(by, mask, rule);
    anim(stage, [{ translate: "0 0", scale: 1 }, { translate: "0 -13vh", scale: 0.72 }], 3700, 700, { composite: "replace" });
    anim(name, [{ translate: "0 0", opacity: 1 }, { translate: "0 -22vh", opacity: 0.85 }], 3700, 700);
    anim(by, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], 4050, 450);
    anim(who, [{ transform: "translateY(110%) skewX(-12deg)" }, { transform: "none" }], 4150, 650);
    anim(rule, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 4400, 700);

    /* finom keret: rács, sarokjelek, folyamatcsík */
    const grid = el("div", "position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/44px 44px,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/44px 44px;-webkit-mask-image:radial-gradient(#000,transparent 70%)");
    anim(grid, [{ opacity: 0 }, { opacity: 1 }], 0, 1200);
    const corners = [["top", "left"], ["top", "right"], ["bottom", "left"], ["bottom", "right"]].map(([y, x], n) => {
      const c = el("div", `position:absolute;${y}:28px;${x}:28px;width:34px;height:34px;border-${y}:2px solid #fff;border-${x}:2px solid #fff`);
      anim(c, [{ opacity: 0, transform: "scale(2)" }, { opacity: 0.6, transform: "scale(1)" }], 150 + n * 80, 600);
      return c;
    });
    const bar = el("div", "position:absolute;left:0;bottom:0;width:100%;height:2px;background:#ff2a45;transform-origin:left");
    anim(bar, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 0, 5700, { easing: "cubic-bezier(.45,.05,.35,1)" });

    scr.append(grid, ...corners, stage, name, sign, bar);
    document.body.append(scr);
    /* 5. írisz: a képernyő bezárul, és előjön a felület */
    anim(scr, [{ clipPath: "circle(150% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)" }], 5900, 700, { easing: "cubic-bezier(.7,0,.25,1)" })
      .onfinish = () => scr.remove();
    scr.onclick = () => scr.remove();
  }
  if (cfg.splash && INSTALL_SPLASH) setTimeout(boot, 600);

  function diagnose() {
    const list = [".Root", ".Root__now-playing-bar", '.Root__now-playing-bar img[src*="/image/"]', ".Root__main-view", ".Root__nav-bar",
      ".Root__right-sidebar", ".main-card-card", ".playback-bar", ".volume-bar", '[data-testid="control-button-playpause"]', '[data-testid="play-button"]'];
    const text = list.map(q => `${document.querySelectorAll(q).length ? "OK " : "NINCS "}${q}`).join("\n");
    copy(text);
    S.PopupModal.display({ title: `${NAME} · diagnosztika`, content: el("pre", "white-space:pre-wrap;user-select:text", text), isLarge: true });
  }
  TABS["Extra"].push(BTN([["Diagnosztika", diagnose]]));

  TABS["Profilok"] = [C("gaming", "Gaming mód (minden animáció ki)"), C("autoProfile", "Napszak szerinti váltás"),
    BTN(Object.keys(profiles).map(n => [n, () => useProfile(n)])),
    BTN(Object.keys(profiles).map(n => [`Mostani mentése: ${n}`, () => saveProfile(n)]))];
  TABS["Eszközök"] = [C("autoAccent", "Borítóhoz igazodó szín"), C("mini", "Mini lejátszó (húzható)"), C("splash", "Indítóképernyő"), BTN([["Indítóképernyő lejátszása", () => { S.PopupModal.hide(); boot(); }]]),
    BTN([["Parancspaletta (Ctrl+K)", () => { S.PopupModal.hide(); togglePalette(); }], ["Heti statisztika", weekly]]),
    BTN([["Megjegyzés ehhez a dalhoz", rememberSong], ["Dal elfelejtése", forgetSong]])];

