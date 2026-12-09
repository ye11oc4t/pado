import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { calculateSettlement, previewVote, ships } from "./src/domain.mjs";
import { getSolanaStatus } from "./src/solana.mjs";

const root = fileURLToPath(new URL("./public/", import.meta.url));
const port = Number(process.env.PORT || 3000);
const mimeTypes = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };

function sendJson(response, status, body) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 32768) throw new RangeError("request body is too large");
    chunks.push(chunk);
  }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {};
}

async function serveStatic(pathname, response) {
  const relative = pathname === "/" ? "index.html" : decodeURIComponent(pathname).replace(/^\/+/, "");
  const target = path.resolve(root, relative);
  if (!target.startsWith(path.resolve(root) + path.sep) && target !== path.join(root, "index.html")) return sendJson(response, 403, { error: "forbidden" });
  try {
    const info = await stat(target);
    if (!info.isFile()) throw new Error("not a file");
    const body = await readFile(target);
    response.writeHead(200, {
      "content-type": mimeTypes[path.extname(target).toLowerCase()] || "application/octet-stream",
      "cache-control": path.extname(target) === ".html" ? "no-cache" : "public, max-age=3600",
      "content-security-policy": "default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' https: data: blob:; connect-src 'self' https:; font-src 'self' https: data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY"
    });
    response.end(body);
  } catch {
    sendJson(response, 404, { error: "not_found" });
  }
}

export function createPadoServer() {
  return createServer(async (request, response) => {
    const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
    try {
      if (request.method === "GET" && url.pathname === "/api/health") return sendJson(response, 200, { ok: true, service: "pado-demo-api" });
      if (request.method === "GET" && url.pathname === "/api/solana/status") return sendJson(response, 200, await getSolanaStatus());
      if (request.method === "GET" && url.pathname === "/api/ships") return sendJson(response, 200, { items: ships, mode: "demo" });
      if (request.method === "POST" && url.pathname === "/api/settlements/preview") return sendJson(response, 200, calculateSettlement(await readJson(request)));
      if (request.method === "POST" && url.pathname === "/api/votes/preview") return sendJson(response, 200, previewVote(await readJson(request)));
      if (request.method === "GET" || request.method === "HEAD") return await serveStatic(url.pathname, response);
      return sendJson(response, 405, { error: "method_not_allowed" });
    } catch (error) {
      const status = error instanceof RangeError || error instanceof SyntaxError ? 400 : 500;
      return sendJson(response, status, { error: status === 400 ? error.message : "internal_error" });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createPadoServer().listen(port, "0.0.0.0", () => console.log(`PADO demo listening on http://localhost:${port}`));
}
