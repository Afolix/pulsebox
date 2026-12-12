const SHORTCUTS = [
  ["Space", "Play / pause"],
  ["/", "Focus search"],
  ["Left / Right", "Seek 5 seconds"],
  ["Up / Down", "Volume"],
  ["N / P", "Next / previous"],
  ["L", "Favourite"],
  ["M", "Mute"],
  ["S / R", "Shuffle / repeat"],
  ["C", "Toggle crossfade"],
  ["Q", "Queue"],
  ["F", "Now playing"],
  ["Shift + S", "Share track"]
];

function mountHelp() {
  const dlg = $("help");
  const dl = h("dl");
  SHORTCUTS.forEach(([key, desc]) => {
    dl.append(h("div", {}, h("dt", { text: key }), h("dd", { text: desc })));
  });
  dlg.replaceChildren(
    h("h3", { text: "Keyboard shortcuts" }),
    dl,
    h("form", { method: "dialog" }, h("button", { class: "btn accent", text: "Close" }))
  );
}

mountHelp();
