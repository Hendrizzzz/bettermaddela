import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

export const outputRoot = resolve(process.env.SITE_DIR ?? "out");
const types = {
  ".css": "text/css", ".csv": "text/csv; charset=utf-8", ".geojson": "application/json", ".html": "text/html; charset=utf-8",
  ".ics": "text/calendar; charset=utf-8", ".jpg": "image/jpeg",
  ".js": "text/javascript", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png",
  ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml",
};

/** The file a request would get, or null. Answers folders the way the host does. */
export function fileFor(pathname) {
  let path = resolve(outputRoot, `.${decodeURIComponent(pathname)}`);
  // Builds made on Windows keep Next's prefetch parts in folders instead of in one dotted name.
  const part = /^(.*__next\.)(.+)(\.txt)$/.exec(path);
  if (part && !existsSync(path)) path = part[1] + part[2].replaceAll(".", "/") + part[3];
  if (path !== outputRoot && !path.startsWith(outputRoot + sep)) return null;
  try {
    if (statSync(path).isDirectory()) path = join(path, "index.html");
    return statSync(path).isFile() ? path : null;
  } catch {
    return null;
  }
}

/** Serves the built site on a free local port. */
export async function serveOut() {
  const server = createServer((request, response) => {
    const path = fileFor(new URL(request.url, "http://local").pathname);
    if (!path) return response.writeHead(404).end("Not found");
    response.writeHead(200, { "Content-Type": types[extname(path)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    createReadStream(path).pipe(response);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => { server.close(); server.closeAllConnections(); } };
}
