// Queue the URL filter before Vercel starts its automatic page view.
// Source labels identify a shared document, never an individual recipient.
(function () {
  'use strict';
  if (!['alexbuckner.com', 'www.alexbuckner.com'].includes(location.hostname)) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  if (window.va || document.querySelector('script[src="/_vercel/insights/script.js"]')) return;

  const page = location.pathname.slice(1) || 'home';
  // A QA tag labels a short review in one tab, never a user identity.
  // Keep it separate from a persistent opt-in on the owner's own device.
  const query = new URLSearchParams(location.search);
  const reviews = query.getAll('review');
  let review = reviews.length === 1 && ['claude', 'codex'].includes(reviews[0]) ? reviews[0] : null;
  // Follow same-tab links during a review without tagging the owner's next visit.
  const key = 'portfolio-review';
  try {
    if (review) {
      sessionStorage.setItem(key, JSON.stringify({ review, until: Date.now() + 30 * 60 * 1000 }));
    } else {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (saved?.until > Date.now() && ['claude','codex'].includes(saved.review)) review = saved.review;
      else if (saved) sessionStorage.removeItem(key);
    }
  } catch { /* the explicit tag still works if storage is blocked */ }
  let owner = false;
  try { owner = localStorage.getItem('portfolio-owner') === 'yes'; } catch { /* storage unavailable */ }
  const role = review || (owner ? 'owner' : null);
  const tags = query.getAll('utm_source');
  const sources = ['sc-resume', 'sc-study', 'sc-email', 'sc-letter', 'sc-check'];
  const source = tags.length === 1 && sources.includes(tags[0]) ? tags[0] : null;
  const attribution = { page, source: source || 'untagged' };

  // Vercel includes external referrers independently of its URL filter.
  if (/[?#]/.test(document.referrer) && new URL(document.referrer).origin !== location.origin) return;
  const url = new URL(location.pathname, location.origin);
  if (source && !role) url.searchParams.set('utm_source', source);

  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  if (role) {
    // Keep internal opens out of page views, referral counts and contact events.
    script.dataset.disableAutoTrack = '1';
    window.va('beforeSend', event =>
      event.type === 'event' && event.payload?.name === 'Internal visit'
        ? { ...event, url: url.href } : null);
    window.va('event', { name: 'Internal visit', data: { role, page } });
    document.head.appendChild(script);
    return;
  }
  window.va('beforeSend', event => ({ ...event, url: url.href }));
  if (source) window.va('event', { name: 'Portfolio referral', data: attribution });
  document.head.appendChild(script);

  // Count at most one deliberate model action per page load. No automatic
  // playback, navigation clicks, control names or entered values are reported.
  const controls = {
    'brooklyn-delhi': '[data-set], [data-short], [data-scope], [data-trial], [data-volume], [data-bid], [data-oz], [data-reach], [data-direct], [data-lid], #still, #take',
    'gummy-line': '[data-view], [data-period], [data-at], #start, #packStart, #left, #right',
    'production-floor': '[data-view], [data-n], [data-at], #start, .launch, #left, #right',
    'portfolio-studio': '[data-key], #lineup button, #rail button, #chips button, #hero'
  }[page];
  if (!controls) return;

  function interact(event) {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const selector = event.type === 'click' ? controls : 'main input, main select';
    if (!event.target.closest(selector)) return;
    document.removeEventListener('click', interact, true);
    document.removeEventListener('change', interact, true);
    window.va('event', { name: 'Portfolio interaction', data: attribution });
  }
  document.addEventListener('click', interact, true);
  document.addEventListener('change', interact, true);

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
