// Stripe calls this after someone pays. It checks the call is really from Stripe,
// then places the same order in Printify.
// If anything fails it answers with an error, so Stripe shows it as failed and tries again later.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { getShopId, getCatalog, findVariant, placeOrder } from '../lib/printify.mjs';

const reply = (status, text) => new Response(text, { status });

function isFromStripe(body, header, secret) {
  const parts = (header || '').split(',').map((x) => x.split('='));
  const time = parts.find(([k]) => k === 't')?.[1];
  if (!time || Math.abs(Date.now() / 1000 - Number(time)) > 300) return false;
  const want = createHmac('sha256', secret).update(`${time}.${body}`).digest();
  return parts.some(([k, v]) => {
    const got = Buffer.from(k === 'v1' ? v || '' : '', 'hex');
    return got.length === want.length && timingSafeEqual(got, want);
  });
}

async function stripe(path, form) {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method: form ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
    body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Stripe: ${data.error?.message}`);
  return data;
}

export default async (req) => {
  const { STRIPE_WEBHOOK_SECRET, STRIPE_SECRET_KEY, PRINTIFY_TOKEN } = process.env;
  if (!STRIPE_WEBHOOK_SECRET || !STRIPE_SECRET_KEY || !PRINTIFY_TOKEN) return reply(503, 'Not set up yet');

  const body = await req.text();
  if (!isFromStripe(body, req.headers.get('stripe-signature'), STRIPE_WEBHOOK_SECRET)) return reply(400, 'Bad signature');

  const event = JSON.parse(body);
  if (!['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)) return reply(200, 'Ignored');

  try {
    // Ask Stripe for the latest copy, in case this order was already placed.
    const session = await stripe(`/checkout/sessions/${event.data.object.id}`);
    if (session.payment_status !== 'paid') return reply(200, 'Not paid yet');
    if (session.metadata?.printify_order) return reply(200, 'Already ordered');
    if (!session.metadata?.cart) return reply(200, 'Not a tee order');
    if (!session.livemode) return reply(200, 'Test payment, no Printify order placed');

    const shopId = await getShopId();
    const catalog = await getCatalog(shopId);
    const line_items = session.metadata.cart.split(',').map((x) => {
      const [id, size, qty] = x.split(':');
      return { ...findVariant(catalog, id, size), quantity: Number(qty) };
    });

    const ship = session.collected_information?.shipping_details || session.shipping_details;
    if (!ship?.address) throw new Error('No shipping address on this payment');
    const [first, ...rest] = ship.name.trim().split(/\s+/);
    const a = ship.address;
    const order = await placeOrder(shopId, {
      external_id: session.id,
      label: session.id.slice(-8),
      line_items,
      shipping_method: 1,
      send_shipping_notification: true,
      address_to: {
        first_name: first,
        last_name: rest.join(' ') || first,
        email: session.customer_details?.email || '',
        phone: session.customer_details?.phone || '',
        country: a.country,
        region: a.state || '',
        address1: a.line1,
        address2: a.line2 || '',
        city: a.city,
        zip: a.postal_code,
      },
    });
    await stripe(`/checkout/sessions/${session.id}`, new URLSearchParams({ 'metadata[printify_order]': order.id }))
      .catch((err) => console.error('Order placed, but not marked in Stripe:', order.id, err.message));
    return reply(200, 'Ordered');
  } catch (err) {
    console.error('Order NOT placed for', event.data.object.id, err.message);
    return reply(500, 'Order not placed');
  }
};
