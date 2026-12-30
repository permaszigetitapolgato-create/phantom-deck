  /* ---------- jelenetek lejátszási listánként ---------- */
  const scenes = load(KEY + ":scenes", {});
  const context = () => P.data?.context?.uri || P.data?.context_uri || "";
  const lookNow = () => Object.fromEntries(LOOK.map(k => [k, cfg[k]]));
  let sceneFor = "", before = load(KEY + ":before", null);
  function switchScene() {
    const uri = context(), scene = scenes[uri];
    if (uri === sceneFor) return;
    sceneFor = uri;
    if (scene) {
      if (!before) { before = lookNow(); store("before", before); }
      Object.assign(cfg, scene); save();
    } else if (before) { Object.assign(cfg, before); before = null; store("before", null); save(); }
  }
  on("songchange", switchScene);
  setTimeout(switchScene, 3000);
  function saveScene() {
    if (!context()) return note("indíts el egy listát");
    scenes[context()] = lookNow(); store("scenes", scenes); sceneFor = context(); note("jelenet elmentve ehhez a listához");
  }
  function dropScene() { delete scenes[context()]; store("scenes", scenes); sceneFor = ""; switchScene(); note("jelenet törölve"); }

