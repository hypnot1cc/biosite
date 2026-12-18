const CANVAS_API = "https://sptofiycanbas.vercel.app/api/canvas";

export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed" });
  }

  const trackId = String(request.query.trackId || "");
  if (!/^[a-zA-Z0-9]{22}$/.test(trackId)) {
    return response.status(400).json({ error: "A valid Spotify track ID is required" });
  }

  try {
    const upstreamUrl = new URL(CANVAS_API);
    upstreamUrl.searchParams.set("trackId", trackId);
    const upstream = await fetch(upstreamUrl, { headers: { Accept: "application/json" } });
    const body = await upstream.text();
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json; charset=utf-8");
    return response.status(upstream.status).send(body);
  } catch {
    return response.status(502).json({ error: "Could not reach the Spotify Canvas API" });
  }
}
