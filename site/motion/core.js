// Motion core: the small helpers every effect shares.
// Copied into each skill by scripts/sync. Edit shared/core.js only.
// Nothing here touches the browser at import time, so server rendering is safe.

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - t) ** 3;
export const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const media = (q) => typeof matchMedia === 'function' && matchMedia(q).matches;
export const reducedMotion = () => media('(prefers-reduced-motion: reduce)');
export const finePointer = () => media('(hover: hover) and (pointer: fine)');
export const pixelRatio = () => Math.min(devicePixelRatio || 1, finePointer() ? 2 : 1.5);

// enter() runs each time el scrolls into view, leave() each time it leaves. Returns a stop function.
export function watchView(el, enter, leave = () => {}, rootMargin = '0px') {
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? enter() : leave()), { rootMargin });
  io.observe(el);
  return () => io.disconnect();
}

// fn() runs once, when el's top is `inset` of the screen height up from the bottom, or when el is wholly
// on screen (so an element at the very end of a page, which can never scroll higher, still plays).
// Returns a cancel function.
export function onceInView(el, fn, inset = 0) {
  let done = false;
  const go = () => { if (!done) { done = true; stop(); fn(); } };
  const line = new IntersectionObserver(([e]) => e.isIntersecting && go(), { rootMargin: `0px 0px ${-inset * 100}% 0px` });
  const whole = new IntersectionObserver(([e]) => e.isIntersecting && e.intersectionRect.height >= e.boundingClientRect.height - 1 && go(),
    { threshold: Array.from({ length: 101 }, (_, i) => i / 100) }); // its whole height on screen, even if clipped sideways
  const stop = () => { line.disconnect(); whole.disconnect(); };
  line.observe(el);
  whole.observe(el);
  return stop;
}

// Animation loop that only runs while el is on screen. tick(dt, seconds) returns false to rest;
// call wake() (for example on pointer move) to start it again.
export function loop(el, tick) {
  let raf = 0, last = 0, visible = false;
  const frame = (t) => {
    const dt = last ? Math.min((t - last) / 1000, 0.05) : 1 / 60;
    last = t;
    if (tick(dt, t / 1000) === false) { raf = 0; last = 0; } else raf = requestAnimationFrame(frame);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  const wake = () => { if (visible && !raf) raf = requestAnimationFrame(frame); };
  const unwatch = watchView(el, () => { visible = true; wake(); }, () => { visible = false; stop(); });
  return { wake, destroy: () => { unwatch(); stop(); } };
}

function trackScroll(el, fn, measure) {
  let raf = 0;
  const update = () => { raf = 0; fn(measure(el.getBoundingClientRect())); };
  const onScroll = () => { raf ||= requestAnimationFrame(update); };
  const on = () => { addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); update(); };
  const off = () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
  const unwatch = watchView(el, on, () => { off(); cancelAnimationFrame(raf); update(); }, '50% 0px');
  return () => { unwatch(); off(); cancelAnimationFrame(raf); };
}

// fn(0..1) as a tall pinned section scrolls: 0 when its top meets the top of the screen,
// 1 when its bottom meets the bottom. Listens only while the section is near the screen.
export const scrollProgress = (section, fn) => trackScroll(section, fn, (r) => {
  const span = r.height - innerHeight;
  return span > 0 ? clamp(-r.top / span) : r.top <= 0 ? 1 : 0;
});

// fn(0..1) as an element crosses the screen: 0 when its top enters at the bottom, 1 when its bottom leaves at the top.
export const viewProgress = (el, fn) => trackScroll(el, fn, (r) => clamp((innerHeight - r.top) / (innerHeight + r.height)));

export function onResize(el, fn) {
  const ro = new ResizeObserver(() => fn());
  ro.observe(el);
  return () => ro.disconnect();
}

// Sizes a canvas to its own box at the capped pixel ratio. Returns { w, h, ratio } in CSS pixels.
export function fitCanvas(canvas) {
  const ratio = pixelRatio();
  const { width: w, height: h } = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(w * ratio));
  canvas.height = Math.max(1, Math.round(h * ratio));
  return { w, h, ratio };
}

// Adds an absolutely positioned, screen-reader-hidden canvas over host (host must be positioned).
export function overlayCanvas(host, className) {
  const c = document.createElement('canvas');
  c.className = className;
  c.setAttribute('aria-hidden', 'true');
  host.append(c);
  return c;
}

// Resolves once an <img> has loaded and decoded (or rejects if it failed).
export const ready = (img) => (img.decode ? img.decode() : Promise.resolve()).then(() => img);

// Draws an image, video or canvas into a w x h area the way CSS object-fit: cover would.
export function drawCover(ctx, src, w, h) {
  const iw = src.naturalWidth || src.videoWidth || src.width;
  const ih = src.naturalHeight || src.videoHeight || src.height;
  if (!iw || !ih) return;
  const s = Math.max(w / iw, h / ih);
  ctx.drawImage(src, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s);
}

// RGBA pixels of src, covered into a w x h grid. Images must be same-origin or CORS-enabled.
export function pixels(src, w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  drawCover(ctx, src, w, h);
  return ctx.getImageData(0, 0, w, h).data;
}

// A CSS colour (any syntax the browser understands) as [r, g, b], each 0..255.
const colours = new Map();
export function rgb(css) {
  if (!colours.has(css)) {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = css;
    x.fillRect(0, 0, 1, 1);
    colours.set(css, [...x.getImageData(0, 0, 1, 1).data.slice(0, 3)]);
  }
  return colours.get(css);
}

export const luminance = (d, i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;

// WebGL2 context or null. Callers fall back to the real image when this is null.
export function gl2(canvas) {
  try { return canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true }); } catch { return null; }
}

// One triangle that covers the screen; draw with gl.drawArrays(gl.TRIANGLES, 0, 3). uv runs 0..1 over the canvas.
export const FULLSCREEN_VS = `#version 300 es
out vec2 uv;
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

export function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  return p;
}

// Uploads an image, video or canvas as a texture on the given unit.
export function texture(gl, src, unit = 0) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}

// Cover-fit scale for shaders: multiply (uv - 0.5) by this, then add 0.5, to crop like object-fit: cover.
export function coverScale(boxW, boxH, imgW, imgH) {
  const box = boxW / boxH, img = imgW / imgH;
  return box > img ? [1, img / box] : [box / img, 1];
}

// Adds a listener and returns the function that removes it.
export function listen(target, type, fn, opts) {
  target.addEventListener(type, fn, opts);
  return () => target.removeEventListener(type, fn, opts);
}
