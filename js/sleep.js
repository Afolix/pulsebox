SLEEP_OPTS.forEach(m => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = m + " min";
  b.onclick = () => startSleep(m * 60);
  $("sleepgrid").appendChild(b);
});
const endBtn = document.createElement("button");
endBtn.type = "button";
endBtn.textContent = "End of track";
endBtn.onclick = () => startSleep("end");
$("sleepgrid").appendChild(endBtn);
const offBtn = document.createElement("button");
offBtn.type = "button";
offBtn.textContent = "Turn off";
offBtn.onclick = () => startSleep(0);
$("sleepgrid").appendChild(offBtn);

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
