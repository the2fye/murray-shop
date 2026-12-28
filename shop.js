import { shop, products } from './products.js';

const $ = (id) => document.getElementById(id);
const money = (cents) => '$' + (cents / 100).toFixed(2).replace('.00', '');
const byId = (id) => products.find((p) => p.id === id);

/* ---------- Meta Pixel ---------- */

// Only runs on the real site, and never for browsers that ask not to be tracked.
const tracking = shop.pixel && location.hostname === 'murraytees.com' && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1';
if (tracking) {
  const q = window.fbq = window._fbq = function () { q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments); };
  Object.assign(q, { push: q, loaded: true, version: '2.0', queue: [] });
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: 'https://connect.facebook.net/en_US/fbevents.js' }));
  fbq('set', 'autoConfig', false, shop.pixel); // no automatic button or page scraping, just the events below
  fbq('init', shop.pixel);
  fbq('track', 'PageView');
}

// lines are cart lines: { id, qty }
function track(event, lines) {
  if (!tracking) return;
  fbq('track', event, {
    currency: 'USD',
    value: lines.reduce((sum, l) => sum + byId(l.id).priceCents * l.qty, 0) / 100,
    content_type: 'product',
    content_ids: lines.map((l) => l.id),
    num_items: lines.reduce((n, l) => n + l.qty, 0),
  });
}

/* ---------- tee cards and product pages ---------- */

const wide = (p) => p.photo
  ? `<img class="photo" src="${p.photo}" loading="lazy" alt="A man wearing the ${p.name} tee">`
  : `<img src="img/tee-${p.id}.webp" width="1148" height="1200" loading="lazy" alt="${p.alt}, printed on the ${p.side || 'front'} of an ivory tee">`;

const card = (p, small) => `
  <a class="card${small ? ' small' : ''}" href="#${p.id}">
    <div class="frame">${wide(p)}</div>
    <div class="line"><h3>${p.name}</h3><span class="price">${money(p.priceCents)}</span></div>
  </a>`;

$('grid').innerHTML = products.map((p) => card(p)).join('');

// With a cover photo, the photo opens the page and Murray moves below the tees.
if (shop.cover) {
  $('cover').innerHTML = `<img src="${shop.cover}" alt="Murray tees at night on a boat">
    <div class="cover-words">
      <h1>The lion is on vacation</h1>
      <p>Tees about Murray, who has big hair and nowhere to be.</p>
      <a class="button" href="#tees">See the tees</a>
    </div>`;
  $('cover').hidden = false;
  $('tees').after($('home'));
  $('home').querySelector('h1').outerHTML = '<h2>Murray has bad hair days</h2>';  // one main heading per page
}

function showProduct(p) {
  $('view-product').innerHTML = `
    <a class="back" href="#tees">All tees</a>
    <div class="product-top">
      <div class="gallery">
        ${p.photo ? `<div class="full">${wide(p)}</div>` : ''}
        <div><img src="img/tee-${p.id}.webp" width="1148" height="1200" alt="${p.alt}, printed on the ${p.side || 'front'} of an ivory tee"></div>
        ${p.side === 'back' ? `<div><img src="img/tee-front-small.webp" width="1148" height="1200" loading="lazy" alt="The front: a small lion head on the chest"></div>` : ''}
        <div class="print"><img src="img/art-${p.id}.webp" alt="Close-up of the ${p.name} drawing"></div>
      </div>
      <form class="buy" id="buy">
        <h1>${p.name}</h1>
        <p class="price">${money(p.priceCents)}</p>
        <p>${p.blurb}</p>
        <fieldset>
          <legend>Size</legend>
          <div class="sizes">${shop.sizes.map((s) => `<label><input type="radio" name="size" id="size-${s}" value="${s}" required><span>${s}</span></label>`).join('')}</div>
        </fieldset>
        <button class="button" type="submit">Add to cart</button>
        <ul>
          <li>Heavyweight ivory cotton, relaxed fit</li>
          <li>${p.side === 'back' ? 'Big drawing on the back, small lion head on the front' : 'Big drawing on the front'}</li>
          <li>One ink, hunter green</li>
          <li>Printed after you order it</li>
          <li>Wash cold, inside out. Tumble dry low. Murray didn't.</li>
        </ul>
      </form>
    </div>
    <section class="more">
      <h2>Other bad days</h2>
      <div class="grid">${products.filter((o) => o !== p).map((o) => card(o, true)).join('')}</div>
    </section>`;
  $('buy').addEventListener('submit', (e) => {
    e.preventDefault();
    addToCart(p.id, new FormData(e.target).get('size'));
  });
}

