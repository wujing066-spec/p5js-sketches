const W = 750;
const H = 1000;
const DURATION = 18;
const READY = 7.45;
const SEND_AT = 8.5;
const RIM = 573;
const FLOWER_Y = 705;
const BIRD_SCALE = 1.28;
const ENVELOPE_OFFSET_Y = 80;
const ENVELOPE_X = 375;
const ENVELOPE_Y = 825;
const ENVELOPE_SCALE_X = 1.19;
const ENVELOPE_SCALE_Y = 1.10;
const manual = new URLSearchParams(location.search).has('render');
if (manual) document.documentElement.dataset.render = '';

const tone = {
  cream: '#fff7de', sheet: '#fff9e6', edge: '#bca88b',
  olive: ['#536d40', '#739852', '#9bb963', '#557f59'],
  coral: ['#a83f63', '#c34e74', '#e2728e', '#f1aa9c'],
  peach: ['#b76a61', '#e8917a', '#f4b093', '#f8d2a2'],
  lilac: ['#5b6399', '#8384bf', '#a09fd4', '#d3cae8'],
  gold: ['#a37439', '#d39b43', '#ebbb67', '#f9df99'],
  blue: ['#427294', '#609cb4', '#87c4d1', '#b2d9e4'],
  bird: ['#ffffff', '#f9fcff', '#e4f2fb', '#f4f8ff'],
  backWing: ['#e5f4ff', '#f1f8ff', '#d7ecfa', '#f5faff'],
  frontWing: ['#ffffff', '#f7fcff', '#e2f2fc', '#ffffff']
};
const face = 'Consolas, "Courier New", monospace';
const envelopeFrontShape =
  'M125 573 L361 704 Q375 712 389 704 L625 573 V800 Q625 820 608 820 H142 Q125 820 125 800 Z';
const envelopeTransform = new DOMMatrix([
  ENVELOPE_SCALE_X, 0, 0, ENVELOPE_SCALE_Y,
  ENVELOPE_X * (1 - ENVELOPE_SCALE_X),
  ENVELOPE_Y * (1 - ENVELOPE_SCALE_Y) + ENVELOPE_OFFSET_Y
]);
const aboveEnvelope = new Path2D('M-300 -300 H1100 V1300 H-300 Z');
aboveEnvelope.addPath(new Path2D(envelopeFrontShape), envelopeTransform);
const envelopeCode = [
  'const letter = new Envelope();  const sky = color(138, 199, 230);',
  'let petals = [];  let wing = 0;  let spring = true;',
  'function openEnvelope() {  lid.angle = lerp(0, PI, time);  }',
  'petals.forEach(petal => {  petal.grow(time);  petal.draw();  });',
  'function mousePressed() {  swallow.fly(width / 2, height / 3);  }',
  'if (swallow.over(letter)) {  flower.release();  }',
  'const drift = (x, t) => x + sin(t) * breeze;  flower.y += gravity;',
  'drawLetter(sky, paper, petals);  drawSwallow(x, y, wing);'
];
const shoots = [
  // base X, base Y, lean, height, bloom radius, color, delay, petal count
  [163, 634, -26, 99, 10, 'lilac', .18, 5],
  [194, 653, 5, 143, 11, 'gold', .43, 6],
  [219, 667, -22, 102, 14, 'peach', .1, 5],
  [250, 686, 10, 170, 17, 'blue', .67, 5],
  [280, 700, -25, 91, 11, 'gold', .37, 7],
  [302, 702, 16, 143, 13, 'lilac', .85, 5],
  [339, 718, -4, 97, 12, 'peach', .57, 5],
  [419, 710, 14, 170, 13, 'gold', .48, 6],
  [444, 703, 33, 119, 15, 'blue', .84, 6],
  [477, 688, 24, 178, 17, 'peach', .25, 5],
  [506, 665, -11, 84, 10, 'lilac', .69, 5],
  [537, 654, 8, 153, 15, 'gold', .38, 5],
  [555, 636, 31, 167, 13, 'lilac', .76, 5],
  [585, 617, -9, 79, 12, 'blue', .56, 5],
  [608, 607, 12, 98, 9, 'peach', .97, 5]
];

