// Serves the exported preview (preview/out) the way GitHub Pages does, under
// /Belinda-blossoms/, so it can be checked before pushing. No dependencies.
// Usage: npm run preview:build && npm run preview:serve
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "out");
const base = process.env.PREVIEW_BASE_PATH ?? "/Belinda-blossoms";
const port = Number(process.env.PORT ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff",
};

function send(res, status, file) {
  res.writeHead(status, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}

createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
  if (url === "/" || url === "") return res.writeHead(302, { Location: `${base}/` }).end();
  if (!url.startsWith(`${base}/`) && url !== base) return send(res, 404, path.join(root, "404.html"));
  let file = path.join(root, url.slice(base.length));
  if (!file.startsWith(root)) return res.writeHead(400).end();
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!existsSync(file)) return send(res, 404, path.join(root, "404.html"));
  send(res, 200, file);
}).listen(port, () => console.log(`Preview at http://localhost:${port}${base}/`));
