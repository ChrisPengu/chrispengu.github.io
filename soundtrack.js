const soundtrack = document.querySelector("[data-soundtrack]");
const player = soundtrack.querySelector("[data-player]");
const desktop = matchMedia("(min-width: 850px) and (min-height: 420px)");
const album = "0HYtMQjaD65r8hSGGxvkHj";
let api;
let requested = false;
let controller;

function mountSpotify() {
  if (!soundtrack.open || !api || player.firstElementChild) return;
  const host = document.createElement("div");
  const slot = document.createElement("div");
  host.append(slot);
  player.append(host);
  api.createController(slot, {
    uri: `spotify:album:${album}`,
    width: "100%",
    height: 152,
  }, (embed) => {
    if (!soundtrack.open || !host.isConnected) {
      embed.destroy();
      return;
    }
    controller = embed;
    host.querySelector("iframe")?.setAttribute("title", "Amphoreus soundtrack on Spotify");
    embed.addListener("ready", () => {
      if (soundtrack.open && controller === embed) embed.play();
    });
  });
}

function updatePlayer() {
  if (!soundtrack.open) {
    controller?.destroy();
    controller = undefined;
    player.replaceChildren();
    return;
  }
  if (api) {
    mountSpotify();
    return;
  }
  if (requested) return;
  requested = true;
  window.onSpotifyIframeApiReady = (spotify) => {
    api = spotify;
    mountSpotify();
  };
  const script = document.createElement("script");
  script.src = "https://open.spotify.com/embed/iframe-api/v1";
  script.async = true;
  script.addEventListener("error", () => {
    requested = false;
    if (!soundtrack.open || player.firstElementChild) return;
    const frame = document.createElement("iframe");
    frame.src = `https://open.spotify.com/embed/album/${album}?theme=0`;
    frame.title = "Amphoreus soundtrack on Spotify";
    frame.allow = "autoplay; encrypted-media; picture-in-picture";
    player.append(frame);
  });
  document.head.append(script);
}

soundtrack.addEventListener("toggle", updatePlayer);
if (desktop.matches) soundtrack.open = true;
