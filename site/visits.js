// One Vercel pageview per document. URL fragments in the case study are tabs.
(() => {
  if (!['alexbuckner.com', 'www.alexbuckner.com'].includes(location.hostname)) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  if (window.va || document.querySelector('script[src="/_vercel/insights/script.js"]')) return;

  window.va = function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', event => {
    // Keep the public path only. Never include links' queries or arbitrary hashes.
    event.url = location.origin + location.pathname;
    return event;
  });
  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  document.head.append(script);

  if (location.pathname !== '/brooklyn-delhi') return;
  const labels = {
    product: 'Aioli overview', market: 'Market', price: 'Price test',
    costs: 'Cost plan', 'sell-through': 'Deli pilot', economics: 'Margins',
    inventory: 'Inventory', production: 'Production', materials: 'Recipe',
    buying: 'Purchasing', chips: 'Graza chips', graza: 'Graza tasting'
  };
  let previous;
  function recordSection() {
    // The app renders its active navigation before this deferred listener runs.
    // Map jumps inside a tab back to the same view, including back/forward.
    const active = document.querySelector('#nav a[aria-current="page"]');
    if (!active) return;
    let key = active.hash.slice(1);
    if (['chip-retail', 'trial-costs', 'chip-test'].includes(key)) key = 'chips';
    if (!Object.hasOwn(labels, key) || previous === key) return;
    previous = key;
    window.va('event', { name: 'Brooklyn Delhi section', data: { section: labels[key] } });
  }
  recordSection();
  window.addEventListener('hashchange', recordSection);
})();
