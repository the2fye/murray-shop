// Everything you'd normally change lives in this file.
// The page and the checkout function both read it, so prices can't get out of sync.

export const shop = {
  // false: people can browse and join the email list, but can't pay.
  // true: the cart goes to Stripe. Also needs shippingCents below and STRIPE_SECRET_KEY in Netlify.
  open: false,

  // Flat US shipping per order, in cents. 500 = $5.00. Leave null until you've checked Printify's rate.
  shippingCents: null,

  sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL'],
};

export const products = [
  {
    id: 'just-a-trim',
    name: 'Just a Trim',
    priceCents: 3000,
    alt: 'Murray in a barber chair, wide-eyed, with one side of his mane cut off',
    blurb: 'Murray asked for half an inch. He was very clear about it. The barber was not listening.',
  },
  {
    id: 'tumble-dry-low',
    name: 'Tumble Dry Low',
    priceCents: 3000,
    alt: 'Murray next to a dryer with a huge round mane and a sock stuck in it',
    blurb: 'He did not read the label. The sock is not his. He has decided not to look into it.',
  },
  {
    id: 'windows-down',
    name: 'Windows Down',
    priceCents: 3000,
    alt: 'Murray driving a convertible with his mane streaming out behind him',
    blurb: 'Murray spent an hour on his hair. Then Murray got in a convertible. No regrets, zero visibility for the car behind him.',
  },
  {
    id: 'king-of-nothing',
    name: 'King of Nothing',
    priceCents: 3000,
    alt: 'Murray asleep face down beside a tiny tree with his crown on the ground',
    blurb: 'Technically he runs the whole savanna. Realistically he has been like this since Tuesday.',
  },
  {
    id: 'humidity',
    name: '100% Humidity',
    priceCents: 3000,
    alt: 'Murray at 8, 9 and 10 AM and then noon, his mane bigger every time',
    blurb: 'A scientific study of one lion and one summer morning. By noon there was no more lion.',
  },
];