// #just-a-trim opens that tee. Any other hash is a spot on the home page.
function route() {
  const name = location.hash.slice(1);
  const p = byId(name);
  const wasProduct = !$('view-product').hidden;
  $('view-home').hidden = !!p;
  $('view-product').hidden = !p;
  if (p) {
    showProduct(p);
    track('ViewContent', [{ id: p.id, qty: 1 }]);
    scrollTo({ top: 0, behavior: 'instant' });
  } else if (wasProduct) {
    drawMurray();
    if (name) $(name)?.scrollIntoView({ behavior: 'instant' });
  }
  document.title = p ? `${p.name} tee | Murray` : 'Murray: tees about a lion with bad hair';
}
addEventListener('hashchange', route);

/* ---------- cart ---------- */

let cart = [];
try {
  cart = (JSON.parse(localStorage.getItem('murray-cart')) || []).filter((l) => byId(l.id) && shop.sizes.includes(l.size) && l.qty > 0);
} catch { /* storage blocked: the cart just lasts for this visit */ }

function addToCart(id, size) {
  const line = cart.find((l) => l.id === id && l.size === size);
  if (line) line.qty = Math.min(line.qty + 1, 10);
  else cart.push({ id, size, qty: 1 });
  drawCart();
  track('AddToCart', [{ id, qty: 1 }]);
  $('cart').showModal();
}

function drawCart() {
  try { localStorage.setItem('murray-cart', JSON.stringify(cart)); } catch { /* see above */ }
  $('cart-count').textContent = cart.reduce((n, l) => n + l.qty, 0);

  if (!cart.length) {
    $('cart-lines').innerHTML = '<p>Nothing in here yet. Murray understands.</p>';
    $('cart-foot').innerHTML = '';
    return;
  }
  $('cart-lines').innerHTML = cart.map((l, i) => {
    const p = byId(l.id);
    return `
      <div class="line-item">
        <img src="img/tee-${p.id}.webp" width="84" height="88" alt="">
        <div><strong>${p.name}</strong><br>Size ${l.size}
          <div class="qty">
            <button type="button" data-i="${i}" data-d="-1" aria-label="One fewer ${p.name}, size ${l.size}">&minus;</button>
            <span>${l.qty}</span>
            <button type="button" data-i="${i}" data-d="1" aria-label="One more ${p.name}, size ${l.size}">+</button>
          </div>
        </div>
        <strong>${money(p.priceCents * l.qty)}</strong>
      </div>`;
  }).join('');

  const total = cart.reduce((n, l) => n + byId(l.id).priceCents * l.qty, 0);
  $('cart-foot').innerHTML = `
    <div class="total"><span>Subtotal</span><span>${money(total)}</span></div>
    <p>${shop.open ? `Shipping is ${money(shop.shippingCents)} flat. US only for now. Made to order, so no returns or exchanges.${shop.testing ? " We're still testing checkout, so orders aren't real yet." : ''}` : "The shop isn't open yet. Leave your email and you'll hear when it is."}</p>
    <button class="button" type="button" id="checkout">${shop.open ? 'Check out' : 'Tell me when it opens'}</button>
    <p id="cart-status" role="status"></p>`;
  $('checkout').addEventListener('click', shop.open ? checkout : askForEmail);
}

$('cart-lines').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]');
  if (!b) return;
  const line = cart[b.dataset.i];
  line.qty = Math.min(line.qty + Number(b.dataset.d), 10);
  if (line.qty < 1) cart.splice(b.dataset.i, 1);
  drawCart();
});
$('cart-open').addEventListener('click', () => $('cart').showModal());
$('cart-close').addEventListener('click', () => $('cart').close());
$('cart').addEventListener('click', (e) => { if (e.target === $('cart')) $('cart').close(); });

function askForEmail() {
  $('cart').close();
  $('list').scrollIntoView();
  $('email').focus({ preventScroll: true });
}

async function checkout() {
  const button = $('checkout');
  button.disabled = true;
  $('cart-status').textContent = 'Opening checkout...';
  try {
    const res = await fetch('/.netlify/functions/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: cart }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    track('InitiateCheckout', cart);
    try { sessionStorage.setItem('murray-paying', '1'); } catch { /* storage blocked */ }
    location.href = data.url;
  } catch {
    $('cart-status').textContent = "Checkout didn't open. You haven't been charged. Try again in a minute.";
    button.disabled = false;
  }
}

/* ---------- email list (Netlify Forms) ---------- */

if (!shop.open) {
  $('list-title').textContent = 'Opening soon';
  $('list-text').textContent = "Leave your email and you'll hear the day the tees go on sale.";
} else {
  const mail = `<a href="mailto:${shop.email}">${shop.email}</a>`;
  $('policy').innerHTML = `Flat ${money(shop.shippingCents)} shipping, US only. No returns or exchanges, since every tee is made to order. If yours shows up damaged or misprinted, email a photo to ${mail} within 30 days of delivery and we'll replace it.${shop.testing ? " We're testing checkout before we open, so orders aren't real yet." : ''}`;
}

document.forms['email-list'].addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const status = $('list-status');
  status.textContent = 'Sending...';
  try {
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString(),
    });
    if (!res.ok) throw new Error();
    form.reset();
    status.textContent = "You're on the list.";
  } catch {
    status.textContent = "That didn't go through. Try again in a minute.";
  }
});

