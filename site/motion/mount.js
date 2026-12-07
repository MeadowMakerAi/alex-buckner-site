// Starts the effects on this page. The other files in this folder are unchanged copies from the
// motion skills (MeadowMakerAi/motion-skills, commit 51c47cd): image accordion, liquid distortion, small moves.
import { mount as accordion } from './image-accordion.js';
import { mount as liquid } from './liquid-distortion.js';
import { mount as small } from './small-moves.js';

document.querySelectorAll('.image-accordion').forEach((el) => accordion(el));

document.querySelectorAll('.liquid-distortion').forEach((el) => {
  const imgs = el.querySelectorAll(':scope > img');
  liquid(el, { mode: 'slides', strength: 0.2, duration: 1.2, angle: 18 });
  const nav = el.querySelector('.ld-nav');
  if (!nav) return;
  // Which photograph is showing, next to the arrows.
  const count = document.createElement('span');
  count.className = 'ld-count';
  count.setAttribute('aria-hidden', 'true');
  nav.prepend(count);
  const say = () => { count.textContent = ([...imgs].findIndex((i) => i.classList.contains('is-current')) + 1) + ' of ' + imgs.length; };
  say();
  // A click or tap on the carton itself also moves to the next photograph.
  el.addEventListener('click', (e) => { if (!e.target.closest('.ld-nav')) nav.lastElementChild.click(); say(); });
  nav.addEventListener('click', () => setTimeout(say));
});

document.querySelectorAll('.small-moves').forEach((el) => small(el));
