# Forno a Legna

A Persian-language menu and ordering app for **Forno a Legna**, a single Italian restaurant. Explore 69 items across ten categories, including five regional breads alongside antipasti, soups, pasta, risotto, pizza, mains, salads and sides, desserts, and drinks. Customize an order and discover the story behind each item with Giulia Moretti, the illustrated chef and host.

[Open the live demo](https://miz-italiai-pasta.stillmockingbird3.chatgpt.site/) · [Explore the drinks menu](https://miz-italiai-pasta.stillmockingbird3.chatgpt.site/#category-drinks)

<p align="center">
  <img src="public/images/brand/forno-a-legna.webp" alt="Forno a Legna logo" width="190">
</p>

## Features

- **Keyboard and screen reader support** with skip links, Persian accessible names, dialog focus management, and announcements for cart and checkout changes.
- **Responsive, right-to-left menu** with search, taste filters, sorting, and navigation shortcuts. Each item's details appear above the card on phones and on the right on wider screens.
- **Order customization** with animated add-on previews and live price updates. The drinks menu has 16 Italian options, including ristretto, shakerato, cedrata, and a non-alcoholic spritz.
- **A story for every item** with a dedicated illustration of Giulia, a short write-up, and a link for further reading.
- **A shared cart across categories** that persists in the browser after a refresh.
- **Order tracking** from the shortcut bar, with the latest receipt, lookup by order ID, and order history for signed-in customers.
- **Pickup at the counter** with an illustrated preparation scene, a countdown, and collection instructions on the receipt.
- **Guest checkout or sign-in** with optional discount codes for signed-in accounts. New passwords can be 8–128 characters.

## Local setup

The project was verified with **Node.js 24** and **npm**. Install dependencies from the lockfile and start the frontend.

~~~bash
git clone https://github.com/mahsa9731/Italian-Restaurant-WebApp.git
cd Italian-Restaurant-WebApp
npm ci
npm run dev
~~~

Order submission requires the Worker and a D1 database. [Open the local menu](http://localhost:3000)

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js frontend for local development |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Export the frontend to `out/` and bundle the Worker at `dist/server/index.js` |
| `npm run db:generate` | Generate a migration after changing the database schema |

## Project structure

The frontend uses the **Next.js App Router**, **React**, and **TypeScript**. **Tailwind CSS** and **shadcn/ui** provide the UI, and **Motion** animates menu cards and add-ons.

| Path | Responsibility |
| --- | --- |
| [app/](app/) and [components/](components/) | Persian layout, menu cards, customization dialog, and cart |
| [lib/menu.ts](lib/menu.ts) and [lib/menu-expansion.ts](lib/menu-expansion.ts) | Categories, dishes, prices, allowed add-ons, and regional recipes |
| [lib/story-notes.ts](lib/story-notes.ts), [public/images/giulia/](public/images/giulia/), and [public/images/catalog/](public/images/catalog/) | Menu stories, dish photos, and Giulia illustrations |
| [lib/cart-storage.ts](lib/cart-storage.ts) | Browser storage and cart synchronization across tabs |
| [worker/](worker/) and [drizzle/](drizzle/) | Order API, Zarinpal integration, and D1 schema |

## Checkout and payments

1. The browser keeps cart selections in `localStorage` until checkout.
2. On submission, the Worker validates add-ons, calculates the total from the catalog, and stores the order in D1 with an `order_id`. Retrying with the same request ID reuses the order.
3. When registration succeeds, the app removes the submitted quantities from the cart and opens the receipt. Online orders start their preparation estimate at payment verification. Orders with payment at the counter start their estimate at registration.
4. Signed-in customers can open orders and receipts from their account. New receipts retain the purchase-time item names, options, unit prices, and totals so catalog edits do not change them.

Guest checkout uses a browser session cookie. Customers register or sign in with a username and password in Forno a Legna to use discount codes. The account shows a 10% code for each of the first three paid purchases. Each successful payment advances the code. While a customer is eligible, finish the active payment before starting another. Campaign codes configured in D1 can also be entered at checkout. Every code expires globally when applied. The discount stays available for the original account, cart, and checkout request, including after a page reload or request retry. Removing a discount keeps its code expired. The welcome code format `MIZ-` followed by 12 hexadecimal characters is reserved.

| API route | Purpose |
| --- | --- |
| `GET /api/menu` | Read the published D1 catalog revision, categories, dishes, prices, and add-ons |
| `GET /api/checkout` | Check database readiness and whether the payment gateway is enabled |
| `POST /api/account` | Initialize a guest session or read the current customer account |
| `POST /api/account/register` | Create a local account and start a session |
| `POST /api/account/login` | Start a session with existing credentials |
| `POST /api/account/logout` | Revoke the current account session and return to guest checkout |
| `GET /api/account/orders` | List the signed-in customer’s orders with cursor pagination |
| `GET /api/account/welcome` | Get the current welcome offer for the signed-in customer |
| `POST /api/discounts/quote` | Consume a code and bind the discounted total to a signed-in customer’s cart and request ID |
| `POST /api/orders` | Submit a guest or account pickup order and return its receipt and payment method |
| `GET /api/orders/:id` | Read an order as its owner or from the original guest browser |
| `POST /api/orders/:id/retry` | Resume payment for an existing order as its owner |
| `GET /api/payment/return` | Verify payment on the server and redirect back to the menu |

The hosted app serves the static frontend and the API from a single **Cloudflare Worker**. To run the server, bind a D1 database as `DB` and apply the migrations in [drizzle/](drizzle/). The Worker stores salted Argon2id password hashes and hashed session tokens. Browser sessions use Secure, HttpOnly cookies. Customers who used the previous sign-in flow create a new local account. Legacy account and order records remain in D1 under their original owner IDs.

When the catalog changes, increment its revision in [worker/catalog.ts](worker/catalog.ts). The Worker records that revision in D1 on the first catalog read and uses published prices and add-on eligibility for new orders. For the hosted build, push the source and build with `CATALOG_MEDIA_COMMIT="$(git rev-parse HEAD)" npm run build`. The Worker redirects larger artwork and city image requests to the matching files in that exact public source commit. A regular local build embeds the images directly.

The demo collects payment at the counter. Set `ZARINPAL_MERCHANT_ID` as a Worker runtime secret to enable online payments for new orders. The receipt uses the longest catalog preparation time in the order and stores that estimate when the order is placed. The countdown gives an estimated pickup time. Staff handle in-person collection and payment outside the app. [Example environment variable](.env.example)

## Deploy the frontend on Vercel

Import this repository into a Vercel project. [vercel.json](vercel.json) selects the Next.js preset and runs `npm run build:vercel`. Keep the project root and output settings at their defaults.

The Vercel build includes a same-origin `/api` route that forwards requests to the existing Cloudflare Worker. Both sites use the same D1 account and order data. Customers sign in on the Vercel domain to see their account history. Saved browser carts and guest sessions are specific to the domain where they were created. Set `FORNO_API_ORIGIN` in Vercel only when switching to another Worker. Use its HTTPS origin without a path.

The shared checkout currently collects payment at pickup. Before enabling Zarinpal on the Vercel storefront, configure and verify a gateway return URL on its public origin.

## Git workflow

Sync your working branch with GitHub before editing. Review the diff, run the relevant checks, then commit with a clear message and push the branch. The local `main` branch tracks `origin/main`. [Project decisions](DECISIONS.md)
