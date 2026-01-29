const http = require("http");
const fs = require("fs");
const path = require("path");

const HOST = "0.0.0.0";
const PORT = Number(process.env.PORT || 3000);

const ROOT_DIR = __dirname;
const DEFAULT_FILE = "dashboard_banco_dados.html";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

function resolveFilePath(urlPathname) {
  let pathname = "/";
  try {
    pathname = decodeURIComponent(urlPathname || "/");
  } catch {
    return null;
  }
  const relativePath =
    pathname === "/" ? DEFAULT_FILE : pathname.replace(/^\/+/, "");
  const filePath = path.join(ROOT_DIR, relativePath);

  const rootWithSep = ROOT_DIR.endsWith(path.sep) ? ROOT_DIR : ROOT_DIR + path.sep;
  if (!filePath.startsWith(rootWithSep) && filePath !== ROOT_DIR) return null;

  return filePath;
}

function send(res, statusCode, headers, body) {
  res.writeHead(statusCode, headers);
  res.end(body);
}

function createServer() {
  return http.createServer((req, res) => {
  if (!req.url) return send(res, 400, { "Content-Type": "text/plain; charset=utf-8" }, "Bad Request");

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (url.pathname === "/healthz") {
    return send(res, 200, { "Content-Type": "text/plain; charset=utf-8" }, "ok");
  }

  const filePath = resolveFilePath(url.pathname);
  if (!filePath) return send(res, 400, { "Content-Type": "text/plain; charset=utf-8" }, "Bad Request");

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      return send(res, 404, { "Content-Type": "text/plain; charset=utf-8" }, "Not Found");
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-store",
    });

    const stream = fs.createReadStream(filePath);
    stream.on("error", () => send(res, 500, { "Content-Type": "text/plain; charset=utf-8" }, "Internal Server Error"));
    stream.pipe(res);
  });
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, HOST, () => {
    console.log(`Listening on http://${HOST}:${PORT}`);
  });
}

module.exports = { createServer };
