declare const STATIC_ASSETS: Record<string, readonly [type: string, base64: string]>;
declare const CATALOG_MEDIA: Record<string, string>;

export function staticAsset(request: Request, url: URL) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405 });
  const path = url.pathname === "/" ? "/index.html" : url.pathname;
  if (Object.hasOwn(CATALOG_MEDIA, path)) {
    return new Response(null, {
      status: 302,
      headers: { Location: CATALOG_MEDIA[path], "Cache-Control": "public, max-age=300" },
    });
  }
  const asset = Object.hasOwn(STATIC_ASSETS, path) ? STATIC_ASSETS[path] : undefined;
  const [type, base64] = asset ?? STATIC_ASSETS["/404.html"];
  const body = request.method === "HEAD" ? null : Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return new Response(body, {
    status: asset ? 200 : 404,
    headers: {
      "Content-Type": type,
      "Cache-Control": path.startsWith("/_next/static/") && asset
        ? "public, max-age=31536000, immutable" : "no-cache",
    },
  });
}