/* ---------- Murray's mane, drawn live ---------- */

const INK = '#1c3f30';
const canvas = $('mane');
const ctx = canvas.getContext('2d');
const slider = $('humidity');
const pics = Object.fromEntries(['face', 'face-wide'].map((n) => [n, Object.assign(new Image(), { src: `img/${n}.webp`, onload: () => drawMurray() })]));

// Fixed random numbers, so the same hairs stay put while the mane grows.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const makeRing = (count, from, to, skip) => Array.from({ length: count }, (_, i) => {
  const place = (i / count) * 46, spot = place % 1; // 46 loose clumps, longest hair in the middle of each
  return { a: ((i + rand() - .5) / count) * Math.PI * 2, from: from * (.9 + rand() * .2), to: to * (to === 1 ? 1.08 - .5 * Math.abs(spot - .5) : 1) * (.95 + rand() * .1), w: 5 + rand() * 4, bend: .8 + rand() * .4, off: rand() < skip };
}).filter((s) => !s.off);
const hairs = [...makeRing(300, .56, 1, .06), ...makeRing(180, .4, .82, .16), ...makeRing(170, .22, .64, .04)];

// One tapered brush stroke, bending as it goes out from the middle.
function strand(a, r0, r1, width, curl, color) {
  const left = [], right = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, r = r0 + (r1 - r0) * t, b = a + curl * t * t;
    const w = (width / 2) * Math.min(1, .5 + t * 2) * (1 - t ** 2.2) + .3;
    const x = r * Math.cos(b), y = r * Math.sin(b);
    left.push([x - Math.sin(b) * w, y + Math.cos(b) * w]);
    right.unshift([x + Math.sin(b) * w, y - Math.cos(b) * w]);
  }
  ctx.beginPath();
  for (const [x, y] of left.concat(right)) ctx.lineTo(x, y);
  ctx.fillStyle = color;
  ctx.fill();
}

let shown = 0; // the humidity currently drawn, 0 to 1
function drawMurray(h = shown) {
  shown = h;
  const box = canvas.clientWidth;
  if (!box) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = box * dpr;
  canvas.height = canvas.clientHeight * dpr;
  const k = canvas.width / 800;
  ctx.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2);

  const zoom = 1.32 - h * .42;            // he shrinks as the hair takes over
  ctx.scale(zoom, zoom);
  const R = 150 + h * 245;
  const curl = .15 + h * .55;
  ctx.beginPath();
  ctx.arc(0, 0, R * .34, 0, 7); // no bald spot behind his face
  ctx.fillStyle = INK;
  ctx.fill();
  for (const s of hairs) strand(s.a, R * s.from, R * s.to, s.w * (1 + h * .7), curl * s.bend, INK);
  const face = pics[h > .88 ? 'face-wide' : 'face'];
  if (face.naturalWidth) ctx.drawImage(face, -132, -150, 320, 280);
}

function setHumidity() {
  $('humidity-out').textContent = slider.value + '%';
  drawMurray(slider.value / 100);
}
slider.addEventListener('input', setHumidity);
const resize = new ResizeObserver(() => drawMurray());
resize.observe(canvas);

// On load the mane puffs up once to where the slider sits.
setHumidity();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const start = performance.now(), end = slider.value / 100;
  const puff = (now) => {
    const t = Math.min(1, Math.max(0, now - start) / 900);
    if (slider.value / 100 !== end) return; // they grabbed the slider
    drawMurray(end * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(puff);
  };
  requestAnimationFrame(puff);
}

drawCart();
route();

// Stripe sends people back to /?paid=1
if (new URLSearchParams(location.search).has('paid')) {
  // Count the sale once, and only for someone who just came from checkout.
  try {
    if (sessionStorage.getItem('murray-paying') && cart.length) track('Purchase', cart);
    sessionStorage.removeItem('murray-paying');
  } catch { /* storage blocked */ }
  cart = [];
  drawCart();
  $('cart-lines').innerHTML = '<p>Order received. Stripe will email your receipt. Murray says thanks, or would.</p>';
  $('cart').showModal();
  history.replaceState(null, '', '/');
}
