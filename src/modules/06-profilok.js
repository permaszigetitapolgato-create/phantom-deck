  /* profilok */
  const LOOK = ["source", "url", "dim", "blur", "sat", "con", "hue", "gray", "vig", "tintA", "accent", "ui", "main", "cap", "drift", "spin", "gaming"];
  const profiles = load(KEY + ":profiles", {
    Gaming: { gaming: true, dim: 70, drift: false, spin: false, cap: 60 },
    "Éjszaka": { gaming: false, dim: 45, sat: 70, vig: 60, cap: 35 },
    Chill: { gaming: false, dim: 85, sat: 110, vig: 30, cap: 80, drift: true }
  });
  const useProfile = n => { Object.assign(cfg, profiles[n]); save(); note(`profil: ${n}`); };
  const saveProfile = n => { profiles[n] = Object.fromEntries(LOOK.map(k => [k, cfg[k]])); store("profiles", profiles); note(`${n} elmentve`); };
  let period = "";
  setInterval(() => {
    if (!cfg.autoProfile) { period = ""; return; }
    const h = new Date().getHours(), now = h >= 22 || h < 7 ? "Éjszaka" : "Chill";
    if (now !== period) useProfile(period = now);
  }, 5000);

