const defaultBackend = "https://miz-italiai-pasta.stillmockingbird3.chatgpt.site";
const bodyLimit = 32_000;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function problem(error: string, status: number) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

async function forward(request: Request) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/")) return problem("route", 404);

  try {
    // Next can use an internal hostname in Request.url. Host gives us the storefront domain.
    const protocol = process.env.VERCEL === "1" ? "https:" : url.protocol;
    const host = request.headers.get("Host") ?? url.host;
    const storefront = new URL(protocol + "//" + host);
    if (storefront.username || storefront.password || storefront.pathname !== "/" || storefront.search || storefront.hash ||
      (request.method === "POST" && request.headers.get("Origin") !== storefront.origin)) {
      return problem("origin", 403);
    }

    const target = new URL(process.env.FORNO_API_ORIGIN ?? defaultBackend);
    if (target.protocol !== "https:" || target.username || target.password ||
      target.pathname !== "/" || target.search || target.hash) {
      return problem("unavailable", 503);
    }
    const backendOrigin = target.origin;
    target.pathname = url.pathname;
    target.search = url.search;

    const headers = new Headers();
    const cookies = request.headers.get("Cookie");
    const contentType = request.headers.get("Content-Type");
    if (cookies) headers.set("Cookie", cookies);
    if (contentType) headers.set("Content-Type", contentType);
    let body;
    if (request.method === "POST") {
      // The client must be same-origin with Vercel before the upstream origin is substituted.
      headers.set("Origin", backendOrigin);
      if (Number(request.headers.get("Content-Length")) > bodyLimit) return problem("cart", 413);
      body = await request.arrayBuffer();
      if (body.byteLength > bodyLimit) return problem("cart", 413);
    }
    const result = await fetch(target, {
      method: request.method, headers, body, redirect: "manual", cache: "no-store",
      signal: AbortSignal.timeout(18_000),
    });

    const outgoing = new Headers({ "Cache-Control": "no-store" });
    for (const name of ["Content-Type", "Retry-After"]) {
      const value = result.headers.get(name);
      if (value) outgoing.set(name, value);
    }
    for (const cookie of result.headers.getSetCookie()) outgoing.append("Set-Cookie", cookie);
    const location = result.headers.get("Location");
    if (location) {
      const destination = new URL(location, target);
      if (destination.origin === backendOrigin) {
        const redirect = new URL(storefront.origin);
        redirect.pathname = destination.pathname;
        redirect.search = destination.search;
        redirect.hash = destination.hash;
        outgoing.set("Location", redirect.href);
      } else {
        outgoing.set("Location", destination.href);
      }
    }
    return new Response(result.body, { status: result.status, headers: outgoing });
  } catch {
    return problem("unavailable", 503);
  }
}

export const GET = forward;
export const POST = forward;
