# Belinda Blossoms

**Browse-only preview:** https://muendoe.github.io/Belinda-blossoms/ (static pages on GitHub Pages; cart, accounts and payments need the full app below).

A florist storefront for South Africa that works on phones and desktops. Beyond a normal shop, it has:

- **Let them choose**: the sender shares a private link, the recipient picks the flowers they want without seeing any prices, and the picks come back to the sender with prices to pay.
- **Delivery options**: same day, next day, choose a date, timed window, midnight surprise and studio collection, with metro and regional rules.
- **In season**: a guide to South African (southern-hemisphere) seasonal flowers, with matching products.
- **Gifts for every feeling**: 27 occasions and moods (Sorry my love, Will you marry me?, Funeral and sympathy, Thank a teacher, Thank the nurses, For a loyal friend, A fresh start, Matric results and more), each with curated packages and card-message ideas.
- **Sender profiles that get more personal**: member tiers with real perks, a taste profile learned from orders, "Picked for you" with reasons, date reminders, and an address book that learns what each recipient likes.

## Getting started

Requires Node 20 or later.

```bash
npm install
cp .env.example .env      # then set SESSION_SECRET to a long random string
npm run setup             # creates the SQLite database and seeds the catalogue
npm run dev
```

Open http://localhost:3000.

**Demo sender:** `demo@belindablossoms.test` / `blossoms-demo` (local seed data only). The account has four past orders (Bloom tier), saved recipients and reminders, one choice link already answered by "Thandi" (ready to pay), and one waiting on "Sipho".

Reset the demo data at any time:

```bash
npm run db:reset
```

## Stack

- Next.js 16 (App Router, server components and server actions), React 19, TypeScript
- Prisma 6 with SQLite for development. Switch the provider to `postgresql` for production; the models use nothing SQLite-specific.
- Tailwind CSS 4
- Login sessions in a signed httpOnly cookie (jose) with bcrypt password hashes
- Fonts: San Francisco on Apple devices with Inter everywhere else, and Kalam for handwritten card messages only

## How it's organised

```
prisma/schema.prisma        data model
prisma/seed.ts              catalogue, occasions and packages, demo sender
prisma/product-photos.ts    product photo for each product (Unsplash, see IMAGE_CREDITS.md)
preview/                    browse-only static copy of the shop for GitHub Pages
src/lib/
  delivery.ts               delivery options, cut-offs, fees, South African time (shared by client and server)
  seasons.ts                southern-hemisphere seasons and seasonal flower guide
  giftLinks.ts              choice-link rules: budgets, petals, states
  personalise.ts            tiers, taste profile, recommendations, reminders
  cart.ts                   cookie cart and price resolution
  auth.ts                   sessions and password hashing
  art.ts                    illustration recipes and colour helpers
  images.ts                 asks Unsplash for the photo size each slot needs (srcset)
  notify.ts                 in-app notifications and an email stub
  payfast.ts                PayFast checkout form signing and ITN verification
  payments.ts               marking an order paid (gift link, reminder, confirmation)
src/app/actions/            server actions (cart, checkout, choice links, account, auth)
src/app/api/payments/payfast/notify/route.ts  PayFast ITN webhook
src/app/checkout/return/route.ts              PayFast return URL (empties the cart)
src/components/FlowerArt.tsx  procedural SVG bouquet illustrations
src/components/GiftChooser.tsx  the recipient's price-free chooser
src/components/RouteTransition.tsx  page-change motion (push, pop, zoom, dissolve)
src/components/HomeSections.tsx     home page sections, shared with the preview
src/components/ProductView.tsx      product page layout, shared with the preview
src/components/MoodHero.tsx         the home page's feeling picker and hero photo
src/components/StickyBuyBar.tsx     "Add to cart" bar that rises once the page's own button scrolls away
```

## Design and motion

The interface is meant to recede so the flowers carry the colour: a pale grey canvas (`mist`), white surfaces, near-black type (`ink`) and one accent (`protea`) for actions. Bars that float over content (the header, the phone tab bar and the buy bar) use a translucent `glass` material. The tokens and shared classes (`btn`, `chip`, `field`, `surface`, `glass`, `press`) live in `src/app/globals.css`.

