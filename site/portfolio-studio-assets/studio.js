// Portfolio Studio | Meadow Maker tin editor. Public study, derived from the original Canvas modules.
// chroma/lineup.mjs
var familyNames = { "strawberry-jam": "Strawberry Jam", "peach": "Georgia Peaches", "triple-citrus": "Triple Citrus", "lime-ade": "Lime-ade", "wild-maine-blueberry": "Wild Maine Blueberry", "blackberry": "Blackberry", "sweet-plum": "Sweet Plum", "earl-grey-citrus": "Earl Grey Bergamot" };
var grounds = { cream: { hex: "#FFFDF8" } };
var num = (n) => String(n).padStart(2, "0");

// chroma/colors.mjs
var motion = ["#FAA51B", "#F1E344", "#AEEC46", "#6CE7A6", "#33D3D3", "#5ABCF7", "#93A0F6", "#C895EE", "#F98BBE"];
var original = ["#61AFE0", motion[0]];
var four = [...original, "#76C6AF", "#AE9DDB"];
var families = {
  "wild-maine-blueberry": 0,
  "earl-grey-citrus": 0,
  peach: 1,
  "triple-citrus": 1,
  "strawberry-jam": 1,
  "lime-ade": 2,
  blackberry: 3,
  "sweet-plum": 3
};
var cool = ["#63C9C6", original[0], "#919FE1"];
var sun = ["#F8D454", original[1]];
function inks(p, key, ground) {
  switch (key) {
    case "anchors":
      return [original[Number(p.kind === "gummy")]];
    case "slim":
    case "both":
    case "four":
      return [four[families[p.family]]];
    case "nine":
      return [p.color];
    case "narrow":
      return p.kind === "gummy" ? sun : cool;
    case "spectrum":
      return motion;
    case "mark":
      return [ground];
    default:
      throw Error("Invalid badge");
  }
}
function mark(ctx2, plate) {
  const [x, y, w] = plate.kind === "gummy" ? [728, 207, 205] : [713, 222, 253];
  const step = w / motion.length, h = Math.round(w * 0.064);
  ctx2.save();
  ctx2.translate(x, y);
  ctx2.transform(1, 0, Math.tan(-24 * Math.PI / 180), 1, 0, 0);
  motion.forEach((c, i) => {
    ctx2.fillStyle = c;
    ctx2.fillRect((i + 0.06) * step, 0, 0.88 * step, h);
  });
  ctx2.restore();
}
function slimInset(plate) {
  return Math.round(plate.band[3] / 12);
}

