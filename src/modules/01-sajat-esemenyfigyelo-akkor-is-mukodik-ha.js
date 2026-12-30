  /* sajat esemenyfigyelo: akkor is mukodik, ha a Spotify nem kuld esemenyt */
  const listeners = { songchange: [], onplaypause: [] };
  const on = (n, f) => listeners[n].push(f);
  const emit = n => listeners[n].forEach(f => { try { f(); } catch (e) { console.error("PHANTOM DECK", e); } });
  let lastUri = P.data?.item?.uri, lastPlay;
  setInterval(() => {
    const uri = P.data?.item?.uri, playing = !!P.isPlaying();
    if (uri && uri !== lastUri) { lastUri = uri; emit("songchange"); }
    if (playing !== lastPlay) { lastPlay = playing; emit("onplaypause"); }
  }, 500);
  const playUri = async uri => {
    try { if (P.playUri) await P.playUri(uri); else await S.Platform.PlayerAPI.play({ uri }, {}, {}); }
    catch (e) { note("nem indithato: " + e.message); }
  };
  async function getLyrics(uri) {
    try {
      const r = await S.CosmosAsync.get("https://spclient.wg.spotify.com/color-lyrics/v2/track/" + uri.split(":")[2] + "?format=json&market=from_token");
      if (r?.lyrics?.lines?.length) return { lines: r.lyrics.lines, synced: r.lyrics.syncType === "LINE_SYNCED" };
    } catch {}
    const m = meta(), q = new URLSearchParams({ artist_name: m.artist_name.split(",")[0], track_name: m.title });
    const d = await (await fetch("https://lrclib.net/api/get?" + q)).json();
    const synced = !!d.syncedLyrics;
    const lines = String(d.syncedLyrics || d.plainLyrics || "").split("\n").map(row => {
      const t = row.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
      return t ? { startTimeMs: (+t[1] * 60 + +t[2]) * 1000, words: t[3] } : { startTimeMs: 0, words: row };
    });
    if (!lines.some(l => l.words)) throw new Error("nincs dalszoveg");
    return { lines, synced };
  }
  const copy = t => S.Platform?.ClipboardAPI?.copy ? S.Platform.ClipboardAPI.copy(t) : navigator.clipboard.writeText(t);