Page changes use React's `<ViewTransition>` with the browser's View Transitions API, styled after iOS. A link picks its motion with `transitionTypes`:

| Type | Used for | What moves |
| --- | --- | --- |
| `zoom` / `zoom-out` | opening a product, and going back to the list | the product photo flies between card and page while the page behind recedes |
| `push` / `pop` | going deeper into a section (occasions, delivery), and back | the new page slides in from the right; on phones it travels the full width |
| none | tabs, the header, the browser's back button | a short dissolve |

The header and tab bar hold still during every transition. A photo can carry the flying-photo name only once per page, so grids that repeat a product pass `noMorph`. With "reduce motion" switched on, every transition becomes a short dissolve. Browsers without view transitions simply change pages without animating.

## Let them choose: how it works

1. **Sender** (`/let-them-choose`) picks a recipient, occasion, budget band, what they may choose from (flowers, plants, hampers, extras), a message, whether to ask for the delivery address, and an expiry. A 128-bit random token becomes the link `/g/<token>`.
2. **Recipient** (`/g/<token>`) sees a page with no shop menus: the sender's message, then a catalogue filtered to the budget. **No price or budget amount is ever sent to their browser.** The budget shows as ten "petals", and each item costs `ceil(price / budget × 10)` petals, so if the petals fit, the real total fits too. The server checks the real total again when they submit. They pick one main gift and up to two extras, add their address and a preferred date if asked, choose colours they love, and leave a note.
3. **Sender** is notified in the app and by email (stubbed), reviews the picks with prices at `/account/gift-links/<id>`, and pays. The picks, address and date carry into checkout, and the link becomes "ordered". The recipient's link then shows "Your flowers are on their way".
4. The recipient's colours and flowers are saved to the sender's address book and feed future suggestions for that person.

Known limitation: product names are visible to the recipient, so a determined person could look one up in the shop. If that matters, give products a separate "gift name" for links.

## Personalisation

- **Tiers** by order count: Seedling, Bud (1), Bloom (3, 5% off), Full Bloom (6, 7% off and free delivery), Evergreen (10, 10% off and free delivery). Discounts and free delivery are applied in checkout on the server.
- **Taste profile**: colours, flowers and style weighted by how recent each order was, plus anything the sender sets on their account page.
- **Picked for you**: ranks products by taste, gives a reason ("Because you love ranunculus"), favours what's in season, and leaves out what was sent recently.
- **Reminders**: saved dates (or "remind me next year" at checkout) appear on the home page and account page within 30 to 45 days, linked to the right occasion.
- **Address book**: saved recipients pre-fill checkout, and their liked colours and flowers, plus notes (for example "Allergic to lilies"), show when you choose them.

## Payments (PayFast)

Checkout uses PayFast's hosted payment page, so card numbers never reach this app. The buyer chooses card, Instant EFT, SnapScan, Zapper, Apple Pay and so on at PayFast.

1. **Place order** (`placeOrder` in `src/app/actions/checkout.ts`) checks the cart, prices, member discount and delivery fee on the server, creates the order with status `pending`, and returns a signed form. The browser posts it to PayFast. The cart is kept.
2. **PayFast ITN** (`POST /api/payments/payfast/notify`) is the only thing that marks an order `paid`. It checks the MD5 signature (with your passphrase), the merchant id, that the request came from PayFast's published IP ranges, that `amount_gross` matches the order total, and then asks PayFast's `/eng/query/validate` to confirm. Only then does it set `paid`, `paidAt` and `paymentReference` (PayFast's `pf_payment_id`), mark a linked choice link `ordered`, create the "remind me next year" reminder, and send the notification and confirmation email. Repeat notifications are acknowledged and change nothing.
3. **Return**: PayFast sends the buyer to `/checkout/return?ref=…`, which empties the cart and redirects to `/orders/<reference>`. If the ITN hasn't arrived yet, that page shows "Confirming your payment" and refreshes until it has.
4. **Cancel**: PayFast sends the buyer to `/checkout?cancelled=<reference>`, which says they haven't been charged and fills the form back in from the unpaid order. Unpaid orders stay `pending` and are left out of the account pages, tier counts and taste profile.

### Sandbox setup

`.env.example` ships with PayFast's shared public sandbox merchant (`10000100`), so checkout works straight away. That merchant has no passphrase (it rejects the one printed in PayFast's docs), so `PAYFAST_PASSPHRASE` stays empty with it. Without a passphrase anyone can compute a valid signature, so the webhook then relies on the IP check and PayFast's validate call; use your own account with a passphrase for anything beyond a quick test, and always in live. To see your test payments and ITN log in a dashboard, create your own sandbox account at https://sandbox.payfast.co.za, set a "Salt Passphrase" under Settings, and put its merchant id, key and passphrase in `.env`.

