const spotifyCanvasSettings = { apiUrl: "/api/canvas" };
const spotifyCanvasVideo = document.querySelector("#spotify-canvas");
const canvasColorSampler = document.querySelector("#canvas-color-sampler");
let currentCanvasTrackId = "";
let canvasRequest;
let canvasRetryTimer;
let canvasRevision = 0;
let samplerTimeout;

function clearCanvasVideo() {
  spotifyCanvasVideo.classList.remove("is-playing");
  spotifyCanvasVideo.pause();
  spotifyCanvasVideo.removeAttribute("src");
  spotifyCanvasVideo.load();
}

function stopCanvasColorSampler() {
  window.clearTimeout(samplerTimeout);
  canvasColorSampler.pause();
  canvasColorSampler.onloadeddata = null;
  canvasColorSampler.onerror = null;
  canvasColorSampler.removeAttribute("src");
  canvasColorSampler.load();
}

function resetCanvasFrameColor() {
  document.documentElement.style.removeProperty("--frame-color");
}

function applyFrameColor(source, revision) {
  if (revision !== canvasRevision) return false;
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = 24;
  sampleCanvas.height = 24;
  const context = sampleCanvas.getContext("2d", { willReadFrequently: true });
  if (!context) return false;

  context.drawImage(source, 0, 0, sampleCanvas.width, sampleCanvas.height);
  const pixels = context.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height).data;
  let red = 0;
  let green = 0;
  let blue = 0;
  let weightSum = 0;

  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index + 3] < 96) continue;
    const high = Math.max(pixels[index], pixels[index + 1], pixels[index + 2]);
    const low = Math.min(pixels[index], pixels[index + 1], pixels[index + 2]);
    const saturation = high ? (high - low) / high : 0;
    const weight = 0.35 + saturation * 1.4;
    red += pixels[index] * weight;
    green += pixels[index + 1] * weight;
    blue += pixels[index + 2] * weight;
    weightSum += weight;
  }

  if (!weightSum) return false;
  const dim = (value) => Math.min(86, Math.max(6, Math.round((value / weightSum) * 0.34 + 4)));
  const color = `rgb(${dim(red)} ${dim(green)} ${dim(blue)})`;
  document.documentElement.style.setProperty("--frame-color", color);
  return true;
}

async function sampleArtworkColor(artworkUrl, revision) {
  if (!artworkUrl || revision !== canvasRevision) return;
  try {
    const endpoint = new URL("/api/artwork", location.href);
    endpoint.searchParams.set("url", artworkUrl);
    const response = await fetch(endpoint, { cache: "force-cache" });
    if (!response.ok || revision !== canvasRevision) return;
    const bitmap = await createImageBitmap(await response.blob());
    applyFrameColor(bitmap, revision);
    bitmap.close();
  } catch { /* Leave the frame at its neutral color if artwork is unavailable. */ }
}

function matchFrameToCanvas(canvasUrl, artworkUrl, revision) {
  stopCanvasColorSampler();
  let settled = false;
  const useArtwork = () => {
    if (settled || revision !== canvasRevision) return;
    settled = true;
    stopCanvasColorSampler();
    sampleArtworkColor(artworkUrl, revision);
  };
  const useVideoFrame = () => {
    if (settled || revision !== canvasRevision) return;
    try {
      settled = applyFrameColor(canvasColorSampler, revision);
    } catch { settled = false; }
    if (settled) stopCanvasColorSampler();
    else useArtwork();
  };

  canvasColorSampler.crossOrigin = "anonymous";
  canvasColorSampler.onloadeddata = () => {
    if (typeof canvasColorSampler.requestVideoFrameCallback === "function") {
      canvasColorSampler.requestVideoFrameCallback(useVideoFrame);
    } else {
      window.setTimeout(useVideoFrame, 250);
    }
  };
  canvasColorSampler.onerror = useArtwork;
  canvasColorSampler.src = canvasUrl;
  canvasColorSampler.load();
  canvasColorSampler.play().catch(useArtwork);
  samplerTimeout = window.setTimeout(useArtwork, 5000);
}

async function fetchAndPlayCanvas(trackId, revision, artworkUrl) {
  if (location.protocol === "file:") return;

  canvasRequest = new AbortController();
  try {
    const endpoint = new URL(spotifyCanvasSettings.apiUrl, location.href);
    endpoint.searchParams.set("trackId", trackId);
    const response = await fetch(endpoint, { signal: canvasRequest.signal, cache: "no-store" });
    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error("The site’s Canvas route is unavailable. Deploy the updated bio site to Vercel.");
    }
    if (revision !== canvasRevision) return;
    if (!response.ok) throw new Error(result.error || `Canvas API returned ${response.status}`);

    const canvases = result.data?.canvasesList || result.canvasesList || [];
    const canvas = canvases.find((item) => item.trackUri === `spotify:track:${trackId}`) || canvases[0];
    if (!canvas?.canvasUrl) {
      resetCanvasFrameColor();
      return;
    }

    spotifyCanvasVideo.src = canvas.canvasUrl;
    await spotifyCanvasVideo.play();
    if (revision !== canvasRevision) return;
    spotifyCanvasVideo.classList.add("is-playing");
    matchFrameToCanvas(canvas.canvasUrl, artworkUrl, revision);
  } catch (error) {
    if (error.name === "AbortError" || revision !== canvasRevision) return;
    clearCanvasVideo();
    stopCanvasColorSampler();
    resetCanvasFrameColor();
    canvasRetryTimer = window.setTimeout(() => fetchAndPlayCanvas(trackId, revision), 30000);
  }
}

window.updateSpotifyCanvas = (presence) => {
  const trackId = presence.listening_to_spotify ? presence.spotify?.track_id || "" : "";
  if (trackId === currentCanvasTrackId) return;
  currentCanvasTrackId = trackId;
  const revision = ++canvasRevision;
  canvasRequest?.abort();
  window.clearTimeout(canvasRetryTimer);
  stopCanvasColorSampler();
  clearCanvasVideo();

  if (!trackId) {
    resetCanvasFrameColor();
    return;
  }
  if (!/^[a-zA-Z0-9]{22}$/.test(trackId)) {
    resetCanvasFrameColor();
    return;
  }

  resetCanvasFrameColor();
  fetchAndPlayCanvas(trackId, revision, presence.spotify?.album_art_url || "");
};
