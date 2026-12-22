// Static, read-only preview. No request log, upload endpoint or learner service.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const page = readFileSync(new URL("./dist/Homework.html", import.meta.url));
const gz = gzipSync(page);
createServer((req, res) => {
  if (
    !["GET", "HEAD"].includes(req.method) ||
    !["/", "/Homework.html"].includes(req.url)
  ) {
    res.writeHead(404).end();
    return;
  }
  const zip = /\bgzip\b/.test(req.headers["accept-encoding"] || "");
  const data = zip ? gz : page;
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "Content-Length": data.length,
    ...(zip ? { "Content-Encoding": "gzip" } : {}),
  });
  res.end(req.method === "HEAD" ? undefined : data);
}).listen(3000, "0.0.0.0");
