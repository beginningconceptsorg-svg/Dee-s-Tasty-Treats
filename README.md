# Dee’s Tasty Treats
A static Jamaican bakery menu and WhatsApp order-request form by Beginning Concepts. Serve this directory with any static web server. For GitHub Pages, publish the repository root. No build, API keys, database, tracking or payment provider required.

## Owner updates
Edit **catalogue.json**. Each product has a stable ID, priceJMD, portion, description, category, availability, photograph paths and alternative text. Keep the same ID when editing a product so existing bags continue to work. Set available to false for a sold-out product. Set pricingStatus to approved after Dee approves every portion and price. The same catalogue supplies menu prices, bag totals and WhatsApp wording.

Replace the large and small files in **assets/** or update the image and smallImage fields. The separate hero uses hero.webp and hero-small.webp. The original flyer is in reference/dees-flyer.webp. The badge was cropped from the flyer. Food photography is illustrative.

The business name, WhatsApp number (international digits only), service areas, orderDays, deliveryDay and timeZone live in catalogue.json. Keep the orderDays list in normal ordering sequence. The app checks the current weekday in Jamaica and keeps the menu available outside the order window.

## Checkout and future payments
Only product IDs and quantities are saved in local storage. Contact information and landmarks remain in memory until a refresh or a new order. The customer explicitly opens WhatsApp to send a prepared request, and delivery fees and payment arrangements require Dee’s confirmation. Payment collection is disabled by design. A future payment integration belongs in the checkout in app.js, after owner approval and receipt of her own verified merchant configuration. No bank account or merchant credentials are bundled here.
