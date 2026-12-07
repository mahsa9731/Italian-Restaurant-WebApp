<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Forno a Legna

- Read [DECISIONS.md](DECISIONS.md) before changing architecture, UX, accounts, or checkout. Record newly agreed decisions there with their rationale and mark open choices as pending.
- Keep a single Persian RTL menu and preserve compatibility with historical restaurant IDs in receipts and saved carts. Preserve responsive navigation, reduced-motion support, and matching Giulia portraits and taste guides when editing the catalog.
- Keep the Next.js static export and the Cloudflare Worker API working together. Validate pricing, discounts, payment status, and order ownership in the Worker. Keep guest ordering available and limit discounts to authenticated accounts.
- Use the app’s own username and password flow. Keep password verification and session ownership in the Worker.
- Store receipt details at registration, remove only submitted quantities from the cart, and enforce welcome eligibility against verified payments. Keep account order history scoped to the owner. Consume discount codes atomically at application and bind each to one checkout request.
- Keep the approved Forno a Legna logo and shared brand names in sync across navigation, receipts, and page metadata.
- Use dish-specific names for repeated controls, persistent live regions for meaningful updates, and visible keyboard focus. Preserve native link, button, and disclosure semantics. Check focus across dialogs, search, and the cart.
- Apply schema updates through Drizzle migrations. Store deployment credentials in runtime secrets. Keep the English README in sync when setup or API behavior changes.
- Increment the catalog revision in `worker/catalog.ts` when changing menu data. Verify the D1-backed `/api/menu` after deployment. For publication, use the media commit build command in the README.
- Sync with GitHub `main` before editing and preserve other contributors' changes. Run checks appropriate to the change, commit focused updates, and push to `origin/main` when the user has asked for ongoing GitHub delivery. Verify the destination commit and keep the existing Site audience when deploying.
