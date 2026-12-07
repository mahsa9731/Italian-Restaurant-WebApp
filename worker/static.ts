declare const STATIC_ASSETS: Record<string, readonly [type: string, base64: string]>;
declare const CATALOG_MEDIA: Record<string, string>;

async function catalogMedia(request: Request, source: string) {
  const headers = new Headers();
  const etag = request.headers.get("If-None-Match");
  if (etag) headers.set("If-None-Match", etag);

  try {
    const upstream = await fetch(source, {
      method: request.method, headers, redirect: "error", signal: AbortSignal.timeout(7000),
    });
    if (upstream.ok || upstream.status === 304) {
      const responseHeaders = new Headers({
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=3600",
      });
      const upstreamEtag = upstream.headers.get("ETag");
      if (upstreamEtag) responseHeaders.set("ETag", upstreamEtag);
      return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
    }
  } catch {
    // Let the browser retry a temporary media failure.
  }
  return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
}

export function staticAsset(request: Request, url: URL) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405 });
  const path = url.pathname === "/" ? "/index.html" : url.pathname;
  if (Object.hasOwn(CATALOG_MEDIA, path)) return catalogMedia(request, CATALOG_MEDIA[path]);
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