function seeded(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const clamp = t => Math.min(1, Math.max(0, t));
const ease = t => { const n = clamp(t); return n * n * (3 - 2 * n); };
const lerp = (a, b, t) => a + (b - a) * t;

function fillPath(ctx, d, paint) {
  ctx.fillStyle = paint;
  ctx.fill(new Path2D(d));
}

function glyph(ctx, character, x, y, color, size) {
  ctx.font = 'bold ' + size + 'px ' + face;
  ctx.fillStyle = color;
  ctx.fillText(character, x, y);
}

function texture(kind) {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  const rand = seeded(kind === 'sky' ? 119 : 147);
  const image = ctx.createImageData(W, H);
  const { data } = image;
  for (let y = 0; y < H; y++) {
    const t = y / H;
    for (let x = 0; x < W; x++) {
      const index = (y * W + x) * 4;
      if (kind === 'grain') {
        const light = rand() > .45;
        const special = rand() < .027;
        data[index] = light ? 255 : 47;
        data[index + 1] = light ? 247 : 52;
        data[index + 2] = light ? 221 : 57;
        data[index + 3] = rand() * (special ? 32 : 12);
      } else {
        const glow = Math.max(0, 15 - Math.hypot((x - 412) * .048, (y - 471) * .038));
        const noise = 9 * (rand() - .5);
        data[index] = 116 + 45 * t + glow + noise;
        data[index + 1] = 187 + 22 * t + glow * .66 + noise;
        data[index + 2] = 225 + 11 * t + glow * .36 + noise;
        data[index + 3] = 255;
      }
    }
  }
  ctx.putImageData(image, 0, 0);
  return cv;
}

function drawCloud(ctx, x, y, scale, seed) {
  const rand = seeded(seed);
  const letters = 'oC.+:O ';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (let i = 0; i < 270; i++) {
    const dx = (rand() - .5) * 270;
    const dy = (rand() - .5) * 42;
    const drift = Math.sin(dx * .026) * 9 + dx * .045;
    const weight = Math.max(0, 1 - (dx / 135) ** 2 - ((dy - drift) / 21) ** 2);
    if (rand() > weight) continue;
    ctx.globalAlpha = weight * (.18 + rand() * .36);
    glyph(ctx, letters[(rand() * letters.length) | 0], dx, dy, '#effbfb', 4 + rand() * 6);
  }
  ctx.restore();
}

// Pre-render each bird part locally so overlapping wings can animate independently.
function birdParts() {
  const layers = [
    ['M-26 5 C-31 -7 -21 -17 -10 -14 C1 -12 9 -4 22 2 C43 1 63 -6 85 -26 L71 -2 L43 11 L80 19 L95 32 C66 21 50 24 26 19 C9 27 -9 24 -19 16 Z',
      [-32, -33, 97, 34], 5.6, tone.bird, 'const fly(){}=>', 443],
    ['M4 11 C18 -3 29 -25 58 -42 C63 -46 76 -55 80 -66 C84 -40 76 -29 65 -18 L69 -21 C59 1 34 17 4 11 Z',
      [0, -70, 83, 20], 5.2, tone.backWing, 'wing(){}=>', 546],
    ['M-3 9 C5 -13 35 -16 51 -35 C61 -48 66 -61 66 -80 C76 -67 77 -49 73 -40 C86 -53 89 -61 91 -72 C94 -48 87 -28 72 -16 C59 1 35 23 -3 9 Z',
      [-8, -81, 97, 24], 5.3, tone.frontWing, 'sin(t){}=>', 648]
  ];
  return layers.map(part => {
    const cx = 132, cy = 105;
    const placed = document.createElement('canvas');
    placed.width = 252;
    placed.height = 158;
    const pad = placed.getContext('2d');
    pad.textAlign = 'center';
    pad.textBaseline = 'middle';
    const [d, bounds, step, colors, letters, seed] = part;
    const rand = seeded(seed);
    const path = new Path2D(d);
    pad.fillStyle = colors[2] + '25';
    pad.translate(cx, cy);
    pad.fill(path);
    pad.resetTransform();
    const [x0, y0, x1, y1] = bounds;
    for (let y = y0; y <= y1; y += step) {
      for (let x = x0; x <= x1; x += step * .86) {
        const px = x + (rand() - .5) * step * .61;
        const py = y + (rand() - .5) * step * .55;
        if (!pad.isPointInPath(path, px, py) || rand() < .027) continue;
        glyph(pad, letters[(rand() * letters.length) | 0], cx + px, cy + py,
          colors[(rand() * colors.length) | 0], step * (1.23 + rand() * .6));
      }
    }
    return { image: placed, cx, cy };
  });
}

function bloom(ctx, x, y, r, palette, petals, phase, open = 1) {
  if (open <= .01) return;
  const seq = 'oae*+()';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(phase);
  ctx.scale(open, open);
  for (let i = 0; i < petals; i++) {
    ctx.rotate(2 * Math.PI / petals);
    ctx.beginPath();
    ctx.ellipse(0, -r * .59, r * .29, r * .46, 0, 0, 2 * Math.PI);
    ctx.fillStyle = palette[2] + '4d';
    ctx.fill();
    glyph(ctx, seq[i % seq.length], 0, -r * .67, palette[i % 2], r * .94);
    glyph(ctx, seq[(i + 1) % seq.length], -r * .16, -r * .78, palette[2], r * .55);
    glyph(ctx, seq[(i + 3) % seq.length], r * .16, -r * .42, palette[1], r * .47);
    if (r > 11) glyph(ctx, ':', r * .14, -r * .94, palette[0], r * .37);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * .23, 0, 2 * Math.PI);
  ctx.fillStyle = '#ffd77e';
  ctx.fill();
  glyph(ctx, '*', 0, 1, '#8c693e', r * .45);
  ctx.restore();
}

function leaf(ctx, x, y, length, angle, color, phase) {
  if (length < 3) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  fillPath(ctx, 'M0 0 Q' + length * .49 + ' ' + (-length * .52) + ' ' + length + ' 0 Q' +
    length * .54 + ' ' + length * .35 + ' 0 0 Z', color + '69');
  const signs = '<v()>/';
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const fan = Math.sin(t * Math.PI);
    glyph(ctx, signs[(i + phase) % signs.length], t * length, -length * .17 * fan,
      '#50673c', 5 + fan * length * .19);
    glyph(ctx, signs[(i + 3) % signs.length], t * length, length * .09 * fan,
      tone.olive[(phase + 2) % 4], 4.5 + fan * length * .1);
  }
  ctx.restore();
}

