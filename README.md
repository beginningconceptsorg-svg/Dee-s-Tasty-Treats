# Dee’s Tasty Treats
A static Jamaican bakery menu and WhatsApp order-request form by Beginning Concepts. Serve this directory with any static web server. For GitHub Pages, publish the repository root. No build, API keys, database, tracking or payment provider required.

## Owner updates
Edit **catalogue.json**. Each product has a stable ID, priceJMD, portion, description, category, availability, photograph paths and alternative text. Keep the same ID when editing a product so existing bags continue to work. Set available to false for a sold-out product. Set pricingStatus to approved after Dee approves every portion and price. The same catalogue supplies menu prices, bag totals and WhatsApp wording.

Replace the large and small files in **assets/** or update the image and smallImage fields. The separate hero uses hero.webp and hero-small.webp. The original flyer is in reference/dees-flyer.webp. The badge was cropped from the flyer. Food photography is illustrative.

The business name, WhatsApp number (international digits only), service areas, orderDays, deliveryDay and timeZone live in catalogue.json. Keep the orderDays list in normal ordering sequence. The app checks the current weekday in Jamaica and keeps the menu available outside the order window.

## Checkout
The allergy declaration is required. Customers can disclose an allergy for Dee to review or choose to keep it private. Local delivery requires an address. Knutsford Express requests require the preferred collection depot and leave availability, timing and fees for Dee to confirm.

The optional bank transfer demonstration is configured under transferDemo in catalogue.json. Set enabled to false to hide it. The fictional account and sample reference demonstrate the flow only. Real payments require a separate owner-approved change to the details, wording and verification procedure.

A customer can select, replace or remove a sample JPG, PNG, WebP or PDF of up to 10 MB. The browser keeps the file in memory. Opening Dee’s WhatsApp chat prepares only the text. The customer attaches the file in that chat, or uses the optional system share sheet on compatible devices and selects the recipient. No receipts, allergy information, names or addresses are uploaded to the website or written to browser storage. Only bag IDs and quantities persist after refresh.
