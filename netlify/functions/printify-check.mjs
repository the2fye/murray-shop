// Open /.netlify/functions/printify-check to see which tees are linked to Printify.
// Off unless PRINTIFY_CHECK is set to "on" in Netlify, so strangers can't use up your Printify requests.
import { shop, products } from '../../products.js';
import { getShopId, getCatalog, findVariant } from '../lib/printify.mjs';

export default async () => {
  if (process.env.PRINTIFY_CHECK !== 'on') return new Response('Not found\n', { status: 404 });
  if (!process.env.PRINTIFY_TOKEN) return new Response('PRINTIFY_TOKEN is not set in Netlify yet.\n');
  try {
    const catalog = await getCatalog(await getShopId());
    const lines = products.map((p) => {
      const problems = [];
      for (const size of shop.sizes) {
        try { findVariant(catalog, p.id, size); } catch (err) { problems.push(err.message); }
      }
      return `${problems.length ? 'FIX' : 'OK '}  ${p.name}${problems.length ? ': ' + [...new Set(problems)].join('; ') : ''}`;
    });
    return new Response(lines.join('\n') + '\n');
  } catch (err) {
    console.error(err.message);
    return new Response('Could not reach Printify. The reason is in the Netlify function log.\n', { status: 502 });
  }
};