// chroma/render.mjs
var loaded = /* @__PURE__ */ new WeakMap();
function bitmap(ref) {
  if (!loaded.has(ref)) {
    const img = new Image();
    img.src = ref.base || ref.url;
    loaded.set(ref, img.decode().then(() => img));
  }
  return loaded.get(ref);
}
function sheet(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
var rgb = (hex) => hex.slice(1).match(/../g).map((b) => parseInt(b, 16));
function printBand(ctx2, plate, colors, margin) {
  const [x, y, w, h] = plate.band, original2 = ctx2.getImageData(x, y, w, h), p = original2.data;
  const maximum = Math.max(...rgb(plate.color));
  if (colors.length === 1) ctx2.fillStyle = colors[0];
  else {
    const gradient2 = ctx2.createLinearGradient(x, 0, x + w, 0);
    colors.forEach((c, i) => gradient2.addColorStop(i / (colors.length - 1), c));
    ctx2.fillStyle = gradient2;
  }
  ctx2.fillRect(x, y, w, h);
  if (margin) {
    const inset = slimInset(plate);
    ctx2.fillStyle = margin;
    ctx2.fillRect(x, y, w, inset);
    ctx2.fillRect(x, y + h - inset, w, inset);
  }
  const patch = ctx2.getImageData(x, y, w, h), dst = patch.data;
  for (let i = 0; i < p.length; i += 4) {
    const a = Math.min(1, Math.max(p[i], p[i + 1], p[i + 2]) / maximum);
    dst[i] *= a;
    dst[i + 1] *= a;
    dst[i + 2] *= a;
  }
  ctx2.putImageData(patch, x, y);
}
var scratch = sheet(1, 1);
var canvas = sheet(1, 1);
var ctx = scratch.getContext("2d", { willReadFrequently: true });
async function draw(to, { plate: p, photo: photo2 }, opts, large = false) {
  const base = await bitmap(p);
  if (scratch.width !== p.width) scratch.width = p.width;
  if (scratch.height !== p.height) scratch.height = p.height;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(base, 0, 0);
  printBand(ctx, p, [opts.badgeInk], null);
  if (opts.ground !== "white") {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = grounds[opts.ground].hex;
    const [x, y, w, h] = p.band;
    ctx.fillRect(0, 0, p.width, y);
    ctx.fillRect(0, y, x, h);
    ctx.fillRect(x + w, y, p.width - x - w, h);
    ctx.fillRect(0, y + h, p.width, p.height - y - h);
    ctx.globalCompositeOperation = "source-over";
  }
  if (["mark", "both", "slim"].includes(opts.palette)) mark(ctx, p);
  const src = scratch;
  const width = large ? src.width : Math.min(800, src.width);
  to.width = width;
  to.height = Math.round(width * src.height / src.width);
  const out = to.getContext("2d");
  out.imageSmoothingQuality = "high";
  out.drawImage(src, 0, 0, width, to.height);
}
async function balancedSource(photo2) {
  return bitmap(photo2);
}

// formats/model.mjs
var cream = grounds.cream.hex;
var round = { part: "tin-round", diameter: 76, height: 30 };
var samples = {
  blue: ["Sky", "#61AFE0"],
  marigold: ["Marigold", "#FAA51B"],
  green: ["Sea green", "#76C6AF"],
  plum: ["Plum", "#AE9DDB"],
  berry: ["Indigo", "#7885CB"],
  pink: ["Strawberry", "#F28EAC"],
  lemon: ["Lemon", "#EFD753"],
  lime: ["Lime", "#B0D659"],
  tea: ["Tea", "#CA9F78"]
};
var proposed = {
  "sweet-plum": "plum",
  blackberry: "berry",
  "wild-maine-blueberry": "blue",
  "strawberry-jam": "pink",
  peach: "marigold",
  "triple-citrus": "lemon",
  "lime-ade": "lime",
  "earl-grey-citrus": "tea"
};
var flavors = Object.keys(proposed).slice(0, 8);
var strains = Object.keys(proposed).slice(8);
function sampleFor(plate) {
  return samples[proposed[plate.family]];
}

// formats/surface.mjs
var tau = 2 * Math.PI;
var ctxOf = (c) => c.getContext("2d");
function surface(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  ctxOf(c).imageSmoothingQuality = "high";
  return c;
}
function gradient(c, x, y, a, b, points2) {
  const g = c.createLinearGradient(x, y, a, b);
  for (const [k, v] of points2) g.addColorStop(k, v);
  return g;
}
function ellipse(c, x, y, r, b, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, r, b, 0, 0, tau);
  c.fill();
}
function shadow(c, x, y, w, h) {
  c.save();
  c.filter = "blur(21px)";
  ellipse(c, x + 21, y + 17, w, h, "#3f382e33");
  c.filter = "blur(6px)";
  ellipse(c, x + 3, y + 6, w * 0.99, h, "#241d194f");
  c.restore();
}
function ink(c, face, region, x, y, w) {
  const [sx, sy, sw, sh] = region;
  c.drawImage(face, sx, sy, sw, sh, x, y, w, w * sh / sw);
}
function photo(c, face, box, x, y, w, h, px = 0.5, py = 0.5) {
  const [a, b, sw, sh] = box, scale = Math.min(sw / w, sh / h);
  c.drawImage(face, a + (sw - w * scale) * px, b + (sh - h * scale) * py, w * scale, h * scale, x, y, w, h);
}
var logo = [719, 84, 225, 142];
var title = [726, 293, 218, 54];
var label = [718, 352, 286, 70];
var detail = [718, 422, 286, 126];
var vertical = { "sweet-plum": 0.35, blackberry: 0.49, "lime-ade": 0.39, "wild-maine-blueberry": 0.38, "triple-citrus": 0.43, "strawberry-jam": 0.6 };
var horizon = { "sweet-plum": 0.21, blackberry: 0.55, "lime-ade": 0.6, "wild-maine-blueberry": 0.54, "triple-citrus": 0.73, "strawberry-jam": 0.57 };
function lid(face, plate, layout) {
  const lid2 = surface(1e3, 1e3), c = ctxOf(lid2);
  c.fillStyle = cream;
  c.fillRect(0, 0, 1e3, 1e3);
  c.save();
  c.beginPath();
  c.arc(500, 500, 461, 0, tau);
  c.clip();
  if (layout === "split") {
    photo(c, face, plate.box, 37, 37, 445, 926, vertical[plate.family] ?? 0.5);
    ink(c, face, logo, 517, 200, 265);
    ink(c, face, title, 518, 411, 265);
    ink(c, face, label, 510, 482, 363);
    ink(c, face, detail, 510, 571, 363);
  } else {
    photo(c, face, plate.box, 37, 37, 926, 412, 0.5, horizon[plate.family] ?? 0.5);
    ink(c, face, logo, 136, 493, 286);
    ink(c, face, title, 466, 491, 270);
    ink(c, face, label, 456, 569, 406);
    ink(c, face, detail, 456, 668, 333);
  }
  c.restore();
  return lid2;
}
var sideLight = [[0, "#21190f55"], [0.035, "#2f230f24"], [0.105, "#867e7121"], [0.17, "#ffffff89"], [0.23, "#fff2"], [0.4, "#fff0"], [0.61, "#55402e0d"], [0.86, "#493c3170"], [0.93, "#705f4f40"], [0.97, "#f9f7f550"], [1, "#64584955"]];
var edgeStops = [[0, "#988c7d"], [0.075, "#d9d5cc"], [0.15, "#fffefa"], [0.33, "#c9c4b9"], [0.48, "#fff"], [0.69, "#ebe8df"], [0.85, "#a69e92"], [0.94, "#fffbf5"], [1, "#9e968b"]];
function wrap(c, field2, mid, cy, r, ratio, delta, extent) {
  const half = extent / 2, a = Math.sin(Math.min(half, Math.PI / 2)) * r;
  for (let col = -Math.floor(a); col < Math.floor(a); col++) {
    const angle = Math.asin(col / r), next = Math.asin((col + 1) / r);
    const sy = Math.cos(angle) * r * ratio;
    const x = (angle + half) / extent * field2.width, w = (next - angle) / extent * field2.width;
    c.drawImage(field2, x, 0, w, field2.height, mid + col, cy + sy, 1.1, delta);
  }
}
function tin(face, plate, color, layout, view, art = {}) {
  const top = art.top || lid(face, plate, layout), tilt = art.tilt ?? (view === "lid" ? 1 : view === "edge" ? 0.12 : 0.8);
  const radius2 = 490, d = radius2 * 2 * round.height / round.diameter * Math.sqrt(1 - tilt * tilt);
  const w = 1152, h = 1140, X = w / 2, Y = (h - d) / 2 - 18, out = surface(w, h), c = ctxOf(out);
  const rim = gradient(c, X - radius2, 0, X + radius2, 0, edgeStops);
  const sheen = gradient(c, X - radius2, 0, X + radius2, 0, sideLight);
  const arc2 = (offset, r, fill) => ellipse(c, X, Y + offset, r, r * tilt, fill);
  shadow(c, X, Y + d, radius2 - 10, (radius2 - 10) * tilt);
  function wall(r, start, end, paint) {
    if (end <= start) return;
    c.beginPath();
    c.ellipse(X, Y + end, r, r * tilt, 0, 0, Math.PI);
    c.ellipse(X, Y + start, r, r * tilt, 0, Math.PI, 0, true);
    c.closePath();
    c.fillStyle = paint;
    c.fill();
  }
  if (d) {
    const r = radius2 - 8;
    arc2(d, r - 6, "#847c6e");
    wall(r, d * 0.94, d, rim);
    wall(r, 0, d * 0.975, cream);
    wall(r, d * 0.965, d * 0.978, "#c5bfb7");
    wall(r, 0, d * 0.955, sheen);
    wall(r, d * 0.24, d * 0.34, gradient(c, 0, Y + r * tilt + 0.24 * d, 0, Y + r * tilt + 0.34 * d, [[0, "#3f372d5c"], [1, "#32251b00"]]));
    wall(radius2, 0, d * 0.246, "#706759");
    wall(radius2, -1, d * 0.235, cream);
    wall(radius2, 0, d * 0.235, sheen);
    wall(radius2 + 1, d * 0.19, d * 0.208, "#fdfbf2");
    wall(radius2 + 1, d * 0.207, d * 0.225, rim);
    if (art.body) {
      wrap(c, art.body, X, Y + d * 0.246, r, tilt, d * 0.708, tau);
      wall(r, d * 0.245, d * 0.96, sheen);
      wall(r, d * 0.245, d * 0.286, "#33271f26");
    } else {
      const belt = surface(1200, 156), b = ctxOf(belt);
      b.fillStyle = color;
      b.fillRect(0, 0, belt.width, belt.height);
      const [bx, by, bw] = plate.band;
      const pixels = ctxOf(face).getImageData(bx, by + 3, bw, 31).data;
      let left = bw, right = 0;
      for (let i = 0; i < pixels.length; i += 4) if (Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) < 80) {
        left = Math.min(left, i / 4 % bw);
        right = Math.max(right, i / 4 % bw);
      }
      b.drawImage(face, ...plate.band, 600 - (left + right) * 0.5 * 716 / bw, 0, 716, 156);
      wall(r, d * 0.455, d * 0.833, color);
      wrap(c, belt, X, Y + d * 0.455, r, tilt, d * 0.378, 2.32);
      wall(r, d * 0.45, d * 0.835, sheen);
    }
  }
  arc2(0, radius2, rim);
  arc2(-2, radius2 - 4, "#fffdf5");
  arc2(-3, radius2 - 7, "#d8d3cb");
  arc2(-3, radius2 - 9, cream);
  c.save();
  c.translate(X, Y - 3);
  c.scale(1, tilt);
  c.beginPath();
  c.arc(0, 0, radius2 - 12, 0, tau);
  c.clip();
  c.drawImage(top, -radius2, -radius2, radius2 * 2, radius2 * 2);
  c.fillStyle = gradient(c, -460, -350, 480, 410, [[0, "#fff2"], [0.4, "#fff0"], [0.85, "#61492406"], [1, "#37261418"]]);
  c.fillRect(-500, -500, 1e3, 1e3);
  const lip = c.createRadialGradient(0, 0, radius2 - 27, 0, 0, radius2 - 10);
  lip.addColorStop(0, "#322d2400");
  lip.addColorStop(0.55, "#544c4114");
  lip.addColorStop(0.8, "#fff8");
  lip.addColorStop(1, "#ffffff03");
  c.fillStyle = lip;
  c.fillRect(-500, -500, 1e3, 1e3);
  c.restore();
  return out;
}

