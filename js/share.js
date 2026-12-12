async function shareTrack(id) {
  const t = byId(id) || current();
  if (!t) return toast("Play a song first");
  const text = `${t.title} — ${t.artist}${t.album && t.album !== "Unknown album" ? " · " + t.album : ""}`;
  const payload = { title: t.title, text: "Listening on PulseBox: " + text };
  try {
    if (navigator.share) {
      await navigator.share(payload);
      return;
    }
  } catch (err) {
    if (err && err.name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(payload.text);
    toast("Share text copied");
  } catch (_) {
    toast(payload.text);
  }
}
