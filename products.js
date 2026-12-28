// Everything you'd normally change lives in this file.
// The page and the checkout function both read it, so prices can't get out of sync.

export const shop = {
  // Where customers write. Shown in the footer.
  email: 'shopmurray.tees@gmail.com',

  // Meta Pixel ID, for Facebook and Instagram ads. '' turns it off.
  pixel: '1876573626802857',

  // false: people can browse and join the email list, but can't pay.
  // true: the cart goes to Stripe. Also needs shippingCents below and STRIPE_SECRET_KEY in Netlify.
  open: true,

  // true while Stripe uses the test key: the site says orders aren't real yet. Set to false on launch day.
  testing: false,

  // Flat US shipping per order, in cents. 500 = $5.00. Leave null until you've checked Printify's rate.
  shippingCents: 499,

  // Shirt color, spelled the way Printify spells it.
  color: 'Ivory',

  // Big photo at the top of the homepage, like 'img/photo-cover.webp'. Empty = Murray and his slider go first.
  cover: 'img/photo-cover.webp',

  sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL'],
};

// To show a photo of someone wearing a tee, add a line like:  photo: 'img/photo-long-lunch.webp',
// side: 'back' means the big drawing is on the back, with a small lion head on the front chest.
export const products = [
  {
    id: 'long-lunch',
    photo: 'img/photo-long-lunch.webp',
    name: 'Long Lunch',
    priceCents: 3000,
    alt: 'Murray on a checked blanket with wine, cheese and a baguette as tall as he is',
    blurb: 'It started at noon. It is now Thursday. The baguette was supposed to be for everyone.',
  },
  {
    id: 'on-the-rocks',
    photo: 'img/photo-on-the-rocks.webp',
    name: 'On the Rocks',
    priceCents: 3000,
    alt: 'Murray asleep, draped over a huge rock by the water with a drink in his paw',
    blurb: 'There were perfectly good chairs. Murray picked the rock. He has not spilled a drop.',
  },
  {
    id: 'windows-down',
    photo: 'img/photo-windows-down.webp',
    name: 'Windows Down',
    priceCents: 3000,
    alt: 'Murray driving a convertible with his mane streaming out behind him',
    blurb: 'Murray spent an hour on his hair. Then Murray got in a convertible. No regrets, zero visibility for the car behind him.',
  },
  {
    id: 'very-busy',
    photo: 'img/photo-very-busy.webp',
    side: 'back',
    name: 'Very Busy',
    priceCents: 3499,
    alt: 'Murray asleep in a hammock between two palm trees, a page dangling from his paw',
    blurb: 'He is on page one. He has been on page one since Sunday. Please hold all calls.',
  },
  {
    id: 'late-checkout',
    photo: 'img/photo-late-checkout.webp',
    side: 'back',
    name: 'Late Checkout',
    priceCents: 3499,
    alt: 'Murray in a bubble bath raising a glass, with a rubber duck in his mane',
    blurb: 'Checkout was at eleven. Murray heard them knock. The duck heard them too.',
  },
  {
    id: 'high-tide',
    photo: 'img/photo-high-tide.webp',
    side: 'back',
    name: 'High Tide',
    priceCents: 3499,
    alt: 'Murray in a folding deck chair in shallow water with a seagull sitting on his mane',
    blurb: 'The water is coming up. The bird has moved in. Murray will deal with it after this drink.',
  },
  {
    id: 'just-one-coffee',
    photo: 'img/photo-just-one-coffee.webp',
    name: 'Just One Coffee',
    priceCents: 3000,
    alt: 'Murray at a cafe table holding a tiny cup beside a pyramid of six more',
    blurb: 'He said one. He meant one at a time.',
  },
  {
    id: 'two-scoops',
    photo: 'img/photo-two-scoops.webp',
    name: 'Two Scoops',
    priceCents: 3000,
    alt: 'Murray holding an ice cream cone stacked seven scoops high',
    blurb: 'Murray can count. Murray chose not to.',
  },
  {
    id: 'gone-fishing',
    photo: 'img/photo-gone-fishing.webp',
    side: 'back',
    name: 'Gone Fishing',
    priceCents: 3499,
    alt: 'Murray asleep in a rowboat with a fishing line tied to his toe while a fish looks on',
    blurb: 'The line is tied to his toe. The fish knows. They have an understanding.',
  },
];
