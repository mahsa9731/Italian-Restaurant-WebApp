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
const mediaCommit = process.env.CATALOG_MEDIA_COMMIT;
if (mediaCommit && !/^[0-9a-f]{40}$/.test(mediaCommit)) {
  throw new Error("CATALOG_MEDIA_COMMIT must be a full Git commit SHA");
}
const catalogMedia = {};
for (const file of files.filter((entry) => entry.isFile())) {
  const path = join(file.parentPath, file.name);
  const urlPath = "/" + path.slice(4);
  const type = mime[extname(path)] ?? "application/octet-stream";
  if (mediaCommit && /^\/images\/(catalog|cities)\/.+\.webp$/.test(urlPath)) {
    catalogMedia[urlPath] = `https://raw.githubusercontent.com/mahsa9731/Italian-Restaurant-WebApp/${mediaCommit}/public${urlPath}`;
  } else {
    assets[urlPath] = [type, (await readFile(path)).toString("base64")];
  }
}

await build({
  entryPoints: ["worker/index.ts"],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  outfile: "dist/server/index.js",
  define: { STATIC_ASSETS: JSON.stringify(assets), CATALOG_MEDIA: JSON.stringify(catalogMedia) },
});
