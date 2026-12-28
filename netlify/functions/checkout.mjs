// Turns a cart into a Stripe Checkout page.
// Prices come from products.js, never from the browser, so nobody can edit their own total.
import { shop, products } from '../../products.js';

// One person can open checkout 20 times a minute. More than that is a bot.
export const config = {
  path: '/api/checkout',
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};

const reply = (status, body) => Response.json(body, { status });

export default async (req) => {
  if (req.method !== 'POST') return reply(405, { error: 'POST only' });

  const key = process.env.STRIPE_SECRET_KEY;
  if (!shop.open || !key || !Number.isInteger(shop.shippingCents)) return reply(503, { error: 'Shop is not open' });

  let items;
  try {
    ({ items } = await req.json());
  } catch {
    return reply(400, { error: 'Bad cart' });
  }
  if (!Array.isArray(items) || !items.length || items.length > 20) return reply(400, { error: 'Bad cart' });

  const site = new URL(req.url).origin;
  const form = new URLSearchParams({
    mode: 'payment',
    success_url: `${site}/?paid=1`,
    cancel_url: `${site}/#tees`,
    'shipping_address_collection[allowed_countries][0]': 'US',
    'shipping_options[0][shipping_rate_data][type]': 'fixed_amount',
    'shipping_options[0][shipping_rate_data][display_name]': 'Standard shipping',
    'shipping_options[0][shipping_rate_data][fixed_amount][amount]': shop.shippingCents,
    'shipping_options[0][shipping_rate_data][fixed_amount][currency]': 'usd',
  });

  for (const [i, item] of items.entries()) {
    const p = products.find((x) => x.id === item?.id);
    const ok = p && shop.sizes.includes(item.size) && Number.isInteger(item.qty) && item.qty >= 1 && item.qty <= 10;
    if (!ok) return reply(400, { error: 'Bad cart' });
    const line = `line_items[${i}]`;
    form.set(`${line}[quantity]`, item.qty);
    form.set(`${line}[price_data][currency]`, 'usd');
    form.set(`${line}[price_data][unit_amount]`, p.priceCents);
    form.set(`${line}[price_data][product_data][name]`, `${p.name} tee, size ${item.size}`);
  }

  // Read back by stripe-webhook.mjs to place the Printify order.
  form.set('metadata[cart]', items.map((i) => `${i.id}:${i.size}:${i.qty}`).join(','));

  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });
  const session = await res.json();
  if (!res.ok) {
    console.error('Stripe:', session.error?.message);
    return reply(502, { error: 'Checkout failed' });
  }
  return reply(200, { url: session.url });
};
