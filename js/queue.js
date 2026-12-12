function queueAdd(id, next) {
  if (!byId(id)) return;
  if (!queue.length) return playList([id], id, false);
  if (next) queue.splice(qpos + 1, 0, id);
  else queue.push(id);
  rebuildOrder(true);
  renderQueue();
  toast(next ? "Playing next" : "Added to queue");
}

function renderQueue() {
  $("queuelist").innerHTML = queue.map((id, i) => {
    const t = byId(id);
    if (!t) return "";
    return `<li class="${i === qpos ? "on" : ""}" data-qid="${i}"><img src="${t.art}" alt=""><span>${esc(t.title)}<br><small class="muted">${esc(t.artist)}</small></span>${i === qpos ? '<em class="q-now">Now</em>' : ""}</li>`;
  }).join("") || `<div class="empty"><img class="logo-empty" src="${LOGO}" alt="PulseBox"><p>Queue is empty</p></div>`;
}

$("queuelist").addEventListener("click", e => {
  const li = e.target.closest("[data-qid]");
  if (!li) return;
  qpos = +li.dataset.qid;
  loadCurrent(true);
});
