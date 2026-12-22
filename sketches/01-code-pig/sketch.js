// Dependencies are bundled into the finished HTML for offline use.
const W = 750;
const H = 1000;
const FLOOR = 944;
const PAPER = '#efeadd';
const INK = '#22241b';
const CODE_COLORS = ['#22241b', '#343a24', '#4f5835', '#667047'];
const revealDuration = 0.59;
const STEP = 1000 / 120;
const LOGO = new Path2D('M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z');
const bodyPath = new Path2D(
  'M64 429 L85 442 L123 427 L145 359 L119 350 L106 288 L169 327 ' +
  'L235 299 L584 268 L642 314 L651 429 L639 469 L601 511 L596 594 ' +
  'L573 594 L558 531 L531 536 L509 600 L483 600 L478 535 L315 544 ' +
  'L295 606 L264 610 L257 547 L238 551 L189 614 L158 614 L171 540 ' +
  'L148 534 L110 507 L69 493 Z ' +
  'M172 402 C174 423 186 424 195 406 C193 431 174 439 171 415 Z ' +
  'M177 343 L231 321 L221 366 L188 375 Z'
);
const tailPath = new Path2D(
  'M646 380 C670 389 697 378 704 359 C713 332 689 329 682 340 ' +
  'C670 357 692 371 706 350 C724 323 709 304 687 300'
);
const scriptRows = [
  '// A shape can be made of anything.',
  'const gravity = 0.92;',
  'const ink = "#22241b";',
  'let fragments = [];',
  '',
  'function setup() {',
  '  createCanvas(450, 600);',
  '  textFont("monospace");',
  '}',
  '',
  'function draw() {',
  '  for (const piece of fragments) {',
  '    piece.vy += gravity;',
  '    piece.x += piece.vx;',
  '    piece.y += piece.vy;',
  '    if (piece.y >= floorY) {',
  '      piece.y = floorY;',
  '      piece.vy *= -0.24;',
  '    }',
  '    text(piece.code, piece.x, piece.y);',
  '  }',
  '}',
  '',
  'function mouseMoved() {',
  '  const reach = dist(mouseX, mouseY, x, y);',
  '  return reach < radius;',
  '}',
  '',
  'const outline = [];',
  'let trace = 0;',
  'const release = () => true;',
  'if (released) fragments.push(piece);',
  'fragments.forEach(piece => piece.fall());',
  '// The outline remembers the gesture.'
];
const filler = '{}();=>[]+- 0.618 / x += y;  () => {}  let ';
const manual = new URLSearchParams(location.search).has('render');
const { Engine, Bodies, Composite, Body, Sleeping } = Matter;
const hint = document.querySelector('#hint');
const demoButton = document.querySelector('#demo');
if (manual) document.documentElement.dataset.render = '';

function seeded(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function pointOnSegmentDistanceSquared(px, py, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const span = dx * dx + dy * dy;
  const t = span ? Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / span)) : 0;
  return (px - a.x - dx * t) ** 2 + (py - a.y - dy * t) ** 2;
}

function layer() {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  return canvas.getContext('2d');
}

function makePaper() {
  const ctx = layer();
  const rand = seeded(51427);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  const pixels = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const tone = (rand() - 0.53) * 9 - (rand() < .025 ? 9 * rand() : 0);
    for (let c = 0; c < 3; c++) pixels.data[i + c] += tone;
  }
  ctx.putImageData(pixels, 0, 0);
  const light = ctx.createRadialGradient(340, 390, 120, 340, 400, 660);
  light.addColorStop(0, '#fff9e317');
  light.addColorStop(1, '#554b2514');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, W, H);
  return ctx.canvas;
}

