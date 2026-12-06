const soundtrack = document.querySelector("[data-soundtrack]");
const player = soundtrack.querySelector("[data-player]");
const desktop = matchMedia("(min-width: 850px) and (min-height: 420px)");

function updatePlayer() {
  if (!soundtrack.open) {
    player.replaceChildren();
    return;
  }
  if (player.firstElementChild) return;

  const frame = document.createElement("iframe");
  const firstTrack = "f_53L9xa9GE";
  const options = new URLSearchParams({
    autoplay: "1",
    playlist: "cMjt6ijYx7A,rzAnLhhspF8",
    playsinline: "1",
    rel: "0",
  });
  frame.src = `https://www.youtube-nocookie.com/embed/${firstTrack}?${options}`;
  frame.title = "Amphoreus soundtrack on YouTube";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allowFullscreen = true;
  player.append(frame);
}

soundtrack.addEventListener("toggle", updatePlayer);
if (desktop.matches) soundtrack.open = true;
