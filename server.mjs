import http from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";

const ROOT_DIR = process.cwd();
const PORT = Number(process.env.PORT || 5173);

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

function sendError(response, statusCode, message) {
  response.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(message);
}

const server = http.createServer((request, response) => {
  const pathWithoutQuery = (request.url || "/").split("?")[0];
  const relativePath = pathWithoutQuery === "/" ? "/index.html" : pathWithoutQuery;
  const filePath = resolve(ROOT_DIR, `.${relativePath}`);

  if (!filePath.startsWith(ROOT_DIR)) {
    sendError(response, 403, "Forbidden");
    return;
  }

  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    sendError(response, 404, "Not found");
    return;
  }

  const extension = extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[extension] || "application/octet-stream";

  response.writeHead(200, { "Content-Type": contentType });
  createReadStream(filePath).pipe(response);
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Snake game server running at http://localhost:${PORT}`);
});