function plant(ctx, item, index, clock, breeze) {
  const [baseX, baseY, lean, height, r, palette, delay, petals] = item;
  const elapsed = clock - 3.85 - delay;
  const rise = ease(elapsed / 2.42);
  if (rise <= .005) return;
  const sway = (Math.sin(clock * 1.13 + index * .9) * 2.4 + breeze * Math.sin(index * .5 + clock * 10) * 7) * rise;
  const bend = lean + sway;
  const x = t => baseX + bend * t ** 1.43;
  const y = t => baseY - height * t;
  const stem = tone.olive[(index + 1) % 4];
  ctx.strokeStyle = stem + '76';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.quadraticCurveTo(baseX + bend * rise * .28, baseY - height * rise * .53, x(rise), y(rise));
  ctx.stroke();
  for (let k = 0; k < rise; k += 6.7 / height) {
    glyph(ctx, k * height % 5 > 2 ? '/' : 'l', x(k), y(k), stem, 7.9);
  }
  for (const [t, side] of [[.35, -1], [.55, 1], [.71, index % 2 ? 1 : -1]]) {
    const sign = side * (index % 2 ? -1 : 1);
    const scale = ease((rise - t) / .26);
    leaf(ctx, x(t), y(t), (24 + (index * 13) % 27) * scale,
      sign > 0 ? -.71 : Math.PI + .63, tone.olive[(index + (sign > 0 ? 1 : 2)) % 4], index);
  }
  bloom(ctx, x(rise), y(rise), r, tone[palette], petals, index * .9, ease((elapsed - 1.36) / 1.17));
}

