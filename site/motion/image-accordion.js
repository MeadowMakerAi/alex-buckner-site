// Image accordion: a row of image strips; hovering previews one; clicking, tapping or tabbing to it opens it.
// Markup: <div class="image-accordion"> with one <button type="button"> per image, each holding an <img>
// and an optional <span class="ia-caption">. Layout and motion live in image-accordion.css; this only
// tracks which strip is open. Reduced motion is handled in the CSS (changes are instant).

export function mount(el, { open = 0 } = {}) {
  const items = [...el.children].filter((n) => n.tagName === 'BUTTON');
  const before = items.map((b) => b.getAttribute('aria-expanded'));
  const set = (i) => items.forEach((b, k) => b.setAttribute('aria-expanded', String(k === i)));
  const onClick = (e) => {
    const i = items.indexOf(e.target.closest('button'));
    if (i >= 0) set(i);
  };
  set(Math.min(open, items.length - 1));
  el.addEventListener('click', onClick);
  const onFocus = (e) => e.target.matches(':focus-visible') && onClick(e); // keyboard focus opens a strip; a mouse press waits for its click
  el.addEventListener('focusin', onFocus);
  return {
    destroy() {
      el.removeEventListener('click', onClick);
      el.removeEventListener('focusin', onFocus);
      items.forEach((b, k) => (before[k] == null ? b.removeAttribute('aria-expanded') : b.setAttribute('aria-expanded', before[k])));
    },
  };
}
