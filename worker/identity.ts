import type { D1Database } from "@cloudflare/workers-types";

export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const guestCookie = "__Host-miz_guest";

export function checkoutIdentity(request: Request) {
  const identity = request.headers.get("oai-authenticated-user-id");
  const member = identity && !identity.startsWith("guest:") ? identity : null;
  const token = request.headers.get("Cookie")?.match(new RegExp("(?:^|;\\s*)" + guestCookie + "=([^;]*)"))?.[1];
  const guest = token && uuid.test(token) ? "guest:" + token : null;
  return { member, guest };
}

export async function prepareAccount(
  db: D1Database, { member, guest }: ReturnType<typeof checkoutIdentity>,
) {
  const nextGuest = member || guest ? null : crypto.randomUUID();
  const owner = member ?? guest ?? "guest:" + nextGuest;
  if (member) {
    await db.prepare("INSERT INTO accounts (id, created_at) VALUES (?, ?) ON CONFLICT(id) DO NOTHING")
      .bind(member, Date.now()).run();
  }

  // This identifier separates browser checkout attempts without exposing the guest cookie.
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(owner)));
  const scope = Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return Response.json({ signedIn: Boolean(member), scope }, {
    headers: {
      "Cache-Control": "no-store",
      ...(nextGuest ? {
        "Set-Cookie": guestCookie + "=" + nextGuest + "; Max-Age=2592000; Path=/; Secure; HttpOnly; SameSite=Lax",
      } : {}),
    },
  });
}