function makePrint() {
  const ctx = layer();
  ctx.lineWidth = 9.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.fillStyle = ctx.strokeStyle = INK;
  ctx.fill(bodyPath, 'evenodd');
  ctx.stroke(tailPath);
  const pixels = ctx.getImageData(0, 0, W, H);
  const rand = seeded(109);
  for (let y = 264; y < 618; y++) {
    for (let x = 62; x < 725; x++) {
      const i = (y * W + x) * 4;
      if (!pixels.data[i + 3]) continue;
      const tone = (rand() - .43) * 18 + Math.sin(y / 38 + Math.sin(x / 91)) * 3;
      const wear = rand() < .019 ? rand() * 61 : 0;
      for (let c = 0; c < 3; c++) pixels.data[i + c] += tone + wear;
      pixels.data[i + 3] *= 1 - wear / 220;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.save();
  ctx.clip(bodyPath, 'evenodd');
  for (let n = 0; n < 510; n++) {
    const x = rand() * 606 + 63;
    const y = rand() * 340 + 275;
    ctx.fillStyle = rand() < .7 ? '#f5e6b218' : '#090c0a35';
    ctx.fillRect(x, y, .3 + rand(), 2 + rand() ** 3 * 34);
  }
  ctx.restore();
  return ctx.canvas;
}

function makeTiles(ctx) {
  const rand = seeded(1042);
  const tiles = [];
  const dx = 7.83;
  const dy = 10.8;
  ctx.lineWidth = 11;
  function add(text, firstX, y, index, fine = false) {
    const offset = (text.length - 1) * dx / 2;
    tiles.push({
      text, x: firstX + offset, y, color: CODE_COLORS[index], fine,
      width: Math.max(6, text.length * dx - .85), body: null, delay: rand() * .18
    });
  }
  for (let row = 0; row < 34; row++) {
    const y = 270 + row * dy;
    const words = scriptRows[row];
    const start = 17 + Math.round((row - 14) ** 2 / 115);
    const prefix = (filler + filler).slice(row % 18, row % 18 + start);
    const suffix = filler.repeat(3).slice((row * 11) % 34);
    const line = prefix + words + '  ' + suffix;
    let token = '';
    let firstX = 0;
    let color = 0;
    for (let col = 0; col <= 77; col++) {
      const x = 65 + col * dx;
      const inside = col < 77 && ctx.isPointInPath(bodyPath, x, y, 'evenodd');
      const character = inside ? line[col] : ' ';
      const nextColor = col < start || col >= start + words.length ? (row % 5 === 0 ? 3 : 1) :
        (words.startsWith('//') || /[0-9]/.test(character) ? 2 : 0);
      if (token && (character === ' ' || token.length === 4 || color !== nextColor)) {
        add(token, firstX, y, color);
        token = '';
      }
      if (character === ' ') continue;
      if (!token) {
        firstX = x;
        color = nextColor;
      }
      token += character;
    }
  }
  // Sample the narrow coil more finely so the tail survives the switch to type.
  const signs = '+:;=01';
  for (let row = 0; row < 14; row++) {
    for (let col = 0; col < 15; col++) {
      const x = 643 + col * 5.45;
      const y = 298 + row * 7;
      if (!ctx.isPointInPath(bodyPath, x, y, 'evenodd') && ctx.isPointInStroke(tailPath, x, y)) {
        add(signs[(row + col * 3) % signs.length], x, y, (row + col) % 3, true);
      }
    }
  }
  return tiles;
}

function ease(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

const demoRoute = [
  [0.0, 711, 687], [0.4, 641, 590], [1.1, 369, 443], [1.9, 369, 443],
  [2.5, 318, 318], [2.88, 323, 326], [3.14, 349, 365],
  [3.53, 399, 442], [3.86, 447, 514], [4.15, 476, 568],
  [4.62, 691, 579], [5.05, 716, 394], [5.38, 709, 363],
  [5.75, 686, 340], [6.0, 705, 303], [6.45, 726, 258],
  [7.25, 770, 222], [9.5, 800, 210]
];

function demoPosition(time) {
  for (let i = 1; i < demoRoute.length; i++) {
    const [end, x, y] = demoRoute[i];
    if (time <= end) {
      const [start, fromX, fromY] = demoRoute[i - 1];
      const t = ease((time - start) / (end - start));
      return { x: fromX + (x - fromX) * t, y: fromY + (y - fromY) * t };
    }
  }
  return { x: 800, y: 210 };
}

new p5(p => {
  let canvas, ctx, paper, print, tiles, engine, field;
  let pointer = null;
  let cursor = null;
  let simTime = 0;
  let revealAt = Infinity;
  let demoAt = null;
  let pulseAt = -10;
  let sweep = [];
  let accumulator = 0;
  let clicks = 0;
  let detached = 0;
  let dropping = [];
  let rand;

  function reset() {
    engine = Engine.create({ enableSleeping: true, positionIterations: 8 });
    engine.gravity.y = .86;
    field = engine.world;
    const boundary = { isStatic: true, friction: .84, restitution: .1 };
    Composite.add(field, [
      Bodies.rectangle(W / 2, FLOOR + 24, W + 120, 48, boundary),
      Bodies.rectangle(1, H / 2, 38, H * 3, boundary),
      Bodies.rectangle(W - 1, H / 2, 38, H * 3, boundary)
    ]);
    for (const tile of tiles) tile.body = null;
    rand = seeded(16028);
    pointer = cursor = null;
    simTime = 0;
    revealAt = Infinity;
    pulseAt = -10;
    demoAt = null;
    detached = clicks = 0;
    sweep = [];
    dropping = [];
    accumulator = 0;
    hint.textContent = '点一下猪，露出它的代码。';
  }

  function activate() {
    if (revealAt !== Infinity) return;
    revealAt = pulseAt = simTime;
    clicks++;
    hint.textContent = '划过代码，让碎片撞开、掉落。';
  }

  function kick(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const speed = Math.hypot(dx, dy);
    if (speed < .6) return;
    const radius = 11 + Math.min(12, speed * .25);
    for (const piece of tiles) {
      if (piece.body) continue;
      const px = Math.max(piece.x - piece.width / 2, Math.min(b.x, piece.x + piece.width / 2));
      if (pointOnSegmentDistanceSquared(px, piece.y, a, b) > radius * radius &&
          pointOnSegmentDistanceSquared(piece.x, piece.y, a, b) > radius * radius) continue;
      const body = Bodies.rectangle(piece.x, piece.y, piece.width, piece.fine ? 7 : 10, {
        friction: .57, frictionAir: .009, restitution: .24, sleepThreshold: 52
      });
      const thrust = Math.min(4.9, .85 + speed * .11);
      Body.setVelocity(body, {
        x: dx / speed * thrust + (rand() - .5) * 2.4,
        y: dy / speed * thrust * .57 - 1.2 - rand() * 2.2
      });
      Body.setAngularVelocity(body, (rand() - .5) * .24);
      Sleeping.set(body, false);
      piece.body = body;
      dropping.push(piece);
      detached++;
      Composite.add(field, body);
    }
  }

  function update() {
    simTime += STEP / 1000;
    if (demoAt !== null) {
      const time = simTime - demoAt;
      const next = demoPosition(time);
      if (time >= 1.28 && time < 1.9) activate();
      // Pass above the diagonal opening before the full sweep starts.
      if (cursor && time >= 2.52 && time <= 6.14) kick(cursor, next);
      cursor = next;
      if (time >= 9.5) {
        demoAt = null;
        cursor = null;
      }
    }
    if (sweep.length) {
      for (const [a, b] of sweep) kick(a, b);
      sweep = [];
    }
    Engine.update(engine, STEP);
  }

  function drawTile(piece, age) {
    const body = piece.body;
    ctx.save();
    ctx.translate(body ? body.position.x : piece.x, body ? body.position.y : piece.y);
    if (body) ctx.rotate(body.angle);
    ctx.globalAlpha = body ? 1 : ease((age - piece.delay) / .24);
    ctx.fillStyle = piece.color;
    ctx.font = piece.fine ? '9px Consolas, monospace' : '13.05px Consolas, monospace';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';
    ctx.fillText(piece.text, 0, piece.fine ? 2.5 : 3.8);
    ctx.restore();
  }

  function drawCursor() {
    if (!cursor || cursor.x < -25 || cursor.x > W + 25 || cursor.y < -25 || cursor.y > H + 25) return;
    const age = simTime - pulseAt;
    const hover = revealAt === Infinity && hit(cursor);
    ctx.save();
    ctx.translate(cursor.x, cursor.y);
    if (age < .43) {
      ctx.beginPath();
      ctx.arc(0, 0, 16 + 20 * ease(age / .43), 0, 2 * Math.PI);
      ctx.strokeStyle = '#667047';
      ctx.globalAlpha = .8 * (1 - ease(age / .43));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    const press = age < .23 ? 1 - .23 * Math.sin(Math.PI * age / .23) : 1;
    ctx.scale(press, press);
    ctx.beginPath();
    ctx.arc(0, 0, 15.4, 0, 2 * Math.PI);
    ctx.fillStyle = hover || revealAt < Infinity ? '#dce7b8' : '#f3efdf';
    ctx.shadowColor = '#1b211d38';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#34412960';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.translate(-9.4, -9.4);
    ctx.scale(.783, .783);
    ctx.fillStyle = '#242b1c';
    ctx.fill(LOGO);
    ctx.restore();
  }

  function paint() {
    const age = simTime - revealAt;
    p.image(paper, 0, 0);
    if (age < revealDuration) {
      ctx.save();
      ctx.globalAlpha = 1 - ease(age / revealDuration);
      p.image(print, 0, 0);
      ctx.restore();
    }
    if (age >= 0) {
      for (const tile of tiles) {
        if (!tile.body) drawTile(tile, age);
      }
      for (const tile of dropping) drawTile(tile, age);
    }
    drawCursor();
  }

  function local(event) {
    const area = canvas.getBoundingClientRect();
    return { x: (event.clientX - area.left) * W / area.width, y: (event.clientY - area.top) * H / area.height };
  }

  function hit(position) {
    ctx.save();
    ctx.lineWidth = 18;
    const inside = ctx.isPointInPath(bodyPath, position.x, position.y, 'evenodd') ||
      ctx.isPointInStroke(tailPath, position.x, position.y);
    ctx.restore();
    return inside;
  }

  function move(event) {
    if (demoAt !== null) return;
    const samples = event.getCoalescedEvents?.() || [];
    for (const sample of samples.length ? samples : [event]) {
      const next = local(sample);
      if (simTime - revealAt >= revealDuration && pointer) sweep.push([pointer, next]);
      pointer = cursor = next;
    }
  }

  function startDemo() {
    reset();
    demoAt = simTime;
    if (manual) paint();
  }

  p.setup = () => {
    p.pixelDensity(1);
    const view = p.createCanvas(W, H);
    view.parent('stage');
    canvas = view.elt;
    ctx = p.drawingContext;
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', '一只黑色剪影猪。点击显示代码，划动使代码掉落。');
    // p5 manages the canvas and frame lifecycle. Cache grain and print as static graphics.
    paper = p.createGraphics(W, H);
    paper.drawingContext.drawImage(makePaper(), 0, 0);
    print = p.createGraphics(W, H);
    print.drawingContext.drawImage(makePrint(), 0, 0);
    tiles = makeTiles(ctx);
    reset();
    demoButton.addEventListener('click', startDemo);
    document.querySelector('#reset').addEventListener('click', reset);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', () => { if (demoAt === null) pointer = cursor = null; });
    canvas.addEventListener('pointerdown', event => {
      if (demoAt !== null || event.button !== 0) return;
      move(event);
      if (hit(cursor)) activate();
    });
    canvas.addEventListener('pointerup', event => {
      if (event.pointerType !== 'mouse') pointer = cursor = null;
    });
    canvas.addEventListener('pointercancel', () => { if (demoAt === null) pointer = cursor = null; });
    canvas.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        startDemo();
      }
    });
    if (manual) {
      p.noLoop();
      window.renderDemo = {
        start: startDemo,
        frame() { update(); update(); update(); update(); paint(); },
        state() {
          return {
            clicks, detached, tiles: tiles.length,
            grounded: dropping.filter(tile => tile.body.position.y > FLOOR - 34).length
          };
        }
      };
    }
    paint();
  };

  p.draw = () => {
    if (manual) return;
    accumulator += Math.min(p.deltaTime || 16.67, 50);
    while (accumulator >= STEP) {
      update();
      accumulator -= STEP;
    }
    paint();
  };
});
