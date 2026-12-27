// Finds your tees in Printify and places orders there.
// Tees are matched by name, so "Long Lunch" here must be called "Long Lunch" in Printify.
import { shop, products } from '../../products.js';

const API = 'https://api.printify.com/v1';

async function call(path, body) {
  const res = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${process.env.PRINTIFY_TOKEN}`,
      'User-Agent': 'murray-shop',
      'Content-Type': 'application/json',
    },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Printify ${res.status} on ${path}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

export async function getShopId() {
  if (process.env.PRINTIFY_SHOP_ID) return process.env.PRINTIFY_SHOP_ID;
  const shops = await call('/shops.json');
  if (shops.length !== 1) throw new Error(`Found ${shops.length} Printify stores. Set PRINTIFY_SHOP_ID to pick one: ${shops.map((s) => `${s.id} (${s.title})`).join(', ')}`);
  return shops[0].id;
}

export async function getCatalog(shopId) {
  const all = [];
  for (let page = 1; page <= 10; page++) {
    const { data } = await call(`/shops/${shopId}/products.json?limit=50&page=${page}`);
    all.push(...data);
    if (data.length < 50) break;
  }
  return all;
}

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

// A variant title looks like "Ivory / L". The order of the parts can change.
export function findVariant(catalog, id, size) {
  const name = products.find((p) => p.id === id)?.name;
  const matches = catalog.filter((p) => name && same(p.title, name));
  if (matches.length !== 1) throw new Error(`${matches.length} Printify products are called "${name}", need exactly 1`);
  const variant = matches[0].variants.find((v) => {
    const parts = v.title.split('/');
    return v.is_enabled && v.is_available !== false && parts.some((x) => same(x, size)) && parts.some((x) => same(x, shop.color));
  });
  if (!variant) throw new Error(`"${name}" has no ${shop.color} ${size} turned on in Printify`);
  return { product_id: matches[0].id, variant_id: variant.id };
}

export const placeOrder = (shopId, order) => call(`/shops/${shopId}/orders.json`, order);
