import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { extname } from "node:path";
const types = {
  ".html": "text/html; charset=utf-8",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".pdf": "application/pdf",
};
createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    const file = path === "/" ? "/index.html" : path;
    if (
      !/^\/(?:[a-zA-Z0-9_-]+\/)*[\w-]+\.[a-z0-9]+$/.test(file) ||
      !types[extname(file)]
    )
      throw Error();
    const data = await readFile("." + file);
    const headers = {
      "Content-Type": types[extname(file)],
      Vary: "Accept-Encoding",
    };
    const gzip =
      /\bgzip\b/.test(req.headers["accept-encoding"]) &&
      /\.(css|js|html|svg|txt|xml)$/.test(file);
    if (gzip) headers["Content-Encoding"] = "gzip";
    res.writeHead(200, headers).end(gzip ? gzipSync(data) : data);
  } catch {
    res.writeHead(404).end("Page not found");
  }
}).listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
  console.log(
    "Preview running at http://127.0.0.1:" + (process.env.PORT || 4173) + "/",
  ),
);
