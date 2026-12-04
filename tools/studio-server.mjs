#!/usr/bin/env node
/**
 * studio-server.mjs — 零依赖静态服务器，只服务本仓库。
 *
 * 目的：让 workbench/studio.html 在 http:// 下运行，而不是 file://。
 * http:// 下 iframe 仍用 sandbox="allow-scripts allow-same-origin"：同源才稳定执行脚本；
 * 因此只应加载自己或信任的 HTML。服务只绑定 127.0.0.1，不等于权限隔离。
 *
 *   npm run studio
 *   → http://127.0.0.1:4173/workbench/studio.html
 *
 * 只绑定 127.0.0.1，不监听公网；不提供上传、写文件或目录列表。
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 4173);
const HOST = "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
};

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
    if (url.pathname === "/") {
      res.writeHead(302, { Location: "/workbench/studio.html" });
      res.end();
      return;
    }
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    const abs = path.resolve(ROOT, rel);
    if (abs !== ROOT && !abs.startsWith(ROOT + path.sep)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("403 forbidden");
      return;
    }
    fs.stat(abs, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("404 not found");
        return;
      }
      const type = MIME[path.extname(abs).toLowerCase()] || "application/octet-stream";
      res.writeHead(200, {
        "Content-Type": type,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      fs.createReadStream(abs).pipe(res);
    });
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("500 " + String(err));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`PLAYSMITH STUDIO → http://${HOST}:${PORT}/workbench/studio.html`);
  console.log(`自检 → http://${HOST}:${PORT}/workbench/studio.html?selftest=1`);
  console.log("只绑定 127.0.0.1；Ctrl+C 停止。");
});