// tins/layouts.mjs
var positions = { studio: 52, lid: 90, waist: 41, chest: 22 };
var brand = [719, 84, 225, 142];
var word = [720, 85, 222, 88];
var gummies = [726, 293, 218, 54];
var dose = [722, 420, 278, 76];
var lower = [722, 420, 278, 126];
var points = {
  1: [0.57, 0.46],
  2: [0.65, 0.48],
  3: [0.33, 0.62],
  4: [0.37, 0.57],
  5: [0.4, 0.21],
  6: [0.26, 0.57],
  7: [0.48, 0.39],
  8: [0.5, 0.44],
  9: [0.24, 0.25],
  10: [0.43, 0.57],
  11: [0.23, 0.64],
  12: [0.41, 0.4],
  13: [0.27, 0.33],
  14: [0.72, 0.65],
  15: [0.49, 0.39],
  16: [0.28, 0.19],
  17: [0.44, 0.53],
  18: [0.79, 0.43],
  19: [0.49, 0.35],
  20: [0.46, 0.5]
};
function field(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function print(c, src, [x, y, w, h], l, t, width) {
  c.drawImage(src, x, y, w, h, l, t, width, width * h / w);
}
function nameArea(flat, plate) {
  const [x, y, w] = plate.band, ink2 = flat.getContext("2d").getImageData(x, y + 4, w, 29).data;
  let a = w, b = 0;
  for (let i = 0; i < ink2.length; i += 4) {
    if (Math.max(ink2[i], ink2[i + 1], ink2[i + 2]) > 89) continue;
    const u = i / 4 % w;
    a = Math.min(a, u);
    b = Math.max(b, u);
  }
  if (a >= b) throw Error("No name in " + plate.family);
  return [x + Math.max(0, a - 2), y + 4, Math.min(w, b + 3) - Math.max(0, a - 2), 29];
}
function flavor(c, mat, center, y, max, scale) {
  const box = mat.area, w = Math.min(box[2] * scale, max);
  print(c, mat.flat, box, center - w / 2, y - w * box[3] / box[2] / 2, w);
}
function frame(c, { flat, it, paintWindow }, x, y, w, h) {
  if (paintWindow) return paintWindow(c);
  const [ix, iy, iw, ih] = it.plate.box, [px, py] = points[it.photo.n] || [0.5, 0.5];
  const k = Math.min(iw / w, ih / h);
  c.drawImage(flat, ix + (iw - w * k) * px, iy + (ih - h * k) * py, w * k, h * k, x, y, w, h);
}
function material(flat, it, color) {
  return { flat, it, color, area: nameArea(flat, it.plate) };
}
function topPlate(mat, key) {
  const out = surface(1e3, 1e3), c = out.getContext("2d"), { flat, color } = mat;
  field(c, cream, 0, 0, 1e3, 1e3);
  c.save();
  c.beginPath();
  c.arc(500, 500, 470, 0, Math.PI * 2);
  c.clip();
  if (key === "gallery") {
    c.save();
    c.beginPath();
    c.arc(500, 500, 439, 0, Math.PI * 2);
    c.clip();
    frame(c, mat, 55, 55, 391, 890);
    c.restore();
    print(c, flat, brand, 481, 192, 319);
    print(c, flat, gummies, 486, 421, 296);
    field(c, color, 477, 510, 510, 105);
    field(c, "#1b1b19", 477, 510, 510, 2);
    field(c, "#1b1b19", 477, 613, 510, 2);
    print(c, flat, mat.it.plate.band, 477, 517, 415);
    print(c, flat, lower, 480, 616, 352);
  } else if (key === "horizon") {
    frame(c, mat, 24, 24, 952, 444);
    print(c, flat, brand, 115, 506, 320);
    print(c, flat, gummies, 496, 507, 306);
    print(c, flat, dose, 494, 590, 348);
    field(c, color, 0, 742, 1e3, 260);
    field(c, "#22221d", 0, 742, 1e3, 2);
    flavor(c, mat, 500, 815, 558, 3.1);
  } else if (key === "cinema") {
    print(c, flat, brand, 336, 100, 328);
    frame(c, mat, 25, 333, 950, 322);
    field(c, color, 0, 655, 1e3, 98);
    flavor(c, mat, 500, 702, 660, 2.85);
    field(c, "#242321", 0, 752, 1e3, 2);
    print(c, flat, gummies, 345, 764, 310);
    print(c, flat, [723, 423, 275, 32], 311, 841, 378);
  } else throw Error("Unknown design");
  c.restore();
  return out;
}
function bodyPlate(mat, wall) {
  const out = surface(3e3, 280), c = out.getContext("2d"), { flat, color } = mat;
  field(c, wall === "color" ? color : cream, 0, 0, 3e3, 280);
  for (let x = 0; x < 3e3; x += 1e3) {
    const cx = x + 500;
    if (wall === "color") {
      if (mat.wallLogo) c.drawImage(mat.wallLogo, cx - 110, 35, 220, 220 * word[3] / word[2]);
      else {
        c.globalCompositeOperation = "multiply";
        print(c, flat, word, cx - 110, 35, 220);
        c.globalCompositeOperation = "source-over";
      }
      flavor(c, mat, cx, 181, 708, 3.75);
      field(c, "#111b1899", x, 91, 2, 98);
    } else {
      print(c, flat, word, cx - 96, 25, 192);
      field(c, color, cx - 381, 122, 762, 118);
      flavor(c, mat, cx, 179, 704, 3.6);
    }
  }
  return out;
}

// crops/plan.mjs
var crops = { "7": { "cinema": [49, 49], "gallery": [49, 47], "lead": "gallery" }, "9": { "cinema": [50, 34], "gallery": [35, 51], "lead": "cinema" }, "10": { "cinema": [50, 63], "gallery": [51, 50], "lead": "gallery" }, "11": { "cinema": [50, 56], "gallery": [22, 51], "lead": "cinema" }, "20": { "cinema": [50, 53], "gallery": [41, 50], "lead": "gallery" }, "101": { "cinema": [50, 67], "gallery": [68, 50], "lead": "gallery" }, "103": { "cinema": [50, 76], "gallery": [45, 50], "lead": "gallery" }, "104": { "cinema": [50, 46], "gallery": [58, 50], "lead": "cinema" }, "107": { "cinema": [50, 50], "gallery": [36, 50], "lead": "cinema" }, "109": { "cinema": [50, 49], "gallery": [60, 50], "lead": "cinema" }, "111": { "cinema": [50, 64], "gallery": [54, 50], "lead": "cinema" }, "112": { "cinema": [50, 47], "gallery": [43, 50], "lead": "cinema" } };
var briefFor = (n) => crops[n];
var area = (p) => [0, 0, p.w, p.h];
var windows = {
  cinema: { edge: [25, 333, 950, 322], inset: [249, 324, 502, 314] },
  gallery: { edge: [55, 55, 391, 890], inset: [127, 276, 319, 448] }
};
var clamp = (a, min, max) => Math.min(max, Math.max(min, a));
function defaultPosition(n, style) {
  const [x, y, z = 100] = briefFor(n)[style];
  return { x, y, z };
}
function fit(photo2, style, mode, position) {
  const [l, t, w, h] = area(photo2);
  let [dx, dy, dw, dh] = windows[style][mode === "edge" ? "edge" : "inset"];
  if (mode === "whole") {
    const s = Math.min(dw / w, dh / h);
    dx += (dw - w * s) / 2;
    dy += (dh - h * s) / 2;
    dw = w * s;
    dh = h * s;
  }
  const zoom = mode === "whole" ? 1 : clamp(position.z, 100, 200) / 100;
  const k = Math.min(w / dw, h / dh) / zoom;
  const sw = Math.min(dw * k, w), sh = Math.min(dh * k, h);
  const x = clamp(position.x * w / 100 - sw / 2, 0, w - sw);
  const y = clamp(position.y * h / 100 - sh / 2, 0, h - sh);
  return {
    target: [dx, dy, dw, dh],
    source: [x + l, y + t, sw, sh],
    center: { x: 100 * (x + sw / 2) / w, y: 100 * (y + sh / 2) / h, z: zoom * 100 },
    paper: [l, t, w, h],
    ratio: sw * sh / (w * h),
    scale: k,
    radius: style === "gallery" ? 439 : 470
  };
}

// crops/paint.mjs
function project(mat, top, angle, body) {
  const tilt = Math.sin(angle * Math.PI / 180);
  return tin(mat.flat, mat.it.plate, mat.color, "custom", "study", { tilt, top, body: body || bodyPlate(mat, "color") });
}

// cinema/window.mjs
var versions = {
  current: { title: "Current", rise: 0, drop: 0 },
  lower: { title: "Lower copy", rise: 0, drop: 32 },
  open: { title: "More room", rise: 32, drop: 32 }
};
var radius = 470;
function arc(y, r = radius) {
  return y * Math.sqrt(r ** 2 - y ** 2) + r ** 2 * Math.asin(y / r);
}
function galleryWindow(photo2, kind, position) {
  const box = fit(photo2, "gallery", kind, position);
  const { target: [x, , width, height], radius: r } = box;
  const printed = kind === "edge" ? arc(x + width - 500, r) - arc(-r, r) : width * height;
  return { ...box, printed, visible: Math.min(1, box.ratio * printed / (width * height)) };
}
function windowFor(photo2, version, kind, position) {
  const { rise, drop } = versions[version];
  const [l, t, w, h] = area(photo2);
  const wide = kind === "edge";
  let [x, y, a, b] = windows.cinema[wide ? "edge" : "inset"];
  y -= rise;
  b += rise + drop;
  if (kind === "whole") {
    const k = Math.min(a / w, b / h);
    x += (a - w * k) / 2;
    y += (b - h * k) / 2;
    a = w * k;
    b = h * k;
  }
  const zoom = kind === "whole" ? 1 : clamp(position.z, 100, 200) / 100;
  const scale = Math.min(w / a, h / b) / zoom;
  const sw = Math.min(a * scale, w), sh = Math.min(b * scale, h);
  const u = clamp(position.x * w / 100 - sw / 2, 0, w - sw);
  const v = clamp(position.y * h / 100 - sh / 2, 0, h - sh);
  const printed = wide ? arc(y + b - 500) - arc(y - 500) : a * b;
  const ratio = sw * sh / (w * h);
  const box = version === "current" ? fit(photo2, "cinema", kind, position) : {
    source: [u + l, v + t, sw, sh],
    target: [x, y, a, b],
    scale,
    radius,
    ratio,
    paper: [l, t, w, h],
    center: { x: 100 * (u + sw / 2) / w, y: 100 * (v + sh / 2) / h, z: zoom * 100 }
  };
  return { ...box, visible: Math.min(1, ratio * printed / (a * b)), printed };
}

// cinema/lid.mjs
function cinemaLid(mat, source, key, box) {
  if (key === "current") return topPlate({ ...mat, paintWindow: (c2) => c2.drawImage(source, ...box.source, ...box.target) }, "cinema");
  const { flat, color, area: area2 } = mat, { rise, drop } = versions[key];
  const out = surface(1e3, 1e3), c = out.getContext("2d");
  c.fillStyle = cream;
  c.fillRect(0, 0, 1e3, 1e3);
  c.save();
  c.beginPath();
  c.arc(500, 500, box.radius, 0, Math.PI * 2);
  c.clip();
  c.drawImage(flat, 719, 84, 225, 142, 336, 100 - rise, 328, 328 * 142 / 225);
  c.drawImage(source, ...box.source, ...box.target);
  c.translate(0, drop);
  c.fillStyle = color;
  c.fillRect(0, 655, 1e3, 98);
  const width = Math.min(660, area2[2] * 2.85), height = width * area2[3] / area2[2];
  c.drawImage(flat, ...area2, 500 - width / 2, 702 - height / 2, width, height);
  c.fillStyle = "#242321";
  c.fillRect(0, 752, 1e3, 2);
  c.drawImage(flat, 726, 293, 218, 54, 345, 764, 310, 310 * 54 / 218);
  c.drawImage(flat, 723, 423, 275, 32, 311, 841, 378, 378 * 32 / 275);
  c.restore();
  return out;
}

// cinema/spectrum.mjs
var hues = [
  "red",
  "poppy",
  "tangerine",
  "apricot",
  "saffron",
  "lemon",
  "citron",
  "lime",
  "leaf",
  "jade",
  "mint",
  "teal",
  "turquoise",
  "lagoon",
  "cerulean",
  "azure",
  "blue",
  "iris",
  "violet",
  "lilac",
  "orchid",
  "magenta",
  "pink",
  "raspberry"
];
function swatch(L, C, h) {
  const angle = h * Math.PI / 180;
  function linear(chroma) {
    const a = chroma * Math.cos(angle), b = chroma * Math.sin(angle);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ];
  }
  let low = 0, high = C;
  for (let i = 0; i < 16; i++) {
    const c = (low + high) / 2;
    if (linear(c).every((x) => x >= 0 && x <= 1)) low = c;
    else high = c;
  }
  return "#" + linear(low).map((x) => {
    const v = x <= 31308e-7 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
    return Math.round(255 * v).toString(16).padStart(2, "0");
  }).join("").toUpperCase();
}
function row(name, L, C) {
  return { key: name.toLowerCase(), name, colors: hues.map((hue, i) => [name + " " + hue, swatch(L, C, (20 + i * 15) % 360)]) };
}
var shades = [
  row("Pastel", 0.9, 0.075),
  row("Soft", 0.8, 0.1),
  row("Bright", 0.735, 0.205),
  row("Deep", 0.47, 0.14),
  { key: "earth", name: "Earth & neutrals", colors: [
    ["Linen", "#E9DECC"],
    ["Oat", "#D6BD94"],
    ["Sandstone", "#D9A38B"],
    ["Terracotta", "#CC7961"],
    ["Olive", "#A4A262"],
    ["Sage", "#A1B69B"],
    ["Mist", "#B2C6C7"],
    ["Pewter", "#969EA8"],
    ["Umber", "#694734"],
    ["Moss", "#43563C"],
    ["Slate", "#455966"],
    ["Charcoal", "#363638"]
  ] }
];

