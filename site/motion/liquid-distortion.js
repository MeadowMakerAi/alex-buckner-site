// Liquid distortion: images ripple and melt into each other, on hover or between slides.
// Markup: <div class="liquid-distortion"> holding two or more <img>, the first with class="is-current".
//   mode 'hover':  hovering (or tapping) melts from the first image to the second and back.
//   mode 'slides': Previous / Next buttons melt between all the images.
// One WebGL2 shader crossfades two textures while a grey displacement map pushes their pixels in opposite
// directions. Without WebGL, or with reduced motion, the same images swap by CSS (instantly under reduced motion).
import { clamp, coverScale, easeInOut, finePointer, fitCanvas, FULLSCREEN_VS, gl2, listen, loop, onceInView, onResize, overlayCanvas, program, ready, reducedMotion, texture } from './core.js';

const FS = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D uA, uB, uD;
uniform vec2 uCoverA, uCoverB, uDir;
uniform float uP, uStrength;
void main() {
  float d = texture(uD, uv).r;
  vec2 a = (uv - 0.5) * uCoverA + 0.5 + uDir * d * uStrength * uP;
  vec2 b = (uv - 0.5) * uCoverB + 0.5 - uDir * d * uStrength * (1.0 - uP);
  // The melt front follows the displacement map, so it spreads in blobs rather than fading evenly.
  float m = smoothstep(0.0, 1.0, uP * 1.6 - 0.3 + (d - 0.5) * 0.6);
  color = mix(texture(uA, a), texture(uB, b), m);
}`;

const ARROW = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

// Default displacement map: smooth swirling grey bands, drawn once.
function defaultMap() {
  const n = 256, c = document.createElement('canvas');
  c.width = c.height = n;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const v = 0.5 + 0.25 * Math.sin(x * 0.045 + Math.sin(y * 0.031) * 2.2) + 0.25 * Math.sin(y * 0.052 + Math.sin(x * 0.027) * 2.8);
    const i = (y * n + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v * 255;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

export function mount(el, { mode = 'hover', strength = 0.3, duration = 1.1, angle = 35, displacement = null } = {}) {
  const imgs = [...el.querySelectorAll(':scope > img')];
  if (imgs.length < 2) return { destroy() {} };
  const cleanups = [];
  const state = { a: 0, b: 1, p: 0, target: 0, current: 0 };
  let draw = () => {}, anim = null;

  const show = (i) => {
    state.current = i;
    imgs.forEach((img, k) => {
      img.classList.toggle('is-current', k === i);
      if (mode === 'slides') img.setAttribute('aria-hidden', String(k !== i));
    });
  };
  show(0);

  const go = (to) => {
    if (mode === 'hover') { state.target = to; show(to); anim?.wake(); return; }
    if (to === state.current) return;
    if (state.p > 0) state.a = state.b; // finish any melt in progress
    state.b = to;
    state.p = 0;
    state.target = 1;
    show(to);
    anim?.wake();
  };

  if (mode === 'slides') {
    const nav = document.createElement('div');
    nav.className = 'ld-nav';
    nav.innerHTML = `<button type="button" aria-label="Previous image">${ARROW('m15 6-6 6 6 6')}</button><button type="button" aria-label="Next image">${ARROW('m9 6 6 6-6 6')}</button>`;
    el.append(nav);
    const [prev, next] = nav.children;
    cleanups.push(() => nav.remove(),
      listen(prev, 'click', () => go((state.current - 1 + imgs.length) % imgs.length)),
      listen(next, 'click', () => go((state.current + 1) % imgs.length)));
  } else if (finePointer()) {
    cleanups.push(listen(el, 'pointerenter', () => go(1)), listen(el, 'pointerleave', () => go(0)));
  } else {
    cleanups.push(listen(el, 'click', () => go(state.target ? 0 : 1)));
  }

  const restore = () => { cleanups.forEach((f) => f()); imgs.forEach((img, k) => { img.classList.toggle('is-current', k === 0); img.removeAttribute('aria-hidden'); }); };
  if (reducedMotion()) return { destroy: restore };

  // Nothing is created or loaded until the element is first on screen.
  let alive = true;
  cleanups.push(onceInView(el, () => {
    const canvas = overlayCanvas(el, 'ld-canvas');
    const gl = gl2(canvas);
    if (!gl) { canvas.remove(); return; } // the real images stay
    cleanups.push(() => { gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.remove(); });

    const map = displacement ? Object.assign(new Image(), { crossOrigin: 'anonymous', src: displacement }) : null;
    Promise.all([...imgs.map(ready), map ? ready(map) : null]).then(() => {
      if (!alive) return;
      const prog = program(gl, FULLSCREEN_VS, FS);
      const u = (n) => gl.getUniformLocation(prog, n);
      const tex = imgs.map((img) => texture(gl, img, 0));
      texture(gl, map || defaultMap(), 2);
      gl.uniform1i(u('uA'), 0);
      gl.uniform1i(u('uB'), 1);
      gl.uniform1i(u('uD'), 2);
      gl.uniform1f(u('uStrength'), strength);
      const rad = (angle * Math.PI) / 180;
      gl.uniform2f(u('uDir'), Math.cos(rad), Math.sin(rad));
      draw = () => {
        const { a, b } = state;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[a]);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[b]);
        gl.uniform2fv(u('uCoverA'), coverScale(canvas.width, canvas.height, imgs[a].naturalWidth, imgs[a].naturalHeight));
        gl.uniform2fv(u('uCoverB'), coverScale(canvas.width, canvas.height, imgs[b].naturalWidth, imgs[b].naturalHeight));
        gl.uniform1f(u('uP'), easeInOut(state.p));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      anim = loop(el, (dt) => {
        state.p = clamp(state.p + Math.sign(state.target - state.p) * (dt / duration));
        draw();
        if (mode === 'slides' && state.p >= 1) { state.a = state.b; state.p = 0; state.target = 0; draw(); }
        return state.p !== state.target;
      });
      cleanups.push(anim.destroy, onResize(el, () => { fitCanvas(canvas); gl.viewport(0, 0, canvas.width, canvas.height); draw(); }));
      fitCanvas(canvas);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
      canvas.classList.add('is-ready');
    }).catch(() => canvas.remove());
  }));

  return { destroy() { alive = false; restore(); } };
}
