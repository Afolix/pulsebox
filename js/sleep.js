function mountSleep() {
  $("sleepstatus").textContent = "Playback will stop after the time you pick.";
  const grid = $("sleepgrid");
  grid.replaceChildren();
  SLEEP_OPTS.forEach(m => {
    grid.append(h("button", { type: "button", text: m + " min", on: { click: () => startSleep(m * 60) } }));
  });
  grid.append(
    h("button", { type: "button", text: "End of track", on: { click: () => startSleep("end") } }),
    h("button", { type: "button", text: "Turn off", on: { click: () => startSleep(0) } })
  );
  $("sleepdlg").append(h("form", { method: "dialog" }, h("button", { class: "btn", text: "Close" })));
}

function startSleep(sec) {
  clearTimeout(sleepId);
  sleepId = 0;
  sleepEnd = 0;
  if (!sec) {
    $("sleepstatus").textContent = "Timer off.";
    $("sleepbtn").classList.remove("on");
    toast("Sleep timer off");
    return;
  }
  $("sleepbtn").classList.add("on");
  if (sec === "end") {
    $("sleepstatus").textContent = "Stops when this song ends.";
    const onEnd = () => {
      audio.removeEventListener("ended", onEnd);
      audio2.removeEventListener("ended", onEnd);
      doSleep();
    };
    audio.addEventListener("ended", onEnd, { once: true });
    audio2.addEventListener("ended", onEnd, { once: true });
    toast("Sleep: end of track");
    return;
  }
  sleepEnd = Date.now() + sec * 1000;
  sleepId = setTimeout(doSleep, sec * 1000);
  $("sleepstatus").textContent = `Stops in ${Math.round(sec / 60)} minutes.`;
  toast(`Sleep timer: ${Math.round(sec / 60)} min`);
}

async function doSleep() {
  fadeVol = player().volume;
  for (let i = 0; i < 16; i++) {
    player().volume = fadeVol * (1 - i / 16);
    await new Promise(r => setTimeout(r, 80));
  }
  player().pause();
  player().volume = fadeVol;
  fadeVol = null;
  $("sleepbtn").classList.remove("on");
  toast("Sleep timer ended");
}

mountSleep();
