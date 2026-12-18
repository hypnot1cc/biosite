import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const canvasApiUrl = "https://sptofiycanbas.vercel.app/api/canvas";
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);

  if (requestUrl.pathname === "/api/canvas") {
    if (request.method !== "GET") {
      response.writeHead(405, { Allow: "GET", "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "Method not allowed" }));
      return;
    }

    const trackId = requestUrl.searchParams.get("trackId") || "";
    if (!/^[a-zA-Z0-9]{22}$/.test(trackId)) {
      response.writeHead(400, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "A valid Spotify track ID is required" }));
      return;
    }

    try {
      const upstreamUrl = new URL(canvasApiUrl);
      upstreamUrl.searchParams.set("trackId", trackId);
      const upstream = await fetch(upstreamUrl, { headers: { Accept: "application/json" } });
      const body = await upstream.arrayBuffer();
      response.writeHead(upstream.status, {
        "Cache-Control": "no-store",
        "Content-Type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
      });
      response.end(Buffer.from(body));
    } catch {
      response.writeHead(502, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "Could not reach the Spotify Canvas API" }));
    }
    return;
  }

  if (requestUrl.pathname === "/api/artwork") {
    if (request.method !== "GET") {
      response.writeHead(405, { Allow: "GET", "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "Method not allowed" }));
      return;
    }

    let artworkUrl;
    try {
      artworkUrl = new URL(requestUrl.searchParams.get("url") || "");
    } catch {
      response.writeHead(400, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "A Spotify artwork URL is required" }));
      return;
    }

    if (artworkUrl.protocol !== "https:" || artworkUrl.hostname !== "i.scdn.co" || !/^\/image\/[a-zA-Z0-9]+$/.test(artworkUrl.pathname)) {
      response.writeHead(400, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "Invalid Spotify artwork URL" }));
      return;
    }

    try {
      const upstream = await fetch(artworkUrl, { headers: { Accept: "image/*" } });
      if (!upstream.ok) {
        response.writeHead(upstream.status, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ error: "Spotify artwork is unavailable" }));
        return;
      }
      const contentType = upstream.headers.get("content-type") || "";
      if (!contentType.startsWith("image/")) {
        response.writeHead(502, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ error: "Spotify returned an invalid artwork file" }));
        return;
      }
      response.writeHead(200, { "Cache-Control": "public, max-age=3600", "Content-Type": contentType, "X-Content-Type-Options": "nosniff" });
      response.end(Buffer.from(await upstream.arrayBuffer()));
    } catch {
      response.writeHead(502, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "Could not reach Spotify artwork" }));
    }
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Method not allowed");
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    response.writeHead(400);
    response.end("Bad request");
    return;
  }

  const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const filePath = path.resolve(projectRoot, relativePath);
  const pathFromRoot = path.relative(projectRoot, filePath);
  if (pathFromRoot.startsWith("..") || path.isAbsolute(pathFromRoot)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const fileInfo = await stat(filePath);
    if (!fileInfo.isFile()) throw new Error("Not a file");
    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Length": fileInfo.size,
      "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    if (request.method === "HEAD") response.end();
    else createReadStream(filePath).pipe(response);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Bio site running at http://localhost:${port}`);
});