function deliveredFlower(ctx, x, y, rotation, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#67874c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-7, 32, 8, 70);
  ctx.stroke();
  for (let i = 1; i < 13; i++) {
    const t = i / 13;
    glyph(ctx, i % 3 ? 'l' : '/', -14 * t + 22 * t * t, t * 71, tone.olive[i % 4], 8);
  }
  leaf(ctx, -1, 32, 26, -.61, '#648c4f', 3);
  leaf(ctx, 1, 47, 21, 3.7, '#789c5d', 6);
  bloom(ctx, 0, 0, 24, tone.coral, 7, -.1);
  ctx.restore();
}

function envelopeType(ctx, shape, y0, y1, opacity, offset = 0) {
  ctx.save();
  ctx.clip(new Path2D(shape));
  ctx.fillStyle = '#ebf7ff16';
  ctx.fillRect(105, y0, 550, y1 - y0 + 12);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 11.4px ' + face;
  const rand = seeded(941 + offset);
  for (let row = 0, y = y0 + 6; y < y1; row++, y += 10.5) {
    const line = envelopeCode[(row + offset) % envelopeCode.length];
    const fragment = ((row * 11 + offset * 3) % line.length);
    const text = line.slice(fragment) + '  ' + line + '  ' + line;
    ctx.fillStyle = row % 5 === 0 ? '#ffffff' : '#fffdf4';
    ctx.globalAlpha = opacity * (.84 + rand() * .16);
    ctx.fillText(text, 107 + (row % 2) * 3.45, y);
  }
  ctx.restore();
}

function foldType(ctx, points) {
  const characters = ' .:+=<>/{} ';
  ctx.save();
  ctx.globalAlpha = .94;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const length = Math.hypot(bx - ax, by - ay);
    for (let distance = 0; distance < length; distance += 5.1) {
      const t = distance / length;
      glyph(ctx, characters[(Math.round(distance / 5.1) + i * 3) % characters.length],
        lerp(ax, bx, t), lerp(ay, by, t), '#ffffff', 8.3);
    }
  }
  ctx.restore();
}

function envelopeBack(ctx, turn) {
  if (turn < .5) return;
  const t = ease((turn - .5) * 2);
  const tip = lerp(RIM - 3, 373, t);
  envelopeType(ctx, 'M125 573 L345 ' + (tip + 12) + ' Q374 ' + (tip - 10) + ' 402 ' + (tip + 12) +
    ' L625 573 L374 721 Z', tip, 723, .63, 3);
  foldType(ctx, [[126, 573], [348, tip + 11], [375, tip], [402, tip + 11], [625, 573]]);
}

