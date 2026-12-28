# Murray shop

Plain HTML, CSS and JavaScript. There is no build step.

- `products.js`: tees, prices, sizes, shipping, and whether the shop is open
- `index.html`, `style.css`, `shop.js`: the site
- `netlify/functions/checkout.mjs`: opens Stripe Checkout
- `img/`: tee pictures, drawings, and Murray's face

## Put it online

1. In Netlify: Add new project, Import from GitHub, pick this repo, Deploy. Leave the build command empty.
2. In Netlify, turn on form detection under Forms, then redeploy. Email signups show up there.
3. Domain management, Add a domain, then follow the DNS steps.

## Link Printify

1. In Printify, make each tee with the PNG files. The product name must match `products.js` exactly, like `Long Lunch`. Tees marked `side: 'back'` get the big drawing on the back and `Small lion head - front chest.png` on the left chest. Turn on the same shirt color and sizes listed there. Save each one, but don't press Publish.
2. Printify: My Profile, Connections, make a personal access token with `shops.read`, `products.read` and `orders.write`.
3. Netlify: Environment variables, add it as `PRINTIFY_TOKEN`. Never put it in this repo. Redeploy.
4. Add `PRINTIFY_CHECK` = `on` in Netlify, redeploy, and open `/.netlify/functions/printify-check`. Every tee should say OK. Then delete that variable.

## Open the shop

1. Stripe **test** secret key goes in Netlify as `STRIPE_SECRET_KEY`.
2. Stripe webhook: send `checkout.session.completed` and `checkout.session.async_payment_succeeded` to `https://YOUR-SITE/.netlify/functions/stripe-webhook`. Its signing secret goes in Netlify as `STRIPE_WEBHOOK_SECRET`.
3. In `products.js`, set `shippingCents` and change `open` to `true`. Push.
4. Buy a tee with Stripe's test card. Test payments never place a Printify order.
5. Swap in the live key and a live webhook secret, then set `testing` to `false` in `products.js` and push.
6. Put your shipping and return policy in the footer of `index.html`.

If a paid order can't be placed, Stripe shows the webhook as failed and retries it. The reason is in the Netlify function log.

## Add photos

Save them in `img/`, then add `photo: 'img/photo-long-lunch.webp',` to that tee in `products.js`. For the homepage, set `cover`.