| Variable | Meaning |
| --- | --- |
| `PAYFAST_SANDBOX` | `"true"` (default) uses sandbox.payfast.co.za. `"false"` takes real money. |
| `PAYFAST_MERCHANT_ID`, `PAYFAST_MERCHANT_KEY` | From your PayFast dashboard |
| `PAYFAST_PASSPHRASE` | Must match the account's Salt Passphrase exactly |
| `PAYFAST_NOTIFY_URL` | Public URL of the ITN route. Defaults to `APP_URL/api/payments/payfast/notify`. |
| `PAYFAST_CHECK_IP` | `"true"` (default) rejects ITNs from outside PayFast's IP ranges |

PayFast can't post to `localhost`, so to receive ITNs while developing, expose the dev server with a tunnel and point `PAYFAST_NOTIFY_URL` at it (only the notification needs the tunnel; `APP_URL` can stay `http://localhost:3000`):

```bash
cloudflared tunnel --url http://localhost:3000
```

Then set `PAYFAST_NOTIFY_URL="https://<the-random-name>.trycloudflare.com/api/payments/payfast/notify"` in `.env` and restart `npm run dev`. On the sandbox payment page, pay with the test wallet. The server console logs each ITN check, and the order page turns to "Thank you" once it's marked paid. Without a tunnel, orders stay `pending` (the order page keeps "Confirming your payment").

Going live: set `PAYFAST_SANDBOX="false"`, your live merchant id, key and passphrase, and make sure the app runs behind a proxy that sets `X-Forwarded-For` (Vercel, Cloudflare, nginx) so the IP check sees PayFast's address. PayFast's minimum payment is R5.

## Static preview on GitHub Pages

`preview/` is a separate, browse-only Next.js app that reuses the shop's components, libraries and seeded catalogue and exports them as static HTML: home, shop (filters run in the browser), every product, every occasion, the seasonal guide, delivery, and a "Let them choose" explainer. Cart, accounts, choice links, admin and payments need a server, so the preview shows a short notice in their place.

`.github/workflows/pages.yml` publishes it to https://muendoe.github.io/Belinda-blossoms/ on every push to `main`, every Monday (so "in season" stays current) and on demand from the Actions tab. It seeds a throwaway SQLite database, so the preview always matches `prisma/seed.ts`, not your local data. In the repository's Settings, under Pages, the source must be "GitHub Actions".

To check it locally before pushing:

```bash
npm run preview:build
npm run preview:serve     # http://localhost:4173/Belinda-blossoms/
```

If the repository is renamed, set `PREVIEW_BASE_PATH` (for example `/new-name`) in the workflow.

## What's simulated, and what to plug in

| Area | Now | For production |
| --- | --- | --- |
| Payments | PayFast hosted checkout in **sandbox** mode (see [Payments](#payments-payfast)); no card details touch our pages | Your own PayFast merchant account with `PAYFAST_SANDBOX="false"` and live credentials |
| Email | `sendEmail` in `src/lib/notify.ts` logs to the server console | Postmark, Resend or Amazon SES |
| Images | Free-licence Unsplash stock photos (credits in [IMAGE_CREDITS.md](IMAGE_CREDITS.md)), with the generated illustrations as a fallback | Your own product photography: set the photo URL per product in the admin area, or in `prisma/product-photos.ts` and reseed. Every product thumbnail on the site uses it. |
| Order status | Set to `paid` | An admin or florist screen to move orders through preparing, out for delivery and delivered |
| Reminders | Shown in the app | A daily job that emails reminders 7 days ahead |
| Database | SQLite | Postgres |

There's no admin area yet. Manage the catalogue through the seed or `npx prisma studio`.
