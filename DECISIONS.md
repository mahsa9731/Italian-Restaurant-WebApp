# Project decisions

This log records choices that shape Forno a Legna. When a decision changes, record the new choice, its reason, and which earlier entry it replaces.

## Accepted decisions

| ID | Area | Decision and reason |
| --- | --- | --- |
| D01 | Product language and scope | Use a Persian, right-to-left menu with search, filters, and sorting. D18 replaces the original multi-restaurant scope and D22 expands the menu. |
| D02 | Frontend | Keep the Next.js App Router, React, TypeScript, Tailwind CSS, and shadcn/ui. The frontend exports as static assets. Keep the desktop category navigation and mobile shortcuts adapted to available space. |
| D03 | Visual identity | Use the category's Italian city, palette, and ingredient imagery for Explore Italy. Keep the details rail on the right on wide layouts and above the dish on phones. |
| D04 | Motion and customization | Use Motion for category changes, scrolling, and add-on previews. Respect reduced-motion preferences. Save selected add-ons with the cart line so the same dish can be ordered in different variants. |
| D05 | Stories | Giulia Moretti is the Italian chef and illustrated host. Give each menu item its own portrait and pose, a short Persian story with a source, and a taste guide that supports ordering decisions. On phones, read the story and guide before the portrait. On desktop, pair the story with the portrait and place the taste guide across the lower row. |
| D06 | Catalog | Keep food and drink data shared between the frontend and checkout. The current menu includes eight pizzas and sixteen Italian drinks. Display preparation time as an estimate that depends on restaurant traffic and order volume. |
| D07 | Cart | Save the cart in browser storage across categories and reloads. D15 changes when confirmed orders leave the cart. |
| D08 | Hosting and data | Deploy the static export and same-origin API together as a Cloudflare Worker in the existing public ChatGPT Site. Use Cloudflare D1 for durable order and account data, with Drizzle schema and checked-in SQL migrations. |
| D09 | Orders and payments | Calculate prices and allowed add-ons on the server. Create one order per owner and request ID. Use the stored amount for Zarinpal and verify the callback with the gateway before marking an order paid. Configure live payments through the Worker runtime secret. |
| D10 | Guest checkout | Allow guest orders with an opaque browser session cookie. Authorize order status by the original guest browser or the owning account. Explain the guest discount policy before checkout. D13 replaces the original ChatGPT sign-in choice. |
| D11 | Discounts | Only signed-in customers can redeem codes. D20 defines when the code is consumed and how the checkout validates the applied amount. Store the discount and final total with the order. Campaign codes support percentages from 1 to 99. D16 adds an account welcome offer. |
| D12 | Delivery and verification | Keep GitHub `main` as the shared source. Use focused commits and push them in the requested order. For app changes, build and verify the release, then publish to the existing Site with its current audience. Keep the repository README in English. |
| D13 | First-party accounts | Customers register and sign in within Italian Table using a username and password. Store salted Argon2id hashes and hashed session tokens in D1. Preserve legacy account and order rows. The app creates a fresh account for each local registration because the previous identities have no local credentials. |
| D14 | Action icons | Use distinct icons and visible Persian labels for different actions that used to rely on underline styling. Preserve keyboard focus cues and use anchors for navigation and buttons for actions. |
| D15 | Registration and receipts | Remove the registered quantities once D1 returns an order ID. Keep later additions in the cart. Keep the receipt and payment retry outside the cart. The account lists its orders, with original line names, quantities, prices, discounts, and payment references. Older orders retain their recorded totals. |
| D16 | First three purchases | Offer 10% with an account-specific code for each of the first three paid purchases. A verified payment advances the purchase number. Use one live payment at a time for an account during these purchases so concurrent checkout cannot use the same benefit twice. A pending order can resume payment from its receipt. |
| D17 | Kitchen receipt | Show an animated kitchen ticket and order photo after registration. Show the payment step until the gateway verifies the charge. A verified order enters the preparation queue. Paid receipts reopened from history show the confirmed payment. The graphic respects reduced-motion settings. |
| D18 | Single restaurant and order tracking | Use Italian Table as the single restaurant, with the full catalog and the original default menu prices. Replace restaurant selection with order tracking, including recent receipts, lookup by order ID under the existing ownership check, and member history. Merge existing browser cart variants under the default restaurant ID and preserve historical receipts. |
| D19 | Restaurant identity | The approved brand is Forno a Legna (فورنو آ لِنیا), with an illustrated emblem, a classic FORNO wordmark, and a handwritten A Legna signature. Apply it in the header, footer, favicon, and share metadata, and use the shared brand name in new receipts and account copy. Keep the existing domain and historical receipt records. This updates the name recorded in D18. |
| D20 | Single-use discounts | Applying any code consumes it globally in D1 and binds its reviewed amount to the account, cart, and checkout request. The same application can survive a reload or retry. Removing it never releases the code. Backfill codes already attached to existing orders and preserve their receipts and payment retries. |
| D21 | Menu accessibility | Keep Persian language metadata and a logical reading order. Give repeatable controls dish-specific accessible names, keep quantity and status updates in live regions, and manage keyboard focus across dialogs, search results, and item removal. Use keyboard checks, browser accessibility trees, and axe for verification. |
| D22 | Regional menu and D1 catalog | Expand to nine categories with risotto, soups, main courses, and salads and sides. Give every new dish its own photo, Giulia portrait, story, taste guide, and relevant add-ons. Publish versioned catalog snapshots to D1 and use the latest revision to price new orders. Redirect larger artwork and city image requests to the exact public source commit to keep the Worker bundle small. This extends D06 and D08. |
| D23 | Header and password | Keep search and account controls beside the brand, with a personalized greeting for signed-in users. Keep the cart in the bottom shortcut bar and use the category explorer to browse. Accept passwords from 8 to 128 characters in the form and Worker. |
| D24 | Counter pickup | Record the payment method and the longest catalog preparation time on each new order. Start the estimated countdown at order registration for counter payments and at verified payment for online orders. Show a collection prompt when the countdown ends. The timer represents an estimate, and staff handle counter payment and collection. This extends D15 and replaces the new-order display in D17. |

## Decisions still open

| Area | Decision to make |
| --- | --- |
| Discount campaigns | Choose the first codes, percentages, eligibility and distribution. Decide whether unused campaign codes need scheduled expiry or assignment to specific accounts. |
| Live payments | Choose the merchant and test environment, then set the Zarinpal runtime credential and verify the full return flow before enabling live checkout. |
| Future improvements | Record new choices with their rationale when the next menu, account, checkout, or design change is agreed. |