// cinema/accents.mjs
var tin2 = ["marigold", "lemon", "lime", "green", "blue", "berry", "plum", "pink", "tea"].map((k) => samples[k]);
var motionNames = ["Marigold", "Motion lemon", "Motion lime", "Mint", "Aqua", "Motion blue", "Periwinkle", "Lilac", "Motion pink"];
var cool2 = inks({ kind: "flower" }, "narrow");
var books = [
  { key: "tin", name: "Tin palette", colors: tin2 },
  { key: "motion", name: "Motion mark", colors: motion.map((hex, i) => [motionNames[i], hex]) },
  ...shades,
  { key: "early", name: "Gradient stops", colors: [["Turquoise", cool2[0]], ["Iris", cool2[2]], ["Golden straw", inks({ kind: "gummy" }, "narrow")[0]]] }
];
var entries = /* @__PURE__ */ new Map();
for (const { key, name, colors } of books) for (const [label2, hex] of colors) {
  if (!entries.has(hex)) entries.set(hex, { name: label2, key, hex, groups: [] });
  entries.get(hex).groups.push(name);
}
function normalize(text) {
  const value = String(text ?? "").trim().toUpperCase().replace(/^#/, "");
  if (/^[0-9A-F]{3}$/.test(value)) return "#" + [...value].map((c) => c + c).join("");
  return /^[0-9A-F]{6}$/.test(value) ? "#" + value : null;
}
var initialFor = (p) => sampleFor({ family: briefFor(p.n).family }, "new")[1];
var channels = (hex) => hex.slice(1).match(/../g).map((v) => parseInt(v, 16));
function luminance(hex) {
  const [r, g, b] = channels(hex).map((v) => v / 255).map((t) => t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
var creamLight = luminance(cream);
var reverse = (hex) => (luminance(hex) + 0.05) ** 2 < (creamLight + 0.05) * 0.05;
function description(hex) {
  return {
    name: entries.get(hex)?.name || "Custom",
    hex,
    lettering: reverse(hex) ? cream : "#000000",
    designerProcessPercentCMYK: hex === samples.blue[1] ? [57.81, 16.41, 0.39, 0] : hex === samples.marigold[1] ? [0, 39.06, 100, 0] : null,
    pantone: null,
    approved: false
  };
}
function colorList(favorites) {
  const rows2 = [["Name", "sRGB HEX", "Collection", "Lettering", "Designer C", "Designer M", "Designer Y", "Designer K", "Pantone", "Status", "Favorite"]];
  for (const hex of /* @__PURE__ */ new Set([...entries.keys(), ...favorites])) {
    const d = description(hex);
    rows2.push([
      d.name,
      hex,
      entries.get(hex)?.groups.join(" / ") || "Custom",
      d.lettering,
      ...d.designerProcessPercentCMYK || ["", "", "", ""],
      "",
      "Screen study",
      favorites.has(hex) ? "Yes" : ""
    ]);
  }
  return rows2.map((row2) => row2.map((field2) => '"' + String(field2).replaceAll('"', '""') + '"').join(",")).join("\r\n") + "\r\n";
}
function photoPalette(pixels) {
  const bins = /* @__PURE__ */ new Map();
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    const key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5);
    if (!bins.has(key)) bins.set(key, { total: [0, 0, 0], count: 0 });
    const bin = bins.get(key);
    bin.total[0] += r;
    bin.total[1] += g;
    bin.total[2] += b;
    bin.count++;
  }
  const candidates = [...bins.values()].map(({ total, count }) => ({ rgb: total.map((x) => Math.round(x / count)), count }));
  const distance = (a, b) => a.reduce((sum, c, i) => sum + (c - b[i]) ** 2, 0);
  const result = [];
  while (candidates.length && result.length < 6) {
    const score = ({ rgb: rgb2, count }) => result.length ? Math.sqrt(count) * Math.min(...result.map((v) => distance(v, rgb2))) : count;
    const best = candidates.reduce((a, b) => score(a) >= score(b) ? a : b);
    result.push(best.rgb);
    candidates.splice(candidates.indexOf(best), 1);
  }
  return result.map((rgb2, i) => ["Photo " + (i + 1), "#" + rgb2.map((c) => c.toString(16).padStart(2, "0")).join("").toUpperCase()]);
}

// cinema/tint.mjs
function fromPhoto(source, p) {
  const c = surface(64, 64).getContext("2d");
  c.drawImage(source, ...area(p), 0, 0, 64, 64);
  return photoPalette(c.getImageData(0, 0, 64, 64).data);
}
function tintFor(mat) {
  const ctx2 = mat.flat.getContext("2d"), [x, y, w, h] = mat.it.plate.band;
  const original2 = mat.color, base = ctx2.getImageData(x, y, w, h), patch = ctx2.createImageData(w, h);
  const peak = Math.max(...channels(original2)), light = channels(cream);
  const side = surface(222, 88), logo2 = side.getContext("2d"), mask = ctx2.getImageData(720, 85, 222, 88);
  for (let i = 0; i < mask.data.length; i += 4) {
    const a = 255 - mask.data[i];
    mask.data.set([...light, a], i);
  }
  logo2.putImageData(mask, 0, 0);
  return (hex) => {
    if (mat.color === hex) return;
    mat.color = hex;
    const dark = reverse(hex);
    mat.wallLogo = dark ? side : null;
    if (hex === original2) {
      ctx2.putImageData(base, x, y);
      return;
    }
    const color = channels(hex), ink2 = dark ? light : [0, 0, 0], src = base.data, dst = patch.data;
    for (let i = 0; i < src.length; i += 4) {
      const a = Math.min(1, Math.max(src[i], src[i + 1], src[i + 2]) / peak);
      for (let j = 0; j < 3; j++) dst[i + j] = color[j] * a + ink2[j] * (1 - a);
      dst[i + 3] = src[i + 3];
    }
    ctx2.putImageData(patch, x, y);
  };
}

// cinema/picker.mjs
var id = (s) => document.getElementById(s);
var storage = "ab.studio.v1.accents.07.";
var byKey = new Map(books.map((b) => [b.key, b]));
var tin3 = byKey.get("tin").colors;
var all = [
  ...tin3.slice(0, 8),
  ...byKey.get("motion").colors.slice(1),
  ...["pastel", "soft", "bright", "deep", "early"].flatMap((k) => byKey.get(k).colors),
  tin3[8],
  ...byKey.get("earth").colors
];
function downloadCSV(favorites) {
  const a = document.createElement("a");
  a.download = "Meadow-Maker-Accent-Colors-07.csv";
  a.href = URL.createObjectURL(new Blob([colorList(favorites)], { type: "text/csv;charset=utf-8" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3e3);
}
function picker(params, onChange, rememberRoute, slot = null) {
  const panel = id("accents"), book = id("book"), chips = id("chips"), hexField = id("hex"), wheel = id("wheel"), hold = id("hold");
  const favorite = id("favorite"), original2 = id("original");
  let photo2, material2, tint, photoColors, selected, preview, frame2, first = true;
  const choices = /* @__PURE__ */ new Map(), favorites = /* @__PURE__ */ new Set();
  const read2 = (key) => {
    try {
      return JSON.parse(localStorage.getItem(storage + key));
    } catch {
      return null;
    }
  };
  function write(key, value) {
    try {
      if (value === void 0) localStorage.removeItem(storage + key);
      else localStorage.setItem(storage + key, JSON.stringify(value));
    } catch {
      id("colorWarning").hidden = false;
    }
  }
  const remembered = read2("favorites");
  if (Array.isArray(remembered)) {
    for (const v of remembered) if (normalize(v)) favorites.add(normalize(v));
  }
  const initial = (p) => slot ? slot.original() : initialFor(p);
  const saved = (p) => {
    if (slot) return slot.read();
    if (!choices.has(p.id)) choices.set(p.id, normalize(read2(p.id)) || initialFor(p));
    return choices.get(p.id);
  };
  const nameFor = (hex) => entries.get(hex)?.name || photoColors.find((c) => c[1] === hex)?.[0] || "Custom";
  const query = () => ({
    ...selected !== saved(photo2) || selected !== initial(photo2) || hold.checked ? { accent: selected.slice(1) } : {},
    ...hold.checked ? { hold: 1 } : {},
    ...book.value === "tin" ? {} : { book: book.value }
  });
  const options = [
    ...books.slice(0, 2),
    { key: "photo", name: "From photo" },
    { key: "favorites", name: "Favorites" },
    { key: "all", name: "All colors", colors: all },
    ...books.slice(2)
  ];
  for (const { name, key, colors } of options) book.add(new Option(name + (colors ? " \xB7 " + colors.length : ""), key));
  book.value = options.some((b) => b.key === params.get("book")) ? params.get("book") : "tin";
  function swatchList() {
    const group = book.value;
    const colors = group === "all" ? all : group === "photo" ? photoColors : group === "favorites" ? [...favorites].map((hex) => [entries.get(hex)?.name || hex, hex]) : byKey.get(group).colors;
    chips.replaceChildren();
    chips.dataset.group = group;
    chips.classList.toggle("many", colors.length > 12);
    chips.classList.toggle("long", colors.length > 24);
    if (!colors.length) {
      const hint = document.createElement("p");
      hint.textContent = "Tap the star beside a color to keep it here.";
      chips.append(hint);
    }
    chips.scrollTop = 0;
    for (const [name, hex] of colors) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.hex = hex;
      b.title = name + " \xB7 " + hex;
      b.setAttribute("aria-label", b.title);
      b.style.backgroundColor = hex;
      b.classList.toggle("dark", reverse(hex));
      b.onclick = () => commit(hex);
      b.onpointermove = (e) => {
        if (e.pointerType === "mouse" && !e.buttons && preview !== hex) display(hex);
      };
      chips.append(b);
    }
  }
  function display(hex) {
    preview = hex;
    id("colorName").textContent = nameFor(hex);
    wheel.value = hex;
    if (document.activeElement !== hexField) hexField.value = hex;
    favorite.textContent = favorites.has(hex) ? "\u2605" : "\u2606";
    favorite.setAttribute("aria-pressed", String(favorites.has(hex)));
    favorite.title = favorites.has(hex) ? "Remove from favorites" : "Add to favorites";
    favorite.setAttribute("aria-label", favorite.title);
    if (selected === hex) {
      const buttons = chips.querySelectorAll("button");
      const current2 = [...buttons].find((b) => b.dataset.hex === selected) || buttons[0];
      for (const b of buttons) {
        b.tabIndex = b === current2 ? 0 : -1;
        b.setAttribute("aria-pressed", String(b.dataset.hex === selected));
      }
    }
    original2.disabled = selected === initial(photo2) && saved(photo2) === selected && !hold.checked;
    id("lettering").textContent = reverse(hex) ? "Cream type" : "Black type";
    if (!frame2 && material2.color !== hex) {
      frame2 = requestAnimationFrame(() => {
        frame2 = 0;
        if (material2.color === preview) return;
        tint(preview);
        onChange();
      });
    }
  }
  function commit(hex) {
    if (!hex) return;
    selected = hex;
    if (slot) slot.write(hex);
    else {
      choices.set(photo2.id, hex);
      write(photo2.id, hex === initial(photo2) ? void 0 : hex);
    }
    display(hex);
    rememberRoute();
  }
  function setPhoto(mat, source, applyTint = tintFor(mat)) {
    cancelAnimationFrame(frame2);
    frame2 = 0;
    photo2 = mat.it.photo;
    material2 = mat;
    tint = applyTint;
    photoColors = fromPhoto(source, photo2);
    if (first) {
      selected = normalize(params.get("accent")) || saved(photo2);
      hold.checked = params.get("hold") === "1";
      if (!params.has("book")) book.value = entries.get(selected)?.key || "tin";
      first = false;
    } else if (!hold.checked) selected = saved(photo2);
    tint(selected);
    swatchList();
    display(selected);
  }
  chips.onpointerleave = () => {
    if (preview !== selected) display(selected);
  };
  chips.onkeydown = (e) => {
    const b = e.target;
    if (!b.dataset.hex) return;
    const buttons = [...chips.children], i = buttons.indexOf(b);
    const vertical2 = e.key === "ArrowUp" || e.key === "ArrowDown";
    let next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: buttons.length - 1 }[e.key];
    if (vertical2) {
      const step = e.key === "ArrowDown" ? 1 : -1;
      const adjacent = buttons.filter((c) => (c.offsetTop - b.offsetTop) * step > 0);
      if (!adjacent.length) return;
      const y = (step > 0 ? adjacent[0] : adjacent.at(-1)).offsetTop;
      const distance = (c) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - b.offsetLeft - b.offsetWidth / 2);
      next = buttons.indexOf(adjacent.filter((c) => c.offsetTop === y).reduce((a, c) => distance(c) < distance(a) ? c : a));
    }
    if (next === void 0) return;
    e.preventDefault();
    if (buttons[next]) {
      buttons[next].focus();
      commit(buttons[next].dataset.hex);
    }
  };
  book.onchange = () => {
    swatchList();
    display(selected);
    rememberRoute();
  };
  hold.onchange = () => {
    if (!hold.checked) selected = saved(photo2);
    display(selected);
    rememberRoute();
  };
  original2.onclick = () => {
    hold.checked = false;
    commit(initial(photo2));
  };
  favorite.onclick = () => {
    if (favorites.has(selected)) favorites.delete(selected);
    else favorites.add(selected);
    write("favorites", [...favorites]);
    if (book.value === "favorites") swatchList();
    display(selected);
  };
  wheel.oninput = () => display(normalize(wheel.value));
  wheel.onchange = () => commit(normalize(wheel.value));
  hexField.onfocus = () => hexField.select();
  hexField.oninput = () => {
    const hex = normalize(hexField.value);
    hexField.removeAttribute("aria-invalid");
    if (hex && hexField.value.trim().length >= 6) commit(hex);
    else if (!hex) hexField.setAttribute("aria-invalid", "true");
  };
  hexField.onblur = () => {
    const hex = normalize(hexField.value);
    if (hex && hex !== selected) commit(hex);
    hexField.value = selected;
    hexField.removeAttribute("aria-invalid");
  };
  hexField.onkeydown = (e) => {
    if (e.key === "Escape") hexField.value = selected;
    if (e.key === "Enter" || e.key === "Escape") hexField.blur();
  };
  id("downloadColors").onclick = () => downloadCSV(favorites);
  panel.hidden = false;
  return {
    setPhoto,
    query,
    record: (p) => ({ ...description(saved(p)), original: initial(p) }),
    summary: () => ({
      study: "Screen colors 07",
      preview: description(selected),
      held: hold.checked,
      palette: book.value,
      favorites: [...favorites].map(description),
      scope: "Badge and solid side. Held previews do not reassign other photos."
    })
  };
}

