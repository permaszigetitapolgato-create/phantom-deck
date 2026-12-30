  /* dalonkénti emlékezet + előadó statisztika */
  const songs = load(KEY + ":songs", {}), artists = load(KEY + ":artists", {});
  let volBefore = null;
  function rememberSong() {
    const uri = P.data?.item?.uri;
    if (!uri) return;
    songs[uri] = { pos: P.getProgress(), vol: P.getVolume(), a, b };
    store("songs", songs); note("megjegyezve: hangerő, A–B, kezdőpont");
  }
  function forgetSong() { delete songs[P.data?.item?.uri]; store("songs", songs); note("elfelejtve"); }
  on("songchange", () => {
    const uri = P.data?.item?.uri, name = meta().artist_name;
    if (volBefore !== null) { setVol(volBefore); volBefore = null; }
    setTimeout(() => {
      sync();
      const m = songs[uri];
      if (!m || P.data?.item?.uri !== uri) return;
      volBefore = P.getVolume(); setVol(m.vol);
      a = m.a; b = m.b;
      const start = m.a ?? m.pos;
      if (start > 0 && start < P.getDuration() - 5000) P.seek(start);
    }, 700);
    setTimeout(() => {
      if (!name || P.data?.item?.uri !== uri) return;
      const day = (artists[today()] ||= {});
      day[name] = (day[name] || 0) + 1;
      for (const d of Object.keys(artists)) if (d < today(14)) delete artists[d];
      store("artists", artists);
    }, 30000);
  });

