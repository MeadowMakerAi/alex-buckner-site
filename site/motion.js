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

  // 5e. Operations: the record itself, drawn from its real shape with every name left out.
  // One mark per job, company, licence, person or goal. Lines join jobs that wait on each other.
  // The specks around it are the licensed New York market. The counts and links come from the record; no text does.
  (function () {
    var cv = document.querySelector('[data-record]'), src = document.getElementById('record');
    if (!cv || !src || !cv.getContext) return;
    var D; try { D = JSON.parse(src.textContent); } catch (e) { return; }
    var slide = cv.closest ? cv.closest('.slide') : null, ctx = cv.getContext('2d');
    var TAU = Math.PI * 2, nodes = [];
    var INK = '#0B0B0C', RED = '#D43620', ORANGE = '#E8590C', GREY = '#B9B9C0';
    function N(o) { o.kids = []; nodes.push(o); if (o.parent) o.parent.kids.push(o); return o; }
    function leaf(n) { return n.type === 'task' || n.type === 'ms'; }

    // ---- the record as one tree
    var hub = N({ type: 'hub' }), i;
    var work = N({ type: 'sector', parent: hub }), P = {};
    var pend = D.P.split(',').map(function (s) { var a = s.split(':'); return { n: +a[0], par: +a[1], done: +a[2] }; });
    for (var guard = 0; pend.length && guard < 12; guard++) {
      pend = pend.filter(function (p) {
        var par = p.par ? P[p.par] : work; if (!par) return true;
        P[p.n] = N({ type: 'project', parent: par, done: p.done }); return false;
      });
    }
    var loose = N({ type: 'sector', parent: hub, done: D.L });
    var T = D.T.split(',').map(function (s) {
      var m = /^([a-z])(L?)(c?)(\d+)$/.exec(s);
      return N({ type: 'task', s: m[1], late: !!m[2], c: !!m[3], parent: P[+m[4]] || loose });
    });
    var goals = N({ type: 'sector', parent: hub });
    D.M.split(',').forEach(function (s) { N({ type: 'ms', s: s.charAt(0), late: s.length > 1, parent: goals }); });
    var ents = N({ type: 'sector', parent: hub }), E = [];
    D.E.forEach(function (e) { E.push(N({ type: e[0] ? 'license' : 'company', solid: !!e[2], parent: e[1] < 0 ? ents : E[e[1]] })); });
    var people = N({ type: 'sector', parent: hub });
    for (i = 0; i < D.H[0]; i++) N({ type: 'person', parent: people });
    for (i = 0; i < D.H[1]; i++) N({ type: 'agent', parent: people });
    var brands = N({ type: 'sector', parent: hub });
    for (i = 0; i < D.B; i++) N({ type: 'brand', parent: brands });
    var WEB = [];
    D.D.split(',').forEach(function (s) { var a = s.split('-'), A = T[+a[0] - 1], B = T[+a[1] - 1]; if (A && B) WEB.push([A, B]); });

    // ---- layout: one wheel. Structure inside, every job on the rim, the market around it.
    var MINW = { project: 5, company: 4.4, license: 4.4, person: 4.6, agent: 4.6, brand: 4.4, sector: 10 };
    function weigh(n) {
      n.own = n.kids.filter(leaf); n.sub = n.kids.filter(function (k) { return !leaf(k); });
      n.ownW = n.own.length + (n.done || 0) * 0.2; var w = n.ownW;
      n.sub.forEach(function (k) { w += weigh(k); });
      n.count = n.own.length + n.sub.reduce(function (s, k) { return s + (k.count || 0); }, 0);
      return (n.w = Math.max(w, MINW[n.type] || 1));
    }
    weigh(hub);
    var RIM = 600, STEP = 17, XSTEP = 8, BELT0 = RIM + 46, BELT1 = RIM + 108, WORLD = BELT1 + 26;
    function RAD(d) { return d <= 0 ? 0 : d === 1 ? 70 : 150 + (d - 2) * 72; }
    function rank(t) { return t.type === 'ms' ? 5 : t.late ? 0 : (t.s === 'i' || t.s === 's') ? 1 : t.c ? 2 : t.s === 'b' ? 3 : 4; }
    function fan(n, a0, a1) {
      var items = n.own.slice().sort(function (x, y) { return rank(x) - rank(y); }), r = RIM, k = 0, j, pad, cap, cnt, a;
      n.dots = [];
      while (k < items.length) {
        pad = 4 / r; cap = Math.max(1, Math.floor((a1 - a0 - 2 * pad) * r / STEP)); cnt = Math.min(cap, items.length - k);
        for (j = 0; j < cnt; j++, k++) { a = a0 + pad + ((j + 0.5) / cnt) * (a1 - a0 - 2 * pad); items[k].x = Math.cos(a) * r; items[k].y = Math.sin(a) * r; }
        r -= STEP;
      }
      var ex = n.done || 0, e = 0; if (ex && items.length) r -= 1; else if (ex) r += STEP - XSTEP;
      while (e < ex) {
        pad = 4 / r; cap = Math.max(1, Math.floor((a1 - a0 - 2 * pad) * r / XSTEP)); cnt = Math.min(cap, ex - e);
        for (j = 0; j < cnt; j++, e++) { a = a0 + pad + ((j + 0.5) / cap) * (a1 - a0 - 2 * pad); n.dots.push(Math.cos(a) * r, Math.sin(a) * r); }
        r -= XSTEP;
      }
    }
    function place(n, a0, a1, depth) {
      n.a = (a0 + a1) / 2; n.r = (depth > 1 && !n.sub.length && !n.ownW) ? RIM - 4 : RAD(depth);
      n.x = Math.cos(n.a) * n.r; n.y = Math.sin(n.a) * n.r;
      var unit = (a1 - a0) / n.w, tot = n.ownW + n.sub.reduce(function (s, k) { return s + k.w; }, 0), a = a0 + (n.w - tot) * unit / 2;
      if (n.ownW > 0) { var ga = a + n.ownW * unit; fan(n, a, ga); a = ga; }
      n.sub.forEach(function (k) { var ka = a + k.w * unit; place(k, a, ka, depth + 1); a = ka; });
    }
    place(hub, -Math.PI / 2 - 0.5, -Math.PI / 2 - 0.5 + TAU, 0);
    var seed = 7, belt = [];
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (i = 0; i < D.K[0] + D.K[1]; i++) { var ba = rnd() * TAU, br = BELT0 + rnd() * (BELT1 - BELT0); belt.push(Math.cos(ba) * br, Math.sin(ba) * br, i < D.K[0] ? 0 : 1); }
    // Each link bows toward the hub, so long ones cross the middle and short ones hug the rim.
    WEB.forEach(function (w) { w[2] = (w[0].x + w[1].x) * 0.21; w[3] = (w[0].y + w[1].y) * 0.21; });

    // ---- drawing
    function size(n) {
      return n.type === 'task' ? (n.c ? 6.2 : 5) : n.type === 'ms' ? 6 : n.type === 'project' ? 7 + Math.sqrt(n.count) * 1.5
        : n.type === 'sector' ? 9 : n.type === 'hub' ? 15 : n.type === 'person' || n.type === 'agent' ? 9 : 7.5;
    }
    function paint(n) {   // [fill, stroke]
      if (n.type === 'task') return n.late ? [RED, RED] : (n.s === 'i' || n.s === 's') ? [ORANGE, ORANGE] : n.s === 'b' ? [INK, INK] : n.s === 'd' ? ['#fff', GREY] : ['#fff', INK];
      if (n.type === 'ms') return n.s === 'h' ? [GREY, GREY] : (n.late || n.s === 'm' || n.s === 'a') ? [RED, RED] : ['#fff', INK];
      if (n.type === 'company' || n.type === 'license') return n.solid ? [INK, INK] : ['#fff', INK];
      if (n.type === 'project' || n.type === 'hub' || n.type === 'sector') return [INK, INK];
      return ['#fff', INK];
    }
    function shape(n, x, y, r) {
      ctx.beginPath();
      if (n.type === 'company' || n.type === 'agent') ctx.rect(x - r, y - r, 2 * r, 2 * r);
      else if (n.type === 'license' || n.type === 'ms') { ctx.moveTo(x, y - r * 1.25); ctx.lineTo(x + r * 1.25, y); ctx.lineTo(x, y + r * 1.25); ctx.lineTo(x - r * 1.25, y); ctx.closePath(); }
      else ctx.arc(x, y, r, 0, TAU);
    }
    var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, k = 0.3;
    function measure() {
      var box = cv.getBoundingClientRect(); W = box.width; H = box.height; if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var R;
      if (W <= 820) {   // phones: between the running words and the paragraph
        var tk = slide.querySelector('.ticker'), tx = slide.querySelector('.txt'), top = H * 0.2, bot = H * 0.56, sb = slide.getBoundingClientRect();
        if (tk) { var spans = tk.querySelectorAll('span'); if (spans.length) top = spans[spans.length - 1].getBoundingClientRect().bottom - sb.top + 10; }
        if (tx) bot = tx.getBoundingClientRect().top - sb.top - 6;
        R = Math.max(60, Math.min(W * 0.47, (bot - top) / 2)); cx = W / 2; cy = (top + bot) / 2;
      } else {          // wider screens: the right half, running a little off the edge
        R = Math.min(W * 0.3, H * 0.47); cx = Math.min(W * 0.5 + R * 1.2, W - R * 0.6); cy = H * 0.5;
      }
      k = R / WORLD;
    }
    var grow = 0, rot = 0, pulses = [], nextPulse = 0, order = 0;
    function draw(now) {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k);
      var g = grow, hair = 1 / k, j, n, c, r;
      ctx.lineCap = 'round'; ctx.lineWidth = hair;
      ctx.strokeStyle = 'rgba(11,11,12,.07)';
      for (j = 2; j <= 5; j++) { ctx.beginPath(); ctx.arc(0, 0, RAD(j) * g, 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(11,11,12,.14)'; ctx.beginPath(); ctx.arc(0, 0, (RIM + 22) * g, 0, TAU); ctx.stroke();
      // the market
      ctx.globalAlpha = Math.min(1, g * 1.2); var bs = Math.max(1.6, 1.1 / k);
      for (j = 0; j < belt.length; j += 3) { ctx.fillStyle = belt[j + 2] ? '#55555E' : '#A9A9B3'; ctx.fillRect(belt[j] * g - bs / 2, belt[j + 1] * g - bs / 2, bs, bs); }
      ctx.globalAlpha = 1;
      // jobs that wait on each other
      ctx.strokeStyle = 'rgba(11,11,12,.16)'; ctx.lineWidth = hair;
      ctx.beginPath();
      for (j = 0; j < WEB.length; j++) { var w = WEB[j]; ctx.moveTo(w[0].x * g, w[0].y * g); ctx.quadraticCurveTo(w[2] * g, w[3] * g, w[1].x * g, w[1].y * g); }
      ctx.stroke();
      // the tree
      ctx.strokeStyle = INK; ctx.lineWidth = hair; ctx.globalAlpha = 0.9; ctx.beginPath();
      for (j = 0; j < nodes.length; j++) { n = nodes[j]; if (n.parent && !leaf(n)) { ctx.moveTo(n.parent.x * g, n.parent.y * g); ctx.lineTo(n.x * g, n.y * g); } }
      ctx.stroke(); ctx.globalAlpha = 1;
      // finished jobs: small grey dots under the open ones
      ctx.fillStyle = GREY;
      for (j = 0; j < nodes.length; j++) { n = nodes[j]; if (n.dots) for (var d = 0; d < n.dots.length; d += 2) { ctx.beginPath(); ctx.arc(n.dots[d] * g, n.dots[d + 1] * g, 2.2, 0, TAU); ctx.fill(); } }
      // every mark
      ctx.lineWidth = Math.max(1.4, hair * 1.2);
      for (j = 0; j < nodes.length; j++) {
        n = nodes[j]; c = paint(n); r = size(n) * (0.55 + 0.45 * g);
        shape(n, n.x * g, n.y * g, r); ctx.fillStyle = c[0]; ctx.fill(); ctx.strokeStyle = c[1]; ctx.stroke();
      }
      // a link lights up, one after another
      for (j = pulses.length - 1; j >= 0; j--) {
        var p = pulses[j], t = (now - p.t0) / 1500; if (t >= 1) { pulses.splice(j, 1); continue; }
        var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, u = 1 - e, q = p.w;
        ctx.strokeStyle = 'rgba(11,11,12,' + (0.75 * Math.sin(Math.PI * t)).toFixed(3) + ')'; ctx.lineWidth = hair * 1.6;
        ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); ctx.quadraticCurveTo(q[2], q[3], q[1].x, q[1].y); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath();
        ctx.arc(u * u * q[0].x + 2 * u * e * q[2] + e * e * q[1].x, u * u * q[0].y + 2 * u * e * q[3] + e * e * q[1].y, 4.2, 0, TAU); ctx.fill();
      }
    }

    // ---- motion: it opens once, then turns very slowly while a link at a time lights up
    var raf = 0, t0 = 0, last = 0, opened = false;
    var seen = false;   // the scene is on screen
    function live() { return !still && !off && seen && slide.classList.contains('cur') && !document.hidden; }
    function frame(now) {
      raf = 0;
      if (!live()) { if (opened) { grow = 1; pulses.length = 0; draw(now); } return; }
      if (!t0) t0 = now;
      var dt = Math.min(64, now - (last || now)); last = now;
      var a = Math.min(1, (now - t0) / 1900); grow = 0.2 + 0.8 * (1 - Math.pow(1 - a, 4)); opened = true;
      rot += dt * 0.000018;
      if (a >= 1 && now > nextPulse && WEB.length) { pulses.push({ w: WEB[(order = (order + 37) % WEB.length)], t0: now }); nextPulse = now + 620; }
      draw(now);
      raf = requestAnimationFrame(frame);
    }
    function kick() { last = 0; if (!raf) raf = requestAnimationFrame(frame); }
    function settle() { measure(); if (still || off || opened) { grow = 1; opened = true; } draw(performance.now()); kick(); }
    if (still) { measure(); grow = 1; draw(0); window.addEventListener('resize', function () { measure(); draw(0); }); return; }
    if (window.MutationObserver) {
      new MutationObserver(kick).observe(slide, { attributes: true, attributeFilter: ['class'] });
      new MutationObserver(function () { if (off) { grow = 1; opened = true; } kick(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
    }
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; kick(); }).observe(cv); else seen = true;
    document.addEventListener('visibilitychange', kick);
    window.addEventListener('resize', settle);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
    settle();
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