// tin-family/line.mjs
var startingFrames = { "strawberry-jam": 20, "peach": 112, "triple-citrus": 9, "lime-ade": 10, "wild-maine-blueberry": 109, "blackberry": 7, "sweet-plum": 107, "earl-grey-citrus": 104 };
var familyKey = "ab.studio.v1.family.08";
function framing(photo2, choice, coords2) {
  const { layout, kind, version } = choice;
  const point = coords2.get([photo2.id, layout, kind].join("/")) || defaultPosition(photo2.n, layout);
  return layout === "gallery" ? galleryWindow(photo2, kind, point) : windowFor(photo2, version, kind, point);
}
var valid = (list, v, fallback) => list.includes(v) ? v : fallback;
function makeLine(labels, photos2, draft) {
  if (!photos2.length) throw Error("No available photographs");
  const items = {}, defaults2 = {};
  const saved = draft?.version === 1 ? draft : {};
  const used = new Set(Object.values(startingFrames));
  for (const [key, n] of Object.entries(startingFrames)) {
    const ref = labels.find((it) => it.plate.family === key);
    const photo2 = photos2.find((p) => p.n === n) || photos2.find((p) => !used.has(p.n)) || photos2[0];
    used.add(photo2.n);
    const color = sampleFor(ref.plate, "new")[1];
    const layout = briefFor(photo2.n).lead;
    defaults2[key] = { photo: photo2.id, color, layout, kind: "edge", version: "open" };
    const item = saved.items?.[key];
    items[key] = {
      photo: photos2.find((p) => p.id === item?.photo)?.id || photo2.id,
      color: normalize(item?.color) || color,
      layout: valid(["cinema", "gallery"], item?.layout, layout),
      kind: valid(["edge", "inset", "whole"], item?.kind, "edge"),
      version: valid(["current", "lower", "open"], item?.version, "open")
    };
  }
  const state2 = {
    version: 1,
    items,
    selected: valid(Object.keys(items), saved.selected, "wild-maine-blueberry"),
    view: valid(Object.keys(positions), saved.view, "studio"),
    arrangement: valid(["row", "grid"], saved.arrangement, "row")
  };
  return { defaults: defaults2, state: state2 };
}

