# Project decisions

This log records choices that shape Italian Table. When a decision changes, record the new choice, its reason, and which earlier entry it replaces.

## Accepted decisions

| ID | Area | Decision and reason |
| --- | --- | --- |
| D01 | Product language and scope | Serve Roma, Firenze, and Napoli through one Persian, right-to-left menu. The shared catalog supports restaurant prices, five food and drink categories, search, filters, and sorting. |
| D02 | Frontend | Keep the Next.js App Router, React, TypeScript, Tailwind CSS, and shadcn/ui. The frontend exports as static assets. Keep the desktop category navigation and mobile shortcuts adapted to available space. |
| D03 | Visual identity | Use the category's Italian city, palette, and ingredient imagery for Explore Italy. Keep the details rail on the right on wide layouts and above the dish on phones. |
| D04 | Motion and customization | Use Motion for category changes, scrolling, and add-on previews. Respect reduced-motion preferences. Save selected add-ons with the cart line so the same dish can be ordered in different variants. |
| D05 | Stories | Giulia Moretti is the Italian chef and illustrated host. Give each menu item its own portrait and pose, a short Persian story with a source, and a taste guide that supports ordering decisions. On phones, read the story and guide before the portrait. On desktop, pair the story with the portrait and place the taste guide across the lower row. |
| D06 | Catalog | Keep food and drink data shared between the frontend and checkout. The current menu includes eight pizzas and sixteen Italian drinks. Display preparation time as an estimate that depends on restaurant traffic and order volume. |
| D07 | Cart | Save the cart in browser storage across categories, restaurants, and reloads. When payment succeeds, remove only the purchased lines or quantities. Keep later additions and unpaid items available. |
| D08 | Hosting and data | Deploy the static export and same-origin API together as a Cloudflare Worker in the existing public ChatGPT Site. Use Cloudflare D1 for durable order and account data, with Drizzle schema and checked-in SQL migrations. |
| D09 | Orders and payments | Calculate prices and allowed add-ons on the server. Create one order per owner and request ID. Use the stored amount for Zarinpal and verify the callback with the gateway before marking an order paid. Configure live payments through the Worker runtime secret. |
| D10 | Guest checkout | Allow guest orders with an opaque browser session cookie. Authorize order status by the original guest browser or the owning account. Explain the guest discount policy before checkout. D13 replaces the original ChatGPT sign-in choice. |
| D11 | Discounts | Only signed-in customers can redeem codes. Preview the discount in the cart and check the active code and payable amount again at submission. Store the discount and final total with the order. The first implementation supports percentage codes from 1 to 99 and ships with an empty code table. |
| D12 | Delivery and verification | Keep GitHub `main` as the shared source. Use focused commits and push them in the requested order. For app changes, build and verify the release, then publish to the existing Site with its current audience. Keep the repository README in English. |
| D13 | First-party accounts | Customers register and sign in within Italian Table using a username and password. Store salted Argon2id hashes and hashed session tokens in D1. Preserve legacy account and order rows. The app creates a fresh account for each local registration because the previous identities have no local credentials. |
| D14 | Action icons | Use distinct icons and visible Persian labels for different actions that used to rely on underline styling. Preserve keyboard focus cues and use anchors for navigation and buttons for actions. |

## Decisions still open

| Area | Decision to make |
| --- | --- |
| Discount campaigns | Choose the first codes, percentages, eligibility and distribution. Decide whether campaigns need expiry, redemption limits, or assignment to specific accounts before expanding the data model. |
| Live payments | Choose the merchant and test environment, then set the Zarinpal runtime credential and verify the full return flow before enabling live checkout. |
| Future improvements | Record new choices with their rationale when the next menu, account, checkout, or design change is agreed. |
