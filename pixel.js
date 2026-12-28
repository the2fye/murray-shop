import { shop } from './products.js';

// Only runs on the real site, and never for browsers that ask not to be tracked.
export const reason = !shop.pixel ? 'no pixel ID in products.js'
  : location.hostname !== 'murraytees.com' ? 'this is not murraytees.com'
  : navigator.globalPrivacyControl ? 'this browser has Global Privacy Control on'
  : navigator.doNotTrack === '1' ? 'this browser has Do Not Track on'
  : '';
export const tracking = !reason;

if (tracking) {
  const q = window.fbq = window._fbq = function () { q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments); };
  Object.assign(q, { push: q, loaded: true, version: '2.0', queue: [] });
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: 'https://connect.facebook.net/en_US/fbevents.js' }));
  window.fbq('set', 'autoConfig', false, shop.pixel); // no automatic button or page scraping, just the shop's own events
  window.fbq('init', shop.pixel);
  window.fbq('track', 'PageView');
}
