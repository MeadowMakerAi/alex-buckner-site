// Small moves: four light touches that each play once when the element scrolls into view.
//   count  a number rolls up to its value, digit by digit, like an odometer
//   draw   the lines of an SVG draw themselves
//   sweep  a band of light passes across a button, badge or logo
//   type   text types itself out, with a caret
// For count and type, the real text stays where it is (see-through while the animation plays, read by screen readers)
// and an animated copy on top is hidden from screen readers and removed when it finishes.
import { onceInView, reducedMotion } from './core.js';

const SHAPES = 'path, line, polyline, polygon, circle, ellipse, rect';

// An aria-hidden copy laid exactly over el's text (inside its padding).
function overlay(el) {
  const s = getComputedStyle(el), o = document.createElement('span');
  o.className = 'sm-over';
  o.setAttribute('aria-hidden', 'true');
  o.style.inset = `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`;
  o.style.color = s.color; // read before the real text goes see-through
  el.append(o);
  el.classList.add('sm-run');
  return o;
}

const moves = {
  count(el, later) {
    const text = el.textContent, o = overlay(el);
    let k = 0, roll = 0;
    for (const ch of text) {
      if (!/\d/.test(ch)) { o.append(ch); continue; }
      const col = document.createElement('span'), strip = document.createElement('span');
      col.className = 'sm-col';
      strip.className = 'sm-strip';
      strip.textContent = '0123456789'.repeat(2).split('').join('\n');
      strip.style.setProperty('--sm-to', 10 + Number(ch)); // one full turn, then land on the digit
      strip.style.setProperty('--sm-d', `${k++ * 70}ms`);
      col.append(strip);
      o.append(col);
      roll ||= parseFloat(getComputedStyle(strip).transitionDuration) * 1000; // the roll time set in CSS
    }
    return () => { el.classList.add('is-in'); later(roll + k * 70 + 100, () => done(el, o)); };
  },

  type(el, later) {
    const text = el.textContent, o = overlay(el), chars = [];
    for (const ch of text) {
      const c = document.createElement('span');
      c.className = 'sm-ch';
      c.textContent = ch;
      o.append(c);
      chars.push(c);
    }
    const caret = document.createElement('span');
    caret.className = 'sm-caret';
    o.prepend(caret);
    const step = Math.min(45, 4000 / Math.max(1, chars.length)); // never more than 4 s in all
    return () => {
      let t = 0;
      chars.forEach((c, i) => { t += step * (0.8 + ((i * 7) % 5) * 0.1); later(t, () => { c.classList.add('is-on'); c.after(caret); }); }); // uneven, like a hand
      later(t + 900, () => done(el, o));
    };
  },

  draw(el) {
    const shapes = [...el.querySelectorAll(SHAPES)];
    shapes.forEach((p, i) => {
      if (!p.hasAttribute('pathLength')) { p.setAttribute('pathLength', '1'); p.dataset.smLength = ''; }
      p.style.setProperty('--sm-d', `${i * 120}ms`);
    });
    el.classList.add('sm-draw');
    return () => el.classList.add('is-in');
  },

  sweep(el) {
    const shine = document.createElement('span'), band = document.createElement('span');
    shine.className = 'sm-shine';
    shine.setAttribute('aria-hidden', 'true');
    band.className = 'sm-band';
    shine.append(band);
    const img = el.children.length === 1 && el.firstElementChild.tagName === 'IMG' ? el.firstElementChild : null;
    if (img) shine.style.setProperty('--sm-mask', `url("${img.currentSrc || img.src}")`); // light only the logo's own shape
    el.append(shine);
    el.classList.add('sm-sweep');
    return () => el.classList.add('is-in');
  },
};

function done(el, o) {
  o.remove();
  el.classList.remove('sm-run');
}

// el: the element; move: 'count' | 'type' | 'draw' | 'sweep' (or set data-move="…" on el).
// count and type expect plain text in el (no nested tags).
export function mount(el, { move = el.dataset.move } = {}) {
  if (!moves[move] || reducedMotion()) return { destroy() {} }; // the real content, as it is
  const tagged = !el.dataset.move;
  el.dataset.move = move; // the CSS keys on it
  const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const play = moves[move](el, later);
  let dead = false;
  // two frames later, so the starting state has been drawn and the change transitions instead of jumping
  const start = () => requestAnimationFrame(() => requestAnimationFrame(() => !dead && play()));
  const stop = onceInView(el, start, 0.15);

  return {
    destroy() {
      dead = true;
      stop();
      timers.forEach(clearTimeout);
      el.querySelectorAll(':scope > .sm-over, :scope > .sm-shine').forEach((n) => n.remove());
      el.querySelectorAll('[data-sm-length]').forEach((p) => { p.removeAttribute('pathLength'); delete p.dataset.smLength; });
      el.querySelectorAll(SHAPES).forEach((p) => p.style.removeProperty('--sm-d'));
      el.classList.remove('sm-run', 'sm-draw', 'sm-sweep', 'is-in');
      if (tagged) delete el.dataset.move;
    },
  };
}
