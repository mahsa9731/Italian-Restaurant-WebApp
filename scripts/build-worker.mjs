import { build } from "esbuild";
import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const mime = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const files = await readdir("out", { recursive: true, withFileTypes: true });
const assets = {};
for (const file of files.filter((entry) => entry.isFile())) {
  const path = join(file.parentPath, file.name);
  const type = mime[extname(path)] ?? "application/octet-stream";
  assets["/" + path.slice(4)] = [type, (await readFile(path)).toString("base64")];
}

await build({
  entryPoints: ["worker/index.ts"],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  outfile: "dist/server/index.js",
  define: { STATIC_ASSETS: JSON.stringify(assets) },
});
