/* Contact: a short three-step note, plus anonymous counts of how far visitors get.
   Sending needs <meta name="contact-endpoint">, which only the live site has.
   Counting needs Vercel Web Analytics (window.va), which only the live site loads.
   Anywhere else both quietly do nothing, and the page never claims a note was sent. */
(function () {
  'use strict';
  var root = document.getElementById('contact');
  var form = document.getElementById('tell');
  if (!root || !form) return;

  var ADDRESS = 'alex.buckner@cgoperations.com';
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var meta = document.querySelector('meta[name="contact-endpoint"]');
  var endpoint = meta ? meta.getAttribute('content') : '';

  function track(name, data) {
    try {
      if (typeof window.va === 'function') window.va('event', data ? { name: name, data: data } : { name: name });
    } catch (e) { /* counting must never break the page */ }
  }

  // How far people read: one count per section per visit, when it crosses the middle of the screen.
  if ('IntersectionObserver' in window) {
    var reached = {};
    var reader = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var id = e.target.getAttribute('data-sec');
        if (!e.isIntersecting || reached[id]) return;
        reached[id] = true;
        track('Reached section', { section: id });
        reader.unobserve(e.target);
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    ['arc', 'brands', 'think', 'photographs', 'rec', 'contact'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (el.tagName === 'H2' && el.parentNode) el = el.parentNode;   // the whole section, not just its heading
      el.setAttribute('data-sec', id);
      reader.observe(el);
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('a[href^="mailto:"]'), function (a) {
    a.addEventListener('click', function () { track('Email clicked', { from: 'page' }); });
  });

  var open = root.querySelector('[data-open]');
  var steps = Array.prototype.slice.call(form.querySelectorAll('.step'));
  var countN = form.querySelector('[data-n]');
  var err = form.querySelector('[data-err]');
  var back = form.querySelector('[data-back]');
  var next = form.querySelector('[data-next]');
  var done = root.querySelector('[data-done]');
  var fail = root.querySelector('[data-fail]');
  var failText = '';
  var at = 0, openedAt = 0, sending = false, stepSeen = {};

  function field(n) { return form.elements[n]; }
  function say(msg) { err.textContent = msg; err.hidden = !msg; }

  function show(i) {
    at = i;
    steps.forEach(function (s, k) { s.hidden = k !== i; });
    countN.textContent = String(i + 1);
    back.hidden = i === 0;
    next.textContent = i === steps.length - 1 ? 'Send' : 'Next';
    say('');
    var first = steps[i].querySelector('input[type=radio]:checked') ||
                steps[i].querySelector('textarea, input:not(.hp-in)');
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }
    steps[i].scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
    if (i > 0 && !stepSeen[i]) { stepSeen[i] = true; track('Contact step', { step: i + 1 }); }
  }

  function valid(i) {
    if (i === 0 && field('what').value.trim().length < 2) { say('Tell me a little about it first.'); return false; }
    if (i === 1 && !form.querySelector('input[name="help"]:checked')) { say('Pick the closest one.'); return false; }
    if (i === 2) {
      if (!field('name').value.trim()) { say('Add your name.'); return false; }
      var em = field('email');
      if (!em.value.trim() || !em.checkValidity()) { say('Add an email I can reply to.'); return false; }
    }
    return true;
  }

  function go() {
    if (sending || !valid(at)) return;
    if (at < steps.length - 1) { show(at + 1); return; }
    send();
  }

  function note() {
    var help = form.querySelector('input[name="help"]:checked');
    return {
      what: field('what').value.trim(),
      help: help ? help.value : '',
      name: field('name').value.trim(),
      email: field('email').value.trim(),
      company: field('company').value.trim()
    };
  }

  function send() {
    var n = note();
    fail.hidden = true;
    if (!endpoint) { failed(n, true); return; }
    sending = true;
    next.disabled = true;
    next.textContent = 'Sending…';
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        what: n.what, help: n.help, name: n.name, email: n.email, company: n.company,
        website: field('website').value, ms: Date.now() - openedAt
      }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('status ' + r.status);
      sent(n);
    }).catch(function () {
      clearTimeout(timer);
      failed(n, false);
    });
  }

  function sent(n) {
    sending = false;
    form.hidden = true;
    done.querySelector('[data-who]').textContent = n.name ? ', ' + n.name.split(/\s+/)[0] : '';
    done.hidden = false;
    try { done.focus({ preventScroll: true }); } catch (e) { done.focus(); }
    track('Contact sent', { help: n.help || 'none' });
  }

  function failed(n, preview) {
    sending = false;
    next.disabled = false;
    next.textContent = 'Send';
    failText = n.what + '\n\n' +
      (n.help ? 'Where you could help: ' + n.help + '\n\n' : '') +
      n.name + (n.company ? '\n' + n.company : '') + '\n' + n.email;
    fail.querySelector('[data-mailto]').href = 'mailto:' + ADDRESS +
      '?subject=' + encodeURIComponent('Hello from ' + (n.name || 'your site')) +
      '&body=' + encodeURIComponent(failText);
    fail.querySelector('[data-fail-msg]').textContent = preview
      ? 'Preview only: on the live site this goes straight to me. For now, email it instead.'
      : "That didn\u2019t go through. Email it to me instead, with your note already written.";
    fail.querySelector('[data-copy]').textContent = 'Copy note';
    fail.hidden = false;
    track('Contact failed', { reason: preview ? 'preview' : 'network' });
  }

  open.addEventListener('click', function () {
    open.setAttribute('aria-expanded', 'true');
    open.hidden = true;
    form.hidden = false;
    if (!still) form.classList.add('rise');
    openedAt = Date.now();
    show(0);
    track('Contact opened');
  });
  back.addEventListener('click', function () { if (at > 0) show(at - 1); });
  form.addEventListener('input', function () { if (!err.hidden) say(''); });
  form.addEventListener('change', function () { if (!err.hidden) say(''); });
  form.addEventListener('submit', function (e) { e.preventDefault(); go(); });
  field('what').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go(); }
  });
  fail.querySelector('[data-mailto]').addEventListener('click', function () { track('Email clicked', { from: 'note' }); });
  fail.querySelector('[data-copy]').addEventListener('click', function (e) {
    var b = e.currentTarget;
    try {
      navigator.clipboard.writeText(failText).then(
        function () { b.textContent = 'Copied'; },
        function () { b.textContent = 'Copy failed'; });
    } catch (x) { b.textContent = 'Copy failed'; }
  });
})();
