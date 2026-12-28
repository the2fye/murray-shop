// Open /pixel-check.html to see how far the Meta Pixel gets in this browser.
const blocked = [];
document.addEventListener('securitypolicyviolation', (e) => blocked.push(`${e.violatedDirective} ${e.blockedURI}`));
const seen = [];
new PerformanceObserver((l) => seen.push(...l.getEntries().map((e) => e.name))).observe({ type: 'resource', buffered: true });
const { reason, tracking } = await import('./pixel.js');

setTimeout(() => {
  const line = (ok, text) => `${ok ? 'OK ' : 'NO '} ${text}`;
  const hits = seen.filter((u) => /facebook\.com\/(tr|privacy_sandbox)/.test(u));
  document.getElementById('out').textContent = [
    line(tracking, tracking ? 'Browser allows tracking' : `Turned off: ${reason}`),
    line(!!window.fbq?.callMethod, "Facebook's script loaded"),
    line(seen.some((u) => u.includes('signals/config')), 'Pixel settings loaded'),
    line(hits.length, `Events sent to Facebook: ${hits.length}`),
    line(!blocked.length, blocked.length ? `Blocked by our own site: ${[...new Set(blocked)].join(', ')}` : 'Nothing blocked by our own site'),
  ].join('\n');
}, 6000);