// tin-family/view.mjs
var id2 = (key) => document.getElementById(key);
var code = (p) => p.code || num(p.n);
var names = { cinema: "Cinema", gallery: "Gallery" };
var rows = /* @__PURE__ */ new Map();
var photos = /* @__PURE__ */ new Map();
var historyStack = [];
var current = () => state.items[state.selected];
var state;
var defaults;
var coords;
var accents;
var canSave = true;
async function json(path) {
  const response = await fetch(path);
  if (!response.ok) throw Error("Missing " + path);
  return response.json();
}
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function save() {
  try {
    localStorage.setItem(familyKey, JSON.stringify(state));
  } catch {
    canSave = false;
  }
  id2("memory").textContent = canSave ? "Saved in this browser" : "Local storage unavailable";
  if (!canSave) id2("colorWarning").hidden = false;
}
function update(key, patch, record = true) {
  const item = state.items[key];
  if (Object.keys(patch).every((k) => patch[k] === item[k])) return;
  if (record) {
    historyStack.push({ key, item });
    if (historyStack.length > 100) historyStack.shift();
  }
  state.items[key] = { ...item, ...patch };
  save();
}
function activate(group, value) {
  for (const b of id2(group).children) b.setAttribute("aria-pressed", String(b.dataset.key === value));
}
function copy(from, to, full = false) {
  const scale = full ? 1 : Math.min(1, devicePixelRatio * to.clientWidth / from.width, devicePixelRatio * to.clientHeight / from.height);
  if (scale <= 0) return;
  to.width = Math.round(from.width * scale);
  to.height = Math.round(from.height * scale);
  const c = to.getContext("2d");
  c.imageSmoothingQuality = "high";
  c.drawImage(from, 0, 0, to.width, to.height);
}
var previewSize = new ResizeObserver((changes) => {
  for (const { target } of changes) {
    const key = target.parentElement.dataset.key || state.selected;
    copy(rows.get(key).full, target);
  }
});
function render(key) {
  const row2 = rows.get(key), { mat, source } = row2, choice = state.items[key];
  const box = framing(mat.it.photo, choice, coords);
  const lid2 = choice.layout === "gallery" ? topPlate({ ...mat, paintWindow: (c) => c.drawImage(source, ...box.source, ...box.target) }, "gallery") : cinemaLid(mat, source, choice.version, box);
  const wall = bodyPlate(mat, "color");
  const canvas2 = project(mat, lid2, positions[state.view], wall);
  lid2.width = wall.width = 0;
  if (row2.full) row2.full.width = 0;
  row2.full = canvas2;
  copy(canvas2, row2.tile.firstElementChild);
  if (key === state.selected) copy(canvas2, id2("hero").firstElementChild);
}
function mark2() {
  activate("view", state.view);
  activate("arrangement", state.arrangement);
  id2("lineup").dataset.arrangement = state.arrangement;
  for (const [key, { tile }] of rows) {
    const item2 = state.items[key];
    tile.setAttribute("aria-pressed", String(key === state.selected));
    tile.querySelector("small").textContent = names[item2.layout] + " \xB7 " + code(photos.get(item2.photo));
  }
  const row2 = rows.get(state.selected), item = current(), photo2 = photos.get(item.photo);
  const used = [...rows.keys()].filter((k) => k !== state.selected);
  const also = used.filter((k) => state.items[k].photo === photo2.id);
  id2("scope").textContent = also.length ? "Also on " + (also.length === 1 ? rows.get(also[0]).mat.it.name : also.length + " tins") : "Meadow Maker film";
  id2("flavor").textContent = row2.mat.it.name;
  id2("hero").setAttribute("aria-label", "Enlarge " + row2.mat.it.name);
  id2("num").value = photo2.id;
  id2("kind").value = item.kind;
  id2("version").value = item.version;
  id2("version").hidden = item.layout !== "cinema";
  activate("layout", item.layout);
  for (const b of id2("rail").children) {
    b.setAttribute("aria-pressed", String(b.dataset.id === photo2.id));
    b.classList.toggle("used", used.some((k) => state.items[k].photo === b.dataset.id));
  }
  const pending = [...rows.values()].some((r) => r.pending);
  id2("work").setAttribute("aria-busy", String(pending));
  id2("saveMobile").disabled = id2("save").disabled = id2("image").disabled = pending;
  for (const k of ["layout", "version", "kind", "accents", "hero"]) id2(k).inert = !!row2.pending;
  id2("undo").disabled = pending || !historyStack.length;
  id2("reset").disabled = pending || Object.entries(defaults[state.selected]).every(([k, v]) => item[k] === v);
}
function centerPhoto() {
  const rail = id2("rail"), b = rail.querySelector("[aria-pressed=true]");
  if (b && rail.scrollWidth > rail.clientWidth) {
    rail.scrollLeft += b.getBoundingClientRect().left - rail.getBoundingClientRect().left + (b.offsetWidth - rail.clientWidth) / 2;
  }
}
function restore(key) {
  const row2 = rows.get(key), color = state.items[key].color;
  if (row2.mat.color !== color) {
    row2.tint(color);
    render(key);
  }
}
function inspect(center = true) {
  const { mat, source, tint, full } = rows.get(state.selected);
  const before = mat.color;
  accents.setPhoto(mat, source, tint);
  if (before !== mat.color) render(state.selected);
  else copy(full, id2("hero").firstElementChild);
  mark2();
  if (center) centerPhoto();
}
function select(key) {
  restore(state.selected);
  state.selected = key;
  inspect();
  save();
}
async function replace(key, patch, record = true) {
  const row2 = rows.get(key);
  const photo2 = photos.get(patch.photo || state.items[key].photo);
  const request = ++row2.revision;
  row2.pending = true;
  mark2();
  try {
    const source = photo2.id === row2.mat.it.photo.id ? row2.source : await balancedSource(photo2);
    if (request !== row2.revision) return;
    update(key, patch, record);
    row2.mat.it.photo = photo2;
    row2.source = source;
    row2.tint(state.items[key].color);
    render(key);
    if (key === state.selected) inspect(!!patch.photo);
    id2("status").textContent = "";
  } catch (error) {
    id2("status").textContent = "Could not open that photograph. Try another frame.";
    console.error(error);
  } finally {
    if (request === row2.revision) {
      row2.pending = false;
      mark2();
    }
  }
}
function choosePhoto(photo2) {
  replace(state.selected, { photo: photo2 });
}
function makeRail() {
  for (const p of photos.values()) {
    id2("num").add(new Option(p.name.slice(6), p.id));
    const b = document.createElement("button"), img = new Image(), caption = document.createElement("span");
    b.dataset.id = p.id;
    b.dataset.n = p.n;
    b.title = p.name;
    b.setAttribute("aria-label", p.alt ? p.name + ". " + p.alt : p.name);
    img.src = p.url;
    img.alt = p.alt || p.name;
    caption.textContent = code(p);
    b.append(img, caption);
    b.onclick = () => choosePhoto(p.id);
    id2("rail").append(b);
  }
  id2("num").onchange = () => choosePhoto(id2("num").value);
  id2("about").textContent = "The filmstrip contains " + photos.size + " photographs from my Meadow Maker collection. A white dot marks a photograph used on another tin.";
}
async function prepare(key, label2) {
  const choice = state.items[key], photo2 = photos.get(choice.photo);
  const it = { ...label2, photo: photo2 }, color = defaults[key].color, flat = surface(1, 1);
  const [source] = await Promise.all([balancedSource(photo2), draw(
    flat,
    it,
    { face: "flat", ground: "cream", palette: "both", badgeInk: color },
    true
  )]);
  const mat = material(flat, it, color), tint = tintFor(mat);
  tint(choice.color);
  const tile = document.createElement("button"), name = document.createElement("strong");
  tile.dataset.key = key;
  name.textContent = it.name;
  tile.append(surface(1, 1), name, document.createElement("small"));
  tile.onclick = () => select(key);
  return { mat, tint, source, tile, revision: 0 };
}
function download(blob, filename) {
  const a = document.createElement("a");
  a.download = filename;
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
}
function exportChoices() {
  const records = [...rows].map(([key, { mat }]) => {
    const item = state.items[key], p = mat.it.photo;
    return {
      family: key,
      name: mat.it.name,
      photo: {
        id: p.id,
        code: code(p),
        name: p.name,
        collection: "Meadow Maker"
      },
      accent: description(item.color),
      layout: item.layout,
      kind: item.kind,
      geometry: framing(p, item, coords),
      cinemaSpacing: item.version
    };
  });
  const data = { study: "Meadow Maker \xB7 Tin family 08", approved: false, state, records };
  download(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), "Meadow-Maker-Tin-Family-08.json");
}
async function exportImage() {
  await document.fonts.ready;
  const cols = state.arrangement === "grid" ? 4 : 8, size = cols === 4 ? 770 : 610, h = size + 66;
  const board = surface(size * cols + 96, 172 + h * (8 / cols)), c = board.getContext("2d");
  c.fillStyle = "#F6F5F1";
  c.fillRect(0, 0, board.width, board.height);
  c.fillStyle = "#162622";
  c.font = "700 67px Archivo,sans-serif";
  c.fillText("Meadow Maker", 70, 94);
  c.textAlign = "right";
  c.font = "32px Geist,sans-serif";
  c.fillText("Tin family   \xB7   " + positions[state.view] + "\xB0   \xB7   Design study", board.width - 72, 89);
  c.textAlign = "center";
  let i = 0;
  for (const [key, row2] of rows) {
    restore(key);
    const { full, mat } = row2;
    const item = state.items[key], x = 48 + i % cols * size, y = 120 + Math.floor(i / cols) * h;
    c.drawImage(full, x, y, size, size * 1140 / 1152);
    c.font = "600 36px Geist,sans-serif";
    c.fillStyle = "#162622";
    c.fillText(mat.it.name, x + size / 2, y + size + 3);
    c.font = "30px Geist,sans-serif";
    c.fillStyle = "#50615A";
    c.fillText(names[item.layout] + "   /   " + code(mat.it.photo) + "   /   " + item.color, x + size / 2, y + size + 46);
    i++;
  }
  board.toBlob((blob) => {
    board.width = 0;
    if (blob) download(blob, "Meadow-Maker-Family-" + state.view + ".png");
    else id2("status").textContent = "Could not save the image. Try the grid view.";
  });
}
function controls() {
  accents = picker(new URLSearchParams(), () => render(state.selected), mark2, {
    original: () => defaults[state.selected].color,
    read: () => current().color,
    write: (color) => update(state.selected, { color })
  });
  for (const k of ["view", "arrangement", "layout"]) for (const b of id2(k).children) b.onclick = () => {
    if (k === "layout") return replace(state.selected, { layout: b.dataset.key });
    state[k] = b.dataset.key;
    if (k === "view") for (const key of rows.keys()) render(key);
    save();
    mark2();
  };
  for (const k of ["version", "kind"]) id2(k).onchange = () => replace(state.selected, { [k]: id2(k).value });
  id2("undo").onclick = () => {
    const { key, item } = historyStack.pop();
    select(key);
    replace(key, item, false);
  };
  id2("reset").onclick = () => replace(state.selected, defaults[state.selected]);
  id2("hero").onclick = () => {
    copy(rows.get(state.selected).full, id2("closeup").querySelector("canvas"), true);
    id2("heading").textContent = id2("flavor").textContent;
    id2("closeup").showModal();
  };
  id2("done").onclick = () => id2("closeup").close();
  id2("image").onclick = exportImage;
  id2("saveMobile").onclick = id2("save").onclick = exportChoices;
  window.addEventListener("resize", centerPhoto);
}
async function load() {
  const params = new URLSearchParams(location.search);
  const [plates, list] = await Promise.all(["plates", "photos"].map((k) => json("/portfolio-studio-assets/data/" + k + ".json")));
  const labels = plates.map((plate) => ({ plate, name: familyNames[plate.family] }));
  for (const p of list) photos.set(p.id, p);
  coords = /* @__PURE__ */ new Map();
  const line = makeLine(labels, list, read(familyKey));
  state = line.state;
  defaults = line.defaults;
  const flavor2 = params.get("flavor");
  if (flavor2 && Object.hasOwn(state.items, flavor2)) state.selected = flavor2;
  const keys = Object.keys(state.items);
  const prepared = await Promise.all(keys.map((key) => prepare(key, labels.find((i) => i.plate.family === key))));
  keys.forEach((key, i) => {
    rows.set(key, prepared[i]);
    id2("lineup").append(prepared[i].tile);
    render(key);
    previewSize.observe(prepared[i].tile.firstElementChild);
  });
  previewSize.observe(id2("hero").firstElementChild);
  controls();
  makeRail();
  id2("status").textContent = "";
  id2("work").hidden = false;
  inspect();
  id2("memory").textContent = read(familyKey) ? "Saved in this browser" : "Local edits only";
}
load().catch((error) => {
  console.error(error);
  id2("status").textContent = "Could not open this study. Reload to try again.";
});
