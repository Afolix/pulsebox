function paintLike() {
  const t = current();
  const on = !!(t && t.liked);
  ["mlike", "nlike"].forEach(id => {
    $(id).classList.toggle("on", on);
    setIcon($(id), on ? "heartOn" : "heart");
  });
}

function toggleLike(id) {
  const t = byId(id || current()?.id);
  if (!t) return;
  t.liked = !t.liked;
  saveLib();
  paintLike();
  if (["liked", "home"].includes(view.page)) renderView();
}

function renderLiked() {
  if (view.page !== "liked") return false;
  const list = tracks.filter(t => t.liked);
  $("view").innerHTML = header("Liked songs", `${list.length} favourites`, list.map(t => t.id)) + rows(list);
  return true;
}
