function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("pulsebox", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("blobs");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function blobPut(id, val) {
  const db = await openDB();
  await new Promise((res, rej) => {
    const tx = db.transaction("blobs", "readwrite");
    tx.objectStore("blobs").put(val, id);
    tx.oncomplete = res; tx.onerror = () => rej(tx.error);
  });
}

async function blobGet(id) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const q = db.transaction("blobs").objectStore("blobs").get(id);
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
}

async function blobDel(id) {
  const db = await openDB();
  await new Promise((res, rej) => {
    const tx = db.transaction("blobs", "readwrite");
    tx.objectStore("blobs").delete(id);
    tx.oncomplete = res; tx.onerror = () => rej(tx.error);
  });
}

function saveLib() {
  const slim = tracks.map(({ url, art, ...rest }) => rest);
  localStorage.setItem(META, JSON.stringify({ tracks: slim, playlists, recent }));
}

function saveSoonLib() {
  clearTimeout(saveLib.t);
  saveLib.t = setTimeout(saveLib, 200);
}

function probeDur(t) {
  const a = new Audio();
  a.preload = "metadata";
  a.src = t.url;
  a.onloadedmetadata = () => {
    t.dur = a.duration;
    a.src = "";
    saveSoonLib();
    if (view.page === "songs") renderView();
  };
}

async function addFiles(files) {
  const list = [...files].filter(f => f.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(f.name));
  if (!list.length) return toast("No audio files found");
  let added = 0;
  for (const f of list) {
    const id = fileId(f);
    if (byId(id)) continue;
    const parsed = parseName(f.name);
    const t = {
      id, title: parsed.title, artist: parsed.artist || "Unknown artist",
      album: "Unknown album", genre: "Unknown", year: "",
      size: f.size, ext: (f.name.split(".").pop() || "AUDIO").toUpperCase(),
      dur: 0, playCount: 0, lastPlayed: 0, liked: false, hasArt: false, addedAt: Date.now()
    };
    t.url = URL.createObjectURL(f);
    t.art = makeCover(t.title);
    tracks.push(t);
    added++;
    probeDur(t);
    const rec = { audio: f, art: null };
    const meta = await readID3(f);
    if (meta) {
      if (meta.title) t.title = meta.title;
      if (meta.artist) t.artist = meta.artist;
      if (meta.album) t.album = meta.album;
      if (meta.genre) t.genre = normalizeGenre(meta.genre);
      if (meta.year) t.year = meta.year;
      if (meta.artBlob) {
        t.art = URL.createObjectURL(meta.artBlob);
        t.hasArt = true;
        rec.art = meta.artBlob;
      }
    }
    await blobPut(id, rec);
  }
  saveLib();
  renderAll();
  if (qpos < 0 && tracks.length) playList(tracks.map(t => t.id), tracks[0].id, false);
  toast(added ? `${added} song${added > 1 ? "s" : ""} saved offline` : "Those songs are already in your library");
}

$("file").onchange = e => { addFiles(e.target.files); e.target.value = ""; };
document.addEventListener("dragover", e => { e.preventDefault(); document.body.classList.add("drop-on"); });
document.addEventListener("dragleave", e => { if (!e.relatedTarget) document.body.classList.remove("drop-on"); });
document.addEventListener("drop", e => {
  e.preventDefault();
  document.body.classList.remove("drop-on");
  if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
});

async function restoreLibrary() {
  try {
    const data = JSON.parse(localStorage.getItem(META) || "null");
    if (!data?.tracks) return;
    tracks = data.tracks;
    playlists = data.playlists || [];
    recent = data.recent || [];
    for (const t of tracks) {
      const rec = await blobGet(t.id);
      if (rec?.audio) t.url = URL.createObjectURL(rec.audio);
      t.art = rec?.art ? URL.createObjectURL(rec.art) : makeCover(t.title);
    }
    tracks = tracks.filter(t => t.url);
  } catch (_) { /* first run */ }
}
