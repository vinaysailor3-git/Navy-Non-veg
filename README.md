# Navy Non-Veg

A mobile-first restaurant landing page and digital ordering menu. Built with dependency-free HTML, CSS and JavaScript. The supplied `asset/logo.png` is used without modification.

## Run locally

Install Node.js, then run `npm start` in this directory and open http://127.0.0.1:5173. Run `npm test` for menu/cart checks. There is no installation or build step. JavaScript modules require HTTP, so do not open `index.html` as a file.

For deployment, serve `index.html`, `styles.css`, `app.js`, `cart.js`, `bill.js`, `menu.js`, `translations.js`, `config.js` and `asset/` on any static HTTPS host. The bundled server is for local development only. No backend, payment processing or automatic order confirmation is included.

## Edit the restaurant

The menu's top-right English / ગુજરાતી switch translates categories, dishes, options and menu notes. Search accepts either language. `translations.js` contains the Gujarati display labels; add a translation there when adding a dish. Language preference is saved locally when browser storage is available. Switching languages preserves selected variants and cart quantities. Cart items, options, totals, checkout controls and sharing messages follow the selected language. Generated bill images and outgoing WhatsApp order details remain in English.

- `menu.js`: all 91 dishes, exact source prices, category notes, portions, flavor choices and preparation charges. Maintain unique IDs. `price: null` means confirmation is required and must never become a zero-priced item. `sizes` maps verified named portions to prices; `butter`, `ghee` and `surcharge` are per-dish charges. `preorder` and `verify` preserve source notes.
- Crab and scampi size-price lists are shown in category notes. Their relationship to individual dishes was not supplied, so size-dependent items are quote requests, excluded from the known-price subtotal. Add verified `sizes` mappings only when the restaurant confirms them. Pomfret and seasonal fish also need verified pricing. Green Paplet has an additional ₹50 surcharge.
- `config.js`: configure the confirmed address, Google review URL, email, Instagram, YouTube and optional creator credit. Empty social fields remain hidden. Review cards are explicitly marked sample content; replace them with approved customer reviews.
- Add the official payment QR image to `asset/` and set `paymentQr` in `config.js` to its relative path (for example `asset/payment-qr.png`). No fake QR or UPI ID is supplied. Payment status is not collected in checkout.
- Keep the logo at **`asset/logo.png`**. Replace its contents only with an updated client-approved logo; preserve the path. CSS uses `object-fit: contain` to preserve its aspect ratio.
- Replace illustrative Unsplash image URLs in `index.html` and `styles.css` with client photography. Change image descriptions and remove the illustrative labels only after approved photos are used. Google Fonts and remote photos require internet; system fonts and solid backgrounds are fallbacks.
- The tagline in `index.html` is editable sample marketing copy. Contact links in that file use the supplied local phone, WhatsApp number and Maps URL. If these change, update both the HTML links and `config.js` (the order destination is read from config).

## Ordering

Select a category or search across the menu. Choose portion, flavor and preparation before increasing quantity. Each unique combination stays a separate cart line. Review the order with the fixed bottom bar. Optional name and phone are encoded into an itemized WhatsApp draft to `919081219157`. The customer must press Send in WhatsApp, and the restaurant must confirm availability, charges and the order. Cart/customer details live in memory and clear on page reload; no personal information is stored locally.

## Client information still needed

Verified Tandoor entries; asterisk-marked Chicken Soup and Boneless Gravy prices; dish-to-size-price mappings for crab/scampi; Pomfret and seasonal fish prices/availability; official payment QR; full address; real reviews and Google review URL; social/email links; approved photos and creator credit.

## Verification

`npm test` covers category completeness, unique IDs, portions, preparation math across all options, unknown-price handling, preorder/payment wording, and URL-safe order encoding. JavaScript syntax checks pass. The server reported that it started, but HTTP verification encountered a socket restriction and the automated browser preview timed out. Visual checks at 360, 390, 430 and desktop widths remain to be completed in a local browser. Check remote image loading, filter scrolling, keyboard navigation, dialog dismissal, quantity changes, cart removal and the WhatsApp draft without sending a test order to the restaurant.

## Bill image and customer sharing

In the cart, Bill image generates a PNG from the current order and customer details using browser canvas. The bill is an order summary, not a tax invoice or payment receipt. Pending prices remain marked for confirmation. Changing items or customer details invalidates the preview, preventing an outdated bill from being shared.

Share image uses the native file share menu where supported (normally HTTPS or localhost). Choose WhatsApp and the recipient there. Browsers cannot preselect a WhatsApp recipient when sharing a file. Download image plus Customer WhatsApp is the fallback: enter an Indian mobile number, regenerate, download, open the chat and manually attach the PNG. No messages or images are sent automatically. PNG creation stays on the device. Browser image generation and native share behavior still require manual verification on the target device.

## Menu item photos

Each item has an image slot just above its quantity controls. Place PNGs at the paths listed in `asset/menu-image-paths.json`. Unique dish names use the exact English menu name, for example `asset/Butter Chicken.png`. Duplicate names use category folders, for example `asset/Prawns/Fry.png` and `asset/Egg/Fry.png`. Create those folders when adding the photos. Characters forbidden in Windows filenames are replaced with a hyphen: `Drumstick (Garlic-Patra) (3 pcs).png`. Preserve spaces, punctuation and filename case as listed. Gujarati display labels use the same image paths. Missing images show a placeholder; after adding images, reload the page.
