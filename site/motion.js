// Home motion. The page reads fully without this file; with Reduce Motion on,
// the scenes become a plain stack and only the page progress bar runs.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var off = false;                                   // "Pause motion" in the footer
  try { off = sessionStorage.getItem('motion') === 'off'; } catch (e) {}
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }

  // 1. Headlines: split into words so each one rises into place.
  all('.split').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><i style="--i:' + i + '">' + w + '</i></span>';
    }).join(' ');
  });

  // The bar. The small name appears once the big one has left the screen.
  // The bar steps aside while you scroll down and comes back as soon as you scroll up.
  var bar = document.querySelector('.nav'), name = document.querySelector('.hero .h');
  if (bar && name && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { bar.classList.toggle('top', es[0].isIntersecting); }, { threshold: 0.05 }).observe(name);
  } else if (bar) bar.classList.remove('top');
  var anchor = window.scrollY;
  function navState() {
    if (!bar) return;
    var y = window.scrollY, away = bar.classList.contains('away');
    bar.classList.toggle('solid', y > 12);
    if (y < window.innerHeight * 0.6) { if (away) bar.classList.remove('away'); anchor = y; return; }
    if (away) { if (y > anchor) anchor = y; else if (anchor - y > 28) { bar.classList.remove('away'); anchor = y; } }
    else if (y < anchor) anchor = y;
    else if (y - anchor > 28) { bar.classList.add('away'); anchor = y; }
  }

  // 2. The claim: words darken as you scroll through it.
  var claims = all('[data-words]').map(function (sec) {
    var p = sec.querySelector('p');
    p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) { return '<span class="wd">' + w + '</span>'; }).join(' ');
    return { sec: sec, words: Array.prototype.slice.call(sec.querySelectorAll('.wd')) };
  });

  // 3. Things that arrive when they come into view.
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  all('.split,.rv,.zoom').forEach(function (el) { seen.observe(el); });

  // 4. Video loops outside the arc play only while on screen.
  function play(v, yes) {
    if (yes && !still && !off) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
  }
  var vids = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target._on = e.isIntersecting; play(e.target, e.isIntersecting); });
  }, { threshold: 0.25 });
  all('video').forEach(function (v) { if (!v.closest('.arc')) vids.observe(v); });

  // 5. The arc: pinned scenes.
  var arc = document.querySelector('.arc'), pinEl = document.querySelector('.arcpin');

  // Video stills, and the pictures inside the arc, are fetched as their scene comes near rather than on arrival.
  function stills(scope) {
    Array.prototype.forEach.call(scope.querySelectorAll('video[data-poster]'), function (v) { v.poster = v.getAttribute('data-poster'); v.removeAttribute('data-poster'); });
  }
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      stills(e.target);
      if (e.target === arc) all('.arc img').forEach(function (i) { i.loading = 'eager'; });
      near.unobserve(e.target);
    });
  }, { rootMargin: '200% 0px' });
  if (arc) near.observe(arc);
  all('video[data-poster]').forEach(function (v) { if (!v.closest('.arc')) near.observe(v.parentNode); });
  var slides = all('.arc .slide'), idx = all('.index li'), N = slides.length, cur = -1;
  var ticks = all('[data-ticker] span'), tick = -1, tickTimer = null;

  // 5a. The photograph that becomes the pack. One element makes the whole trip: it fills the screen
  // as the first scene, then shrinks until it sits exactly on the pouch's printed label in the second.
  var fly = null;
  (function () {
    var a = document.querySelector('.slide.photo'), b = document.querySelector('.slide.pack');
    if (still || !a || !b || !pinEl) return;
    var img = a.querySelector('img'), tgt = b.querySelector('img');
    var label = (b.getAttribute('data-label') || '').split(',').map(Number);   // the label, in pouch-picture pixels
    var photo = (b.getAttribute('data-photo') || '').split(',').map(Number);   // where the whole photograph would sit, and its scale
    if (!img || !tgt || label.length !== 4 || photo.length !== 3) return;
    fly = { a: a, img: img, tgt: tgt, label: label, photo: photo, q: -1,
            nw: +img.getAttribute('width'), nh: +img.getAttribute('height'), tw: +tgt.getAttribute('width') };
    a.classList.add('fly');
  })();
  function flight(q, t) {
    var a = fly.a, vw = fly.vw, vh = fly.vh;
    // Where the photograph sits while it fills the screen: the same framing the other scenes use.
    var x0 = (vw - fly.W0) * (0.42 + 0.16 * t), y0 = (vh - fly.H0) * (0.06 + 0.88 * t);
    if (q <= 0) {
      if (fly.q !== 0) { a.style.clipPath = ''; a.style.opacity = ''; a.style.visibility = ''; a.classList.remove('flying'); a.style.setProperty('--m', '0'); }
      fly.img.style.transform = 'translate3d(' + x0.toFixed(1) + 'px,' + y0.toFixed(1) + 'px,0)';
      fly.q = 0; return;
    }
    if (q >= 1) {
      if (fly.q !== 1) { a.style.visibility = 'hidden'; a.classList.remove('flying'); a.style.setProperty('--m', '1'); fly.q = 1; }
      return;
    }
    var m = ease(q);
    var pr = pinEl.getBoundingClientRect(), tr = fly.tgt.getBoundingClientRect();
    var k = tr.width / fly.tw, ox = tr.left - pr.left, oy = tr.top - pr.top;
    var L = fly.label, ph = fly.photo;
    var bx = ox + L[0] * k, by = oy + L[1] * k, bw = L[2] * k, bh = L[3] * k;
    var X = lerp(x0, ox + ph[0] * k, m), Y = lerp(y0, oy + ph[1] * k, m), S = lerp(1, ph[2] * k * fly.nw / fly.W0, m);
    fly.img.style.transform = 'translate3d(' + X.toFixed(2) + 'px,' + Y.toFixed(2) + 'px,0) scale(' + S.toFixed(5) + ')';
    a.style.clipPath = 'inset(' + lerp(0, by, m).toFixed(1) + 'px ' + lerp(0, vw - bx - bw, m).toFixed(1) + 'px ' +
      lerp(0, vh - by - bh, m).toFixed(1) + 'px ' + lerp(0, bx, m).toFixed(1) + 'px)';
    a.style.visibility = ''; a.classList.add('flying');
    a.style.opacity = m > 0.9 ? ((1 - m) / 0.1).toFixed(3) : '';
    a.style.setProperty('--m', q.toFixed(4));
    fly.q = q;
  }

  function size() {
    if (!still && arc) arc.style.height = (N * 100 + 60) + 'vh';
    if (fly) {
      var vw = pinEl.clientWidth, vh = pinEl.clientHeight, s0 = Math.max(vw / fly.nw, vh / fly.nh);
      fly.vw = vw; fly.vh = vh; fly.W0 = fly.nw * s0; fly.H0 = fly.nh * s0; fly.q = -1;
      fly.img.style.width = fly.W0.toFixed(1) + 'px'; fly.img.style.height = fly.H0.toFixed(1) + 'px';
    }
    all('[data-pan]').forEach(function (el) {
      if (still) return;
      var img = el.querySelector('img'), vh = window.innerHeight;
      var over = Math.max(0, img.offsetHeight - vh);
      el.dataset.over = over;
      el.style.height = (vh + Math.max(vh * 0.6, Math.min(over, vh * 1.5))) + 'px';
    });
  }
  function setCurrent(i) {
    if (i === cur) return; cur = i;
    idx.forEach(function (li, k) { li.classList.toggle('on', k === i); });
    slides.forEach(function (s, k) { s.classList.toggle('cur', k === i); var v = s.querySelector('video'); if (v) play(v, k === i); });
    var onTicker = slides[i] && slides[i].querySelector('[data-ticker]');
    if (onTicker && !tickTimer && !off) {
      tickTimer = setInterval(function () {
        tick = (tick + 1) % ticks.length;
        ticks.forEach(function (t, k) { t.classList.toggle('on', k === tick); });
      }, 620);
    } else if ((!onTicker || off) && tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  }

  // 5b. The film reel: hard cuts, one frame at a time, only while on screen.
  all('[data-reel]').forEach(function (reel) {
    if (still) return;
    var figs = Array.prototype.slice.call(reel.querySelectorAll('figure')), N = figs.length, n = 0, step = 1, timer = null, paused = false, onScreen = false;
    var num = reel.querySelector('[data-reel-n]'), btn = reel.querySelector('[data-reel-btn]'), stock = reel.querySelector('[data-reel-stock]');
    var wide = window.matchMedia('(min-aspect-ratio: 2/1)');
    function img(f) { return f.querySelector('img'); }
    function ready(f) { var i = img(f); return i && i.complete && i.naturalWidth > 0; }
    function pad(k) { return (k < 9 ? '0' : '') + (k + 1); }
    // The frames on screen get "on"; the next ones sit underneath as "nx", already drawn, so a cut never shows black.
    // On very wide screens two frames play side by side ("pair"), so the whole width is filled without cropping.
    function show(k) {
      n = ((k % N) + N) % N;
      figs.forEach(function (f) { f.classList.remove('on', 'nx', 'r'); });
      var names = [];
      for (var s = 0; s < step; s++) {
        var cur = figs[(n + s) % N], nxt = figs[(n + step + s) % N];
        cur.classList.add('on'); nxt.classList.add('nx');
        if (s === 1) { cur.classList.add('r'); nxt.classList.add('r'); }
        var st = cur.getAttribute('data-stock'); if (st && names.indexOf(st) < 0) names.push(st);
      }
      if (num) num.textContent = step === 2 ? pad(n) + '–' + pad((n + 1) % N) : pad(n);
      if (stock) stock.textContent = names.join(' · ');
    }
    function next() {
      var k = (n + step) % N;
      for (var s = 0; s < step; s++) {
        var f = figs[(k + s) % N];
        if (!ready(f)) { var i = img(f); if (i) i.loading = 'eager'; return; }
      }
      show(k);
    }
    function layout() { step = wide.matches ? 2 : 1; reel.classList.toggle('pair', step === 2); show(n - (n % step)); }
    if (wide.addEventListener) wide.addEventListener('change', layout); else if (wide.addListener) wide.addListener(layout);
    layout();
    function run() {
      var go = onScreen && !paused && !off;
      if (go && !timer) timer = setInterval(next, 1000);
      if (!go && timer) { clearInterval(timer); timer = null; }
    }
    // Start fetching the frames a little before the reel arrives.
    new IntersectionObserver(function (es, ob) {
      if (!es[0].isIntersecting) return;
      figs.forEach(function (f) { var i = img(f); if (i) i.loading = 'eager'; });
      ob.disconnect();
    }, { rootMargin: '150% 0px' }).observe(reel);
    new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; run(); }, { threshold: 0.35 }).observe(reel);
    if (btn) btn.addEventListener('click', function () {
      paused = !paused; btn.textContent = paused ? 'Play' : 'Pause'; btn.setAttribute('aria-pressed', String(paused)); run();
    });
    document.addEventListener('motionchange', run);
  });

  // 5d. The simulated day: a clock and four counters that follow the film. The numbers were read from the
  // simulation frame by frame while the film was recorded, so what they show is what the picture shows.
  (function () {
    var box = document.querySelector('[data-ledger]'), src = document.getElementById('day-run');
    if (!box || !src) return;
    var v = box.parentNode.querySelector('video'), rows = [], out = {}, last = -1;
    try { rows = JSON.parse(src.textContent); } catch (e) {}
    if (!v || !rows.length) return;
    all('[data-ledger] [data-k]').forEach(function (n) { out[n.getAttribute('data-k')] = n; });
    var KEYS = ['clock', 'filled', 'capped', 'sealed', 'shelved'], RUN = 12.5;   // seconds of film that cover the 24 hours
    function show(i) {
      if (i === last) return; last = i;
      var r = rows[i];
      KEYS.forEach(function (k, n) { if (out[k]) out[k].textContent = n ? r[n].toLocaleString('en-US') : r[0]; });
    }
    // With Reduce Motion on the film never plays: show the end of the day and its numbers.
    if (still) { v.setAttribute('data-poster', v.getAttribute('data-poster-end')); show(rows.length - 1); return; }
    function follow() {
      show(Math.max(0, Math.min(rows.length - 1, Math.floor(v.currentTime / RUN * rows.length))));
      if (!v.paused && !v.ended) requestAnimationFrame(follow);
    }
    show(0);
    v.addEventListener('play', follow);
    v.addEventListener('seeked', follow);
  })();

  // 5c. One switch in the footer stops everything that moves on its own: the video loops, the reel, the running words.
  var mbtn = document.querySelector('[data-motion]');
  function setOff(v, quiet) {
    off = v; root.classList.toggle('motion-off', off);
    if (mbtn) { mbtn.textContent = off ? 'Play motion' : 'Pause motion'; mbtn.setAttribute('aria-pressed', String(off)); }
    if (!quiet) { try { sessionStorage.setItem('motion', off ? 'off' : 'on'); } catch (e) {} }
    if (off) all('video').forEach(function (v) { v.pause(); });
    else all('video').forEach(function (v) { if (v._on) play(v, true); });
    var c = cur; cur = -2; setCurrent(c);
    try { document.dispatchEvent(new Event('motionchange')); } catch (e) {}
  }
  if (mbtn) {
    if (still) mbtn.hidden = true;
    else { mbtn.addEventListener('click', function () { setOff(!off); }); if (off) setOff(true, true); }
  }

  // 6. Everything tied to scroll position.
  var pins = all('[data-scrub="pin"]'), views = all('[data-scrub="view"]'), pans = all('[data-pan]');
  function frame() {
    var vh = window.innerHeight, doc = document.documentElement;
    root.style.setProperty('--page', clamp(window.scrollY / (doc.scrollHeight - vh)).toFixed(4));
    navState();
    if (still) return;
    pins.forEach(function (el) {
      var r = el.getBoundingClientRect(), start = vh * 0.45;
      el.style.setProperty('--p', clamp((start - r.top) / (start + (r.height - vh) * 0.72)).toFixed(4));
    });
    views.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      el.style.setProperty('--p', clamp((vh - r.top) / (vh + r.height)).toFixed(4));
    });
    claims.forEach(function (c) {
      var r = c.sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = clamp((vh * 0.85 - r.top) / (r.height * 0.9)), n = c.words.length;
      c.words.forEach(function (w, i) { w.style.opacity = (0.14 + 0.86 * clamp(p * (n + 4) - i)).toFixed(3); });
    });
    if (arc) {
      var r = arc.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        var P = clamp(-r.top / (r.height - vh)) * N, i = Math.min(N - 1, Math.floor(P)), f = P - i;
        var q = fly ? (i === 0 ? clamp((f - 0.45) / 0.47) : 1) : 0;
        slides.forEach(function (s, k) {
          var rev = k <= i ? 1 : (k === i + 1 ? clamp((f - 0.55) / 0.45) : 0);
          if (fly && k === 1) rev = (i >= 1 || q > 0) ? 1 : 0;      // the pouch waits, whole, underneath the photograph
          s.style.setProperty('--r', rev.toFixed(4));
          s.style.setProperty('--t', clamp((P - (k - 0.45)) / 1.45).toFixed(4));
        });
        if (fly) flight(q, clamp((P + 0.45) / 1.45));
        // A scene's words arrive once the scene holds most of the screen.
        setCurrent(r.top > vh * 0.45 ? -1 : (f > 0.8 && i < N - 1 ? i + 1 : i));
        // The running index turns dark over the pale scenes, and as soon as the photograph has lifted off.
        var lite = !!(slides[cur] && /\b(light|pack)\b/.test(slides[cur].className)) || (!!fly && i === 0 && q > 0.3);
        if (pinEl.classList.contains('lite') !== lite) pinEl.classList.toggle('lite', lite);
      } else if (cur !== -1 && (r.bottom <= 0 || r.top >= vh)) {
        slides.forEach(function (s) { var v = s.querySelector('video'); if (v) v.pause(); });
        if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
        cur = -1;
      }
    }
    pans.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = clamp(-r.top / Math.max(1, r.height - vh)), over = +el.dataset.over || 0;
      var img = el.querySelector('img');
      el.style.setProperty('--p', p.toFixed(4));
      img.style.transform = 'translateY(' + (-over * p).toFixed(1) + 'px)';
    });
  }
  var queued = false;
  function ask() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; frame(); }); }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', function () { size(); ask(); });
  window.addEventListener('load', function () { size(); ask(); });
  all('[data-pan] img').forEach(function (img) { img.addEventListener('load', function () { size(); ask(); }); });
  size(); frame();
})();
