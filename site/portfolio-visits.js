// Queue the URL filter before Vercel starts its automatic page view.
// Source labels identify a shared document, never an individual recipient.
(function () {
  'use strict';
  const page = document.currentScript.dataset.page;
  const tags = new URLSearchParams(location.search).getAll('utm_source');
  const sources = ['sc-resume', 'sc-study', 'sc-email', 'sc-letter', 'sc-check'];
  const source = tags.length === 1 && sources.includes(tags[0]) ? tags[0] : null;
  const labels = { page, source: source || 'untagged' };

  // Vercel includes external referrers independently of its URL filter.
  if (/[?#]/.test(document.referrer) && new URL(document.referrer).origin !== location.origin) return;
  const url = new URL(location.pathname, location.origin);
  if (source) url.searchParams.set('utm_source', source);

  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', event => ({ ...event, url: url.href }));
  if (source) window.va('event', { name: 'Portfolio referral', data: labels });

  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  document.head.appendChild(script);

  // Count at most one deliberate model action per page load. No automatic
  // playback, navigation clicks, control names or entered values are reported.
  const controls = {
    'brooklyn-delhi': '[data-set], [data-short], [data-scope], [data-trial], [data-volume], [data-bid], [data-oz], [data-reach], [data-direct], [data-lid], #still, #take',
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
    window.va('event', { name: 'Portfolio interaction', data: labels });
  }
  document.addEventListener('click', interact, true);
  document.addEventListener('change', interact, true);
})();