function envelopeFront(ctx, turn) {
  let flap;
  let tip;
  let lowerControl;
  if (turn < .5) {
    const t = turn * 2;
    tip = lerp(729, 573, t);
    lowerControl = Math.max(1.6, (1 - t) * 13);
    flap = 'M125 573 H625 L389 ' + (tip - lowerControl) + ' Q375 ' + (tip + lowerControl) + ' 361 ' +
      (tip - lowerControl) + ' Z';
  }
  ctx.save();
  if (flap) ctx.clip(new Path2D('M-300 -300 H1100 V1300 H-300 Z ' + flap), 'evenodd');
  envelopeType(ctx, 'M126 582 L327 693 L138 813 L126 801 Z', 579, 813, .86, 1);
  envelopeType(ctx, 'M624 582 L423 693 L612 813 L624 801 Z', 581, 813, .86, 5);
  envelopeType(ctx,
    'M139 818 L331 696 L363 713 Q375 721 389 713 L419 696 L611 818 Q602 820 590 820 H153 Z',
    686, 821, 1, 4);
  foldType(ctx, [[125, 575], [364, 706], [375, 710], [388, 706], [623, 575], [625, 807], [615, 820],
    [135, 820], [125, 808], [125, 575]]);
  foldType(ctx, [[135, 812], [332, 690]]);
  foldType(ctx, [[419, 690], [615, 812]]);
  ctx.restore();
  if (!flap) return;
  envelopeType(ctx, flap, 570, tip + 12, .9, 2);
  foldType(ctx, [[125, 573], [625, 573], [389, tip - lowerControl], [375, tip], [361, tip - lowerControl], [125, 573]]);
}

function envelopeShadow(ctx) {
  ctx.save();
  ctx.translate(377, 821);
  ctx.scale(1, .17);
  const shadow = ctx.createRadialGradient(0, 0, 49, 0, 0, 270);
  shadow.addColorStop(0, '#416c8c48');
  shadow.addColorStop(.71, '#416c8c28');
  shadow.addColorStop(1, '#416c8c00');
  ctx.fillStyle = shadow;
  ctx.fillRect(-270, -270, 540, 540);
  ctx.restore();
}

function birdPosition(t) {
  if (t < 2.7) {
    const u = clamp(t / 2.7);
    return { x: lerp(814, 419, u), y: lerp(225, 342, u) + Math.sin(u * Math.PI) * 21,
      tilt: -.19 + u * .22 + Math.sin(t * 5) * .024 };
  }
  const u = clamp((t - 2.7) / 2.9);
  return { x: lerp(419, -174, u), y: lerp(342, 183, u) + Math.sin(u * Math.PI) * 32,
    tilt: .03 + u * .32 + Math.sin(t * 5) * .024 };
}

function drawBird(ctx, x, y, tilt, t, parts) {
  const beat = Math.sin(t * 13 - 1.1);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(BIRD_SCALE, BIRD_SCALE);
  const part = (index, spin, scaleY) => {
    ctx.save();
    ctx.rotate(spin);
    ctx.scale(1, scaleY);
    const { image, cx, cy } = parts[index];
    ctx.drawImage(image, -cx, -cy);
    ctx.restore();
  };
  part(1, .24 + beat * .22, .74 + beat * .21);
  part(0, 0, 1);
  part(2, .17 + beat * .42, .8 + beat * .24);
  glyph(ctx, '<', -30, 3, '#ffffff', 12);
  glyph(ctx, '·', -20, -4, '#36586a', 16);
  glyph(ctx, '.', -19, -6, '#ffffff', 8);
  ctx.restore();
}

function carriedFlower(t) {
  const bird = birdPosition(t);
  const angle = Math.PI + .38 + Math.sin(t * 6) * .11;
  const beakX = bird.x + BIRD_SCALE * (-34 * Math.cos(bird.tilt) - 5 * Math.sin(bird.tilt));
  const beakY = bird.y + BIRD_SCALE * (-34 * Math.sin(bird.tilt) + 5 * Math.cos(bird.tilt));
  return { x: beakX - .81 * (8 * Math.cos(angle) - 70 * Math.sin(angle)),
    y: beakY - .81 * (8 * Math.sin(angle) + 70 * Math.cos(angle)), rotation: angle, scale: .81 };
}

