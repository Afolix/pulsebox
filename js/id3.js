function synchsafe(b, i) {
  return ((b[i] & 0x7f) << 21) | ((b[i + 1] & 0x7f) << 14) | ((b[i + 2] & 0x7f) << 7) | (b[i + 3] & 0x7f);
}

function decodeText(bytes, enc, start, end) {
  try {
    const slice = bytes.subarray(start, end);
    if (enc === 1) return new TextDecoder("utf-16").decode(slice).replace(/\0/g, "").trim();
    if (enc === 2) return new TextDecoder("utf-16be").decode(slice).replace(/\0/g, "").trim();
    if (enc === 3) return new TextDecoder("utf-8").decode(slice).replace(/\0/g, "").trim();
  } catch (_) { /* ignore */ }
  let s = "";
  for (let i = start; i < end && bytes[i]; i++) s += String.fromCharCode(bytes[i]);
  return s.trim();
}

async function readID3(file) {
  if (file.size < 10) return null;
  try {
    const head = new Uint8Array(await file.slice(0, 10).arrayBuffer());
    if (head[0] !== 0x49 || head[1] !== 0x44 || head[2] !== 0x33) return null;
    const ver = head[3], size = synchsafe(head, 6);
    const tag = new Uint8Array(await file.slice(0, Math.min(file.size, 10 + size)).arrayBuffer());
    const info = {};
    let i = 10;
    if (head[5] & 0x40) {
      const ext = ver >= 4 ? synchsafe(tag, 10) : ((tag[10] << 24) | (tag[11] << 16) | (tag[12] << 8) | tag[13]);
      i += ext;
    }
    const end = Math.min(tag.length, 10 + size);
    while (i + 10 <= end) {
      const id = String.fromCharCode(tag[i], tag[i + 1], tag[i + 2], tag[i + 3]);
      if (id === "\0\0\0\0" || !/^[A-Z0-9]{4}$/.test(id)) break;
      const len = ver >= 4 ? synchsafe(tag, i + 4) : ((tag[i + 4] << 24) | (tag[i + 5] << 16) | (tag[i + 6] << 8) | tag[i + 7]) >>> 0;
      const ds = i + 10, de = ds + len;
      if (de > tag.length || len < 1) break;
      if (["TIT2", "TPE1", "TALB", "TCON", "TYER", "TDRC"].includes(id)) {
        const text = decodeText(tag, tag[ds], ds + 1, de);
        if (id === "TIT2") info.title = text;
        if (id === "TPE1") info.artist = text;
        if (id === "TALB") info.album = text;
        if (id === "TCON") info.genre = text.replace(/^\(\d+\)/, "").trim();
        if (id === "TYER" || id === "TDRC") info.year = text.slice(0, 4);
      } else if (id === "APIC" && !info.artBlob) {
        let p = ds;
        const enc = tag[p++];
        while (p < de && tag[p]) p++;
        p += 2;
        if (enc === 1 || enc === 2) { while (p + 1 < de && (tag[p] || tag[p + 1])) p += 2; p += 2; }
        else { while (p < de && tag[p]) p++; p++; }
        if (p < de) info.artBlob = new Blob([tag.slice(p, de)], { type: "image/jpeg" });
      }
      i = de;
    }
    return info;
  } catch (_) {
    return null;
  }
}
