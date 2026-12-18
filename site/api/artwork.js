export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed" });
  }

  let artworkUrl;
  try {
    artworkUrl = new URL(String(request.query.url || ""));
  } catch {
    return response.status(400).json({ error: "A Spotify artwork URL is required" });
  }

  if (artworkUrl.protocol !== "https:" || artworkUrl.hostname !== "i.scdn.co" || !/^\/image\/[a-zA-Z0-9]+$/.test(artworkUrl.pathname)) {
    return response.status(400).json({ error: "Invalid Spotify artwork URL" });
  }

  try {
    const upstream = await fetch(artworkUrl, { headers: { Accept: "image/*" } });
    if (!upstream.ok) return response.status(upstream.status).json({ error: "Spotify artwork is unavailable" });
    const contentType = upstream.headers.get("content-type") || "";
    if (!contentType.startsWith("image/")) return response.status(502).json({ error: "Spotify returned an invalid artwork file" });

    const body = Buffer.from(await upstream.arrayBuffer());
    response.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
    response.setHeader("Content-Type", contentType);
    response.setHeader("X-Content-Type-Options", "nosniff");
    return response.status(200).send(body);
  } catch {
    return response.status(502).json({ error: "Could not reach Spotify artwork" });
  }
}
