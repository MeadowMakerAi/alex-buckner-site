// Home motion. Plates develop as they enter view, the record builds row by row,
// and a frame counter tracks which plate you are on. Everything is visible without JS,
// and with Reduce Motion on only the counter runs.
(function () {
  var negs = document.querySelectorAll('.neg');
  var specs = document.querySelectorAll('.spec');
  var counter = document.querySelector('.counter');
  var num = document.querySelector('[data-plate]');
  var ticksBox = document.querySelector('[data-ticks]');

  // ticks: one per plate
  var ticks = [];
  negs.forEach(function () { var i = document.createElement('i'); ticksBox.appendChild(i); ticks.push(i); });

  if (!('IntersectionObserver' in window)) {
    negs.forEach(function (n) { n.classList.add('dev'); });
    specs.forEach(function (s) { s.classList.add('in'); });
    return;
  }

  // develop each plate once, when a third of it is on screen
  var dev = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('dev'); dev.unobserve(e.target); }
    });
  }, { threshold: 0.33 });
  negs.forEach(function (n) { dev.observe(n); });

  // record rows, 90ms apart
  var rows = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var i = Array.prototype.indexOf.call(specs, e.target);
      setTimeout(function () { e.target.classList.add('in'); }, (i % specs.length) * 90);
      rows.unobserve(e.target);
    });
  }, { threshold: 0.4 });
  specs.forEach(function (s) { rows.observe(s); });

  // counter: the plate nearest the middle of the screen
  var current = -1;
  function update() {
    var mid = window.innerHeight / 2, best = -1, bestD = Infinity;
    negs.forEach(function (n, i) {
      var r = n.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var d = Math.abs((r.top + r.bottom) / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    counter.classList.toggle('on', best >= 0 && window.scrollY > 40);
    if (best >= 0 && best !== current) {
      current = best;
      num.textContent = String(best + 1).padStart(2, '0');
      ticks.forEach(function (t, i) { t.classList.toggle('on', i <= best); });
    }
  }
  var queued = false;
  window.addEventListener('scroll', function () {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; update(); });
  }, { passive: true });
  update();
})();
