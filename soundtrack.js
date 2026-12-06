const soundtrack = document.querySelector("[data-soundtrack]");
const player = soundtrack.querySelector("[data-player]");
const desktop = matchMedia("(min-width: 850px) and (min-height: 420px)");
const track = "4HrLfBScwuZRaYYAKrszXp";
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
    uri: `spotify:track:${track}`,
    width: "100%",
    height: 152,
  }, (embed) => {
    if (!soundtrack.open || !host.isConnected) {
      embed.destroy();
      return;
    }
    controller = embed;
    host.querySelector("iframe")?.setAttribute("title", "Cyrene Theme by tnbee on Spotify");
    embed.addListener("ready", () => {
      if (soundtrack.open && controller === embed) embed.play();
    });
    let previous;
    let restarting = false;
    embed.addListener("playback_update", ({ data }) => {
      if (!soundtrack.open || controller !== embed || !data?.duration) return;
      const reachedEnd = data.position >= data.duration - 120;
      const resetAtEnd = data.position === 0 && previous?.position >= data.duration - 1500;
      const wasPlaying = previous && !previous.isPaused;
      if (!restarting && wasPlaying && (reachedEnd || resetAtEnd)) {
        restarting = true;
        embed.restart();
      } else if (data.position < 1500 && !data.isPaused) {
        restarting = false;
      }
      previous = data;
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
    frame.src = `https://open.spotify.com/embed/track/${track}?theme=0`;
    frame.title = "Cyrene Theme by tnbee on Spotify";
    frame.allow = "autoplay; encrypted-media; picture-in-picture";
    player.append(frame);
  });
  document.head.append(script);
}

soundtrack.addEventListener("toggle", updatePlayer);
if (desktop.matches) soundtrack.open = true;
