function svgIcon(inner, filled) {
  return filled
    ? `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${inner}</svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

const ICONS = {
  play: svgIcon('<polygon points="6 4 20 12 6 20 6 4"/>', true),
  pause: svgIcon('<rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/>', true),
  prev: svgIcon('<rect x="4" y="5" width="2.6" height="14" rx="1"/><polygon points="20 5 8 12 20 19"/>', true),
  next: svgIcon('<polygon points="4 5 16 12 4 19"/><rect x="17.4" y="5" width="2.6" height="14" rx="1"/>', true),
  stop: svgIcon('<rect x="6" y="6" width="12" height="12" rx="2"/>', true),
  shuffle: svgIcon('<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>'),
  repeat: svgIcon('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>'),
  repeatOne: svgIcon('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><path d="M11 10h1v5"/><path d="M10.5 15h2"/>'),
  heart: svgIcon('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A4.5 4.5 0 0 0 12 6a4.5 4.5 0 0 0-10 2.5C2 10.8 3.5 12.5 5 14l7 7z"/>'),
  heartOn: svgIcon('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A4.5 4.5 0 0 0 12 6a4.5 4.5 0 0 0-10 2.5C2 10.8 3.5 12.5 5 14l7 7z"/>', true),
  volume: svgIcon('<polygon points="4 9 9 9 13 5 13 19 9 15 4 15 4 9" fill="currentColor" stroke="none"/><path d="M16 9.5a4 4 0 0 1 0 5"/>'),
  mute: svgIcon('<polygon points="4 9 9 9 13 5 13 19 9 15 4 15 4 9" fill="currentColor" stroke="none"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>'),
  lyrics: svgIcon('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  queue: svgIcon('<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/>'),
  expand: svgIcon('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>'),
  close: svgIcon('<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>'),
  menu: svgIcon('<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>'),
  search: svgIcon('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'),
  home: svgIcon('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-7H10v7H5a1 1 0 0 1-1-1z"/>'),
  library: svgIcon('<rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="4" width="7" height="16" rx="1"/>'),
  plus: svgIcon('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),
  more: svgIcon('<circle cx="6" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.6" fill="currentColor" stroke="none"/>'),
  help: svgIcon('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>'),
  sun: svgIcon('<circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.9" y1="4.9" x2="6.3" y2="6.3"/><line x1="17.7" y1="17.7" x2="19.1" y2="19.1"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.9" y1="19.1" x2="6.3" y2="17.7"/><line x1="17.7" y1="6.3" x2="19.1" y2="4.9"/>'),
  moon: svgIcon('<path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z"/>'),
  eq: svgIcon('<line x1="6" y1="20" x2="6" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="18" y1="20" x2="18" y2="13"/><circle cx="6" cy="8" r="2" fill="currentColor" stroke="none"/><circle cx="12" cy="6" r="2" fill="currentColor" stroke="none"/><circle cx="18" cy="11" r="2" fill="currentColor" stroke="none"/>'),
  share: svgIcon('<circle cx="18" cy="5" r="2.4"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="19" r="2.4"/><line x1="8.2" y1="13.2" x2="15.8" y2="17.8"/><line x1="15.8" y1="6.2" x2="8.2" y2="10.8"/>'),
  sleep: svgIcon('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 16 14"/>'),
  palette: svgIcon('<path d="M12 3a9 9 0 1 0 .4 18h.6a2.2 2.2 0 0 0 0-4.4H12"/><circle cx="7.5" cy="10.5" r="1" fill="currentColor" stroke="none"/><circle cx="10.2" cy="7.2" r="1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="16.8" cy="11" r="1" fill="currentColor" stroke="none"/>'),
  fade: svgIcon('<path d="M4 17c3.5-7 12.5-7 16 0"/><path d="M4 7c3.5 7 12.5 7 16 0"/>'),
  songs: svgIcon('<circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M9 18V6l12-2v12"/>'),
  album: svgIcon('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>'),
  artist: svgIcon('<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>'),
  clock: svgIcon('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 16 14"/>'),
  spark: svgIcon('<path d="M12 3l1.4 5.2L19 10l-5.6 1.8L12 17l-1.4-5.2L5 10l5.6-1.8z" fill="currentColor" stroke="none"/>'),
  check: svgIcon('<polyline points="5 12 10 17 20 7"/>'),
  replay: svgIcon('<path d="M3 12a9 9 0 1 0 3-6.7"/><polyline points="3 4 3 9 8 9"/>'),
  add: svgIcon('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>')
};

function icon(name, cls) {
  return `<span class="ico${cls ? " " + cls : ""}" aria-hidden="true">${ICONS[name] || ""}</span>`;
}

function setIcon(el, name) {
  if (!el || !ICONS[name]) return;
  el.innerHTML = ICONS[name];
}

function fillIcons(root) {
  (root || document).querySelectorAll("[data-icon]").forEach(el => {
    const name = el.dataset.icon;
    if (!ICONS[name]) return;
    el.innerHTML = ICONS[name];
  });
}

fillIcons();
