const WIDTH = 750;
const HEIGHT = 1000;
const FLOOR = 895;
const EXIT = 431;
const PAPER_EDGE = 301;
const INITIAL_PAPER_HEIGHT = 241;
const FEED_START = 1.3;
const FEED_FINISH = 6.65;
const EMIT_START = 1.46;
const EMIT_FINISH = 6.91;
const FONT = 'bold 26px Consolas, "Courier New", monospace';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const STEP = 1 / 120;

function seeded(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function clamp(t) {
  return Math.max(0, Math.min(1, t));
}

function rounded(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function drawMachine(ctx, time) {
  const path = clamp((time - FEED_START) / (FEED_FINISH - FEED_START));
  // Slight easing at the ends preserves near-constant feed speed through the cut.
  const travel = .85 * path + .15 * path * path * (3 - 2 * path);
  const remaining = INITIAL_PAPER_HEIGHT * (1 - travel);
  if (remaining > 0) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(207, PAPER_EDGE - remaining, 336, remaining + 5);
    ctx.fillStyle = '#d5d6d7';
    ctx.fillRect(207, Math.max(PAPER_EDGE - remaining, PAPER_EDGE - 3), 336, Math.min(3, remaining));
  }
  rounded(ctx, 133, 301, 484, 144, 12, '#8f9093');
  rounded(ctx, 133, 306, 484, 132, 11, '#c7c8ca');
  ctx.fillStyle = '#d9dadc';
  ctx.beginPath();
  ctx.roundRect(133, 301, 484, 72, [11, 11, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#a9aaae';
  ctx.fillRect(133, 371, 484, 2);
  ctx.fillStyle = '#e1e2e3';
  ctx.fillRect(133, 373, 484, 1);
  rounded(ctx, 192, 407, 366, 31, 5, '#37383b');
  rounded(ctx, 193, 409, 364, 26, 3, '#090909');
  const active = time >= FEED_START && time < EMIT_FINISH;
  for (let x = 201; x < 557; x += 12) {
    ctx.fillStyle = '#626367';
    ctx.fillRect(x, 410, 1.5, 12);
    ctx.fillStyle = active ? '#333437' : '#222225';
    ctx.fillRect(x + 2, 410, 2, 11);
  }
  rounded(ctx, 158, 321, 32, 13, 3, '#b6b7ba');
  rounded(ctx, active ? 173 : 161, 323, 14, 9, 2, '#f5f5f6');
}

new p5(p => {
  const { Engine, Bodies, Composite, Body } = Matter;
  const rand = seeded(20519);
  const simulation = Engine.create({ enableSleeping: true, positionIterations: 9 });
  simulation.gravity.y = 1.06;
  const pieces = [];
  let ctx;
  let time = 0;
  let nextEmit = EMIT_START;
  let lane = 0;
  let emissionCount = 0;
  let activeCharacterOrder = [...LETTERS];

  function nextCharacter() {
    if (!activeCharacterOrder.length) activeCharacterOrder = [...LETTERS];
    const index = Math.floor(rand() * activeCharacterOrder.length);
    return activeCharacterOrder.splice(index, 1)[0];
  }

  function emitLetter() {
    const char = nextCharacter();
    const bounds = ctx.measureText(char);
    const x = 216 + lane * 21.1 + (rand() - .5) * 4;
    const width = Math.max(8, bounds.actualBoundingBoxLeft + bounds.actualBoundingBoxRight);
    const height = bounds.actualBoundingBoxAscent + bounds.actualBoundingBoxDescent;
    const body = Bodies.rectangle(x, EXIT, width, height, {
      friction: .64, restitution: .24, frictionAir: .008, sleepThreshold: 52
    });
    // Emerge downward, then drift and turn as the letter clears the cutting slot.
    const drift = (lane - 7.5) * .075 + (rand() - .5) * 2.9;
    Body.setVelocity(body, { x: drift, y: 2.3 + rand() * 1.7 });
    Body.setAngularVelocity(body, (rand() - .5) * .18);
    pieces.push({ char, body, offset: (bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent) / 2 });
    Composite.add(simulation.world, body);
    lane = (lane + (emissionCount++ % 5 === 4 ? 3 : 7)) % 16;
  }

  function advance() {
    time += STEP;
    if (time >= nextEmit && nextEmit <= EMIT_FINISH) {
      emitLetter();
      nextEmit += .047 + rand() * .024;
    }
    Engine.update(simulation, STEP * 1000);
  }

  function paint() {
    p.background(0);
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fff';
    for (const { char, body, offset } of pieces) {
      ctx.save();
      ctx.translate(body.position.x, body.position.y);
      ctx.rotate(body.angle);
      ctx.fillText(char, 0, offset);
      ctx.restore();
    }
    drawMachine(ctx, time);
    // A narrow mask-and-reveal lets new letters cross the lower edge of the slot.
    ctx.save();
    ctx.beginPath();
    ctx.rect(194, 423, 362, 22);
    ctx.clip();
    ctx.fillStyle = '#fff';
    for (const { char, body, offset } of pieces) {
      if (body.position.y > 455) continue;
      ctx.save();
      ctx.translate(body.position.x, body.position.y);
      ctx.rotate(body.angle);
      ctx.fillText(char, 0, offset);
      ctx.restore();
    }
    ctx.restore();
  }

  p.setup = () => {
    p.pixelDensity(1);
    p.createCanvas(WIDTH, HEIGHT);
    p.noLoop();
    ctx = p.drawingContext;
    const boundary = { isStatic: true, friction: .83, restitution: .06 };
    Composite.add(simulation.world, [
      Bodies.rectangle(WIDTH / 2, FLOOR + 20, WIDTH, 40, boundary),
      Bodies.rectangle(-20, HEIGHT / 2, 40, HEIGHT * 2, boundary),
      Bodies.rectangle(WIDTH + 20, HEIGHT / 2, 40, HEIGHT * 2, boundary)
    ]);
    paint();
    window.renderShredder = {
      step() { advance(); advance(); advance(); advance(); paint(); },
      state() {
        return { emitted: pieces.length, airborne: pieces.filter(piece => piece.body.position.y < FLOOR - 90).length };
      }
    };
  };
});