function flowerPosition(t) {
  const release = 2.7;
  if (t < release) return carriedFlower(t);
  const initial = carriedFlower(release);
  const u = clamp((t - release) / 3.85);
  const wobble = Math.sin(u * Math.PI);
  return { x: lerp(initial.x, 386, u) - 32 * Math.sin(u * Math.PI * 2) * wobble,
    y: lerp(initial.y, FLOWER_Y, u ** 1.28) - 5 * Math.sin(u * 8) * wobble,
    rotation: lerp(initial.rotation - Math.PI * 2, -.18, ease(u)) + Math.sin(u * Math.PI * 2) * .27 * wobble,
    scale: lerp(.81, 1, ease(u)) };
}

new p5(p => {
  let sky, grain, ctx, parts, clouds;
  let clock = 0;
  let launch = Infinity;
  let automatic = false;
  let queued = false;
  let last = 0;

  function reset(demo) {
    clock = 0;
    launch = demo ? SEND_AT : Infinity;
    automatic = demo;
    queued = false;
    last = performance.now();
    paint();
  }

  function requestSwallow() {
    if (Number.isFinite(launch)) return;
    if (clock < READY) queued = true;
    else launch = clock;
  }

  function paint() {
    const t = clock - launch;
    const open = ease((clock - 1.25) / 3.05);
    ctx.drawImage(sky, 0, 0);
    ctx.drawImage(clouds, 0, 0);
    ctx.save();
    ctx.transform(envelopeTransform.a, 0, 0, envelopeTransform.d, envelopeTransform.e, envelopeTransform.f);
    envelopeShadow(ctx);
    envelopeBack(ctx, open);
    const impact = t - 6.55;
    const breeze = impact < 0 ? 0 : Math.exp(-4 * impact);
    ctx.save();
    ctx.clip(new Path2D('M-300 -300 H1100 V1300 H-300 Z ' + envelopeFrontShape), 'evenodd');
    for (const [index, item] of shoots.entries()) plant(ctx, item, index, clock, breeze);
    ctx.restore();
    envelopeFront(ctx, open);
    ctx.restore();
    if (t >= 0 && t < 2.7) {
      const flower = flowerPosition(t);
      deliveredFlower(ctx, flower.x, flower.y, flower.rotation, flower.scale);
    }
    if (t >= 2.7) {
      const flower = flowerPosition(t);
      ctx.save();
      ctx.clip(aboveEnvelope, 'evenodd');
      deliveredFlower(ctx, flower.x, flower.y, flower.rotation + breeze * .1 * Math.sin(impact * 14), flower.scale);
      ctx.restore();
    }
    if (t >= 0 && t < 5.6) {
      const bird = birdPosition(t);
      drawBird(ctx, bird.x, bird.y, bird.tilt, t, parts);
    }
    ctx.drawImage(grain, 0, 0);
  }

  p.setup = () => {
    p.pixelDensity(1);
    const canvas = p.createCanvas(W, H).parent('stage').elt;
    ctx = p.drawingContext;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    sky = texture('sky');
    grain = texture('grain');
    parts = birdParts();
    clouds = document.createElement('canvas');
    clouds.width = W;
    clouds.height = H;
    const c = clouds.getContext('2d');
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    drawCloud(c, 121, 251, 1.16, 311);
    drawCloud(c, 617, 166, .81, 517);
    drawCloud(c, 693, 465, .62, 612);
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', '燕子来信。信封打开后，点击或按回车让燕子送来一朵花。');
    canvas.addEventListener('pointerup', requestSwallow);
    canvas.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        requestSwallow();
      }
    });
    document.querySelector('#play').addEventListener('click', () => reset(true));
    document.querySelector('#reset').addEventListener('click', () => reset(false));
    reset(false);
    if (manual) {
      p.noLoop();
      window.renderSpring = {
        seconds: DURATION,
        frame(frame) {
          clock = frame / 30;
          launch = SEND_AT;
          paint();
        }
      };
    }
  };

  p.draw = () => {
    if (manual) return;
    const now = performance.now();
    if (!automatic || clock < DURATION) clock += Math.min((now - last) / 1000, .07);
    last = now;
    if (queued && clock >= READY) {
      launch = clock;
      queued = false;
    }
    paint();
  };
});
