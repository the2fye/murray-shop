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

## Open the shop

1. Make a Stripe account. Copy the **test** secret key first.
2. In Netlify, add it as an environment variable called `STRIPE_SECRET_KEY`. Never put it in this repo.
3. In `products.js`, set `shippingCents` and change `open` to `true`. Push.
4. Buy a tee with Stripe's test card. Then swap in the live key and redeploy.
5. Put your shipping and return policy in the footer of `index.html`.

Orders show up in Stripe with the tee, size and address. Place each one in Printify by hand to start.
