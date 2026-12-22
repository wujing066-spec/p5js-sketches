const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;
const figureOffset = {x:-28,y:82};
const heartCenter = {x:724+figureOffset.x,y:588+figureOffset.y};
let state = 371824;
function random() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
}
const between = (min, max) => min + (max - min) * random();
const TAU = 2 * Math.PI;

const paper = ctx.createImageData(W, H);
const weaveX = Array.from({length: W}, () => between(-.9, .9));
const weaveY = Array.from({length: H}, () => between(-.7, .7));
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = 4 * (x + y * W);
    const weave = weaveX[x] + weaveY[y] + Math.sin(x * 1.73) * .6;
    const grain = between(-3.7, 3.7) + weave;
    const light = 2 * Math.sin(x * .008 + y * .004) + 1.5 * Math.sin(y * .018);
    paper.data[i] = 241 + grain + light;
    paper.data[i + 1] = 239 + grain + light;
    paper.data[i + 2] = 232 + grain + light;
    paper.data[i + 3] = 255;
  }
}
const background = document.createElement('canvas');
background.width = W;
background.height = H;
background.getContext('2d').putImageData(paper, 0, 0);
const figure = document.createElement('canvas');
figure.width = W;
figure.height = H;
const inkLayer = figure.getContext('2d');
const groups = [];
let group;

function addGroup(outline = null, blend = 'source-over') {
  group = { transform: ctx.getTransform(), outline, blend, threads: [] };
  groups.push(group);
}

const anatomy = [
  // Far trouser leg and foot.
  ['M540 1015 C507 1005 451 1009 408 1034 Q376 1053 381 1108 L405 1226 Q398 1243 392 1266 Q424 1273 472 1255 L488 1230 Q474 1202 476 1165 L493 1101 Q544 1088 577 1058 Z',
   [[437,1082,35,30,66,1.1],[437,1176,23,64,107,1.43],[430,1251,33,9,23,.08]], 135],
  // Face, hair and neck. The profile points toward the right.
  ['M529 534 C501 533 480 550 476 582 C471 610 477 645 493 664 Q511 678 527 687 L535 716 L590 700 Q572 676 555 651 L560 635 Q565 633 562 623 Q575 621 571 613 Q592 605 581 592 L569 573 Q565 541 529 534 Z',
   [[516,598,28,47,130,1.55],[545,575,24,29,24,.72],[550,662,14,39,43,1.14],[551,692,11,22,47,1.18]], 160],
  // The shoulder and curved back.
  ['M551 700 Q573 680 593 688 L621 724 Q649 774 662 823 Q674 868 665 905 Q673 956 670 991 L654 1045 Q615 1063 581 1065 L525 1043 Q489 1019 490 978 L483 907 Q489 849 497 805 Q511 764 528 741 Z',
   [[550,732,15,26,52,1.45],[538,791,41,49,84,1.25],[605,816,34,68,92,1.29],[626,911,29,62,89,1.58],[552,921,38,67,98,1.75],[595,1007,38,40,107,1.22]], 224],
  // Bent knee, overlapping shin and near foot.
  ['M632 977 Q668 994 645 1035 Q623 1065 572 1081 L491 1115 Q480 1140 486 1173 L504 1228 Q524 1261 515 1290 Q489 1322 460 1330 Q433 1338 406 1327 Q402 1315 430 1303 L469 1281 Q468 1261 451 1239 L389 1147 Q363 1113 349 1082 Q345 1066 361 1042 Q383 1016 409 1009 L498 1005 Q551 992 579 979 Z',
   [[554,1037,60,25,130,-.24],[477,1081,55,24,113,-.38],[391,1069,23,37,94,1.19],[434,1159,24,52,127,1.07],[481,1244,17,39,105,1.1],[465,1306,33,10,54,-.33]], 250],
  // Resting arm, wrist and loose fingers near the knee.
  ['M574 753 Q604 751 615 791 Q611 845 595 893 L587 948 Q585 984 555 1001 Q529 1011 494 998 L469 988 Q451 994 432 980 L407 963 Q396 953 405 946 L421 954 Q416 939 422 938 L443 953 Q435 932 439 926 Q445 923 456 946 L475 961 L511 961 Q535 953 540 925 L551 841 Q557 782 574 753 Z',
   [[585,806,17,45,73,1.76],[566,893,14,58,104,1.77],[544,969,26,25,96,-.55],[479,979,35,12,91,.27],[436,958,19,15,28,.75]], 93]
];

function loopThread(cx, cy, rx, ry, angle, opacity, ink = "20, 18, 20") {
  const turns = between(.6, 2.3);
  const steps = Math.ceil(turns * 27);
  const phase = between(0, TAU);
  const wobble = between(.13, .46);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const width = between(.34, 1.28);
  const path = new Path2D();
  const points = [];
  ctx.save();
  ctx.resetTransform();
  for (let i=0; i<=steps; i++) {
    const t = i / steps;
    const a = phase + t * turns * TAU;
    const x = rx * (Math.cos(a) + wobble * Math.sin(a * 2.6 + phase) + .46 * t);
    const y = ry * (Math.sin(a) + wobble * Math.cos(a * 3.2) - .24 * t);
    const px = cx + x * cos - y * sin;
    const py = cy + x * sin + y * cos;
    if (i === 0) path.moveTo(px, py);
    else path.lineTo(px, py);
    if (!group.outline || ctx.isPointInPath(group.outline, px, py)) {
      const m = group.transform;
      points.push([m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f]);
    }
  }
  ctx.restore();
  group.threads.push({ path, points, ink, opacity, width, red:group.blend === 'multiply', state:'attached' });
}

ctx.save();
ctx.translate(306+figureOffset.x, -14+figureOffset.y);
ctx.scale(.75, .75);
ctx.lineJoin = 'round';
ctx.lineCap = 'round';
for (const [part, [outline, anchors, count]] of anatomy.entries()) {
  const shape = new Path2D(outline);
  ctx.save();
  addGroup(shape);
  for (let i = 0; i < count; i++) {
    const anchor = Math.floor(random() * anchors.length);
    const [x,y,w,h,length,angle] = anchors[anchor];
    const a = between(0, TAU);
    const r = Math.sqrt(random());
    const cx = x + Math.cos(a) * w * r;
    const cy = y + Math.sin(a) * h * r;
    const neck = part === 1 && anchor >= 2;
    const opacity = neck ? .36 : 1;
    loopThread(cx, cy, between(9, length * .64), between(2, 12), angle + between(-1.12,1.12), opacity * between(.15,.56));
  }
  ctx.restore();
}

// Loose strands carry the back of the neck into the shoulder.
const shoulder = new Path2D(
  'M554 645 C563 664 574 674 594 685 C614 696 624 724 637 760 ' +
  'L617 780 C601 744 571 733 557 706 C550 690 550 668 548 655 Z'
);
ctx.save();
addGroup(shoulder);
for (let i = 0; i < 48; i++) {
  const t = between(0, 1);
  const x = 552 + 67 * t ** 1.55 + between(-9, 9);
  const y = 654 + 107 * t + between(-13, 13);
  loopThread(x, y, between(13, 36), between(1.5, 7), between(.65, 1.46), between(.13, .39));
}
ctx.restore();

const strayThreads = [
  'M557 651 C562 671 574 676 589 686 S613 709 624 735',
  'M549 663 C553 681 558 693 573 710 S602 731 616 753',
  'M485 558 C467 583 496 605 477 630 S495 670 515 678',
  'M549 538 C564 535 559 570 572 577 S581 591 586 603',
  'M532 705 C525 730 552 746 526 769 S494 783 501 813',
  'M645 773 C637 806 671 827 664 864 S675 895 666 927',
  'M662 942 C657 962 694 957 676 985 S657 992 670 1020',
  'M358 1043 C335 1065 369 1115 361 1150 S378 1194 369 1225',
  'M477 1124 C508 1141 499 1171 523 1185 S502 1203 508 1225',
  'M508 1250 C535 1267 525 1287 547 1314 S532 1330 529 1305',
  'M477 1309 C466 1331 415 1325 424 1339 S456 1337 473 1325',
  'M402 960 C389 947 409 951 417 955 S441 973 449 967',
  'M428 1257 C409 1271 391 1266 385 1260'
];
addGroup();
for (const strand of strayThreads) {
  group.threads.push({ path:new Path2D(strand), points:[], ink:'20, 18, 20', opacity:between(.26,.53), width:between(.7,1.22), state:'attached' });
}
ctx.restore();
ctx.save();
ctx.translate(heartCenter.x, heartCenter.y);
ctx.rotate(-.12);
// Three irregular clusters hint at two lobes and a taper without tracing a rim.
const redClusters = [
  {x:-14,y:-8,spreadX:13,spreadY:13,count:29,angle:.73},
  {x:10,y:-11,spreadX:12,spreadY:12,count:25,angle:1.88},
  {x:-1,y:10,spreadX:10,spreadY:16,count:29,angle:1.28}
];
addGroup(null, 'multiply');
for (const {x,y,spreadX,spreadY,count,angle} of redClusters) {
  for (let i = 0; i < count; i++) {
    const cx = x + (random() + random() - 1) * spreadX;
    const cy = y + (random() + random() - 1) * spreadY;
    const ink = random() < .42 ? '142, 34, 46' : '195, 40, 52';
    loopThread(cx, cy, between(5, 18), between(1, 5.5), angle + between(-1.4, 1.4), between(.18, .47), ink);
  }
}
// A few long red strands follow the direction of the black chest threads.
for (let i = 0; i < 13; i++) {
  loopThread(between(-19, 24), between(-10, 19), between(18, 29), between(1, 3.8), between(.9, 2.22), between(.12, .27), '157, 41, 51');
}
ctx.restore();


const threads = groups.flatMap(layer => layer.threads);
const redThreads = threads.filter(line => line.red);
const moving = [];
const floor = document.createElement('canvas');
floor.width = W;
floor.height = H;
const floorInk = floor.getContext('2d');
const columns = new Float32Array(Math.ceil(W / 12));
const brushRadius = 25;
let elapsed = 0;
let previousFrame;
let previousPointer;
let figureDirty = true;
let heartPasses = 0;
let strokeStart;
let strokeDirection;
let strokeTravel = 0;
let passUsed = false;
let queuedRed = [];
const houseDuration = 7.2;
let houseStartedAt = null;
let houseStrands = [];
let houseProgress = 0;
let redLandingSum = 0;
let redLandingCount = 0;

function paintFigure() {
  inkLayer.clearRect(0, 0, W, H);
  for (const layer of groups) {
    inkLayer.save();
    inkLayer.setTransform(layer.transform);
    if (layer.outline) inkLayer.clip(layer.outline);
    inkLayer.globalCompositeOperation = layer.blend;
    for (const line of layer.threads) {
      if (line.state === 'detached' || line.state === 'gone') continue;
      const recovery = line.state === 'healing' ? Math.min(1, (elapsed - line.healAt) / .65) : 1;
      inkLayer.lineWidth = line.width;
      inkLayer.strokeStyle = 'rgba(' + line.ink + ',' + (recovery * line.opacity) + ')';
      inkLayer.stroke(line.path);
    }
    inkLayer.restore();
  }
  figureDirty = false;
}

function distanceToStroke(x, y, from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((x-from.x)*dx+(y-from.y)*dy)/lengthSquared)) : 0;
  return (x - from.x - dx*t)**2 + (y - from.y - dy*t)**2;
}

function detach(line, contact, push) {
  if (line.state !== 'attached' || !line.points.length) return false;
  line.state = line.red ? 'gone' : 'detached';
  line.healAt = elapsed + between(.72, 1.18);
  figureDirty = true;
  let points = line.points;
  if (!line.red && points.length > 21) {
    let closest = 0;
    let smallest = Infinity;
    for (let i = 0; i < points.length; i++) {
      const [x,y] = points[i];
      const distance = (x-contact.x)**2+(y-contact.y)**2;
      if (distance < smallest) {
        closest = i;
        smallest = distance;
      }
    }
    points = points.slice(Math.max(0, closest-10), closest+11);
  }
  const center = points[Math.floor(points.length * .5)];
  const fragments = new Path2D();
  points.forEach(([x, y], i) => {
    const last = points[i - 1];
    const px = x - center[0];
    const py = y - center[1];
    if (!last || Math.hypot(x - last[0], y - last[1]) > 13) fragments.moveTo(px, py);
    else fragments.lineTo(px, py);
  });
  const reach = Math.max(...points.map(([x,y]) => Math.hypot(x-center[0],y-center[1])));
  moving.push({
    path:fragments, x:center[0], y:center[1], red:line.red,
    vx:push * between(.16,.44) + (center[0] - contact.x) * .9 + between(-42,42),
    vy:between(-36,54), angle:0, spin:between(-3.7,3.7),
    opacity:Math.min(.74, line.opacity + .17), width:Math.max(.48, line.width * .76),
    reach:Math.max(4, reach), settledAt:null, bounces:0
  });
  return true;
}

function resetHeartStroke() {
  strokeStart = null;
  strokeDirection = null;
  strokeTravel = 0;
  passUsed = false;
}

function trackHeartPass(from, to, push) {
  const distance = distanceToStroke(heartCenter.x, heartCenter.y, from, to);
  if (distance > 48**2) {
    resetHeartStroke();
    return;
  }
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const step = Math.hypot(dx, dy);
  if (step < 2) return;
  if (!strokeStart) strokeStart = from;
  if (strokeDirection && step > 4 && dx * strokeDirection.x + dy * strokeDirection.y < -.55 * step) {
    resetHeartStroke();
    strokeStart = from;
  }
  if (!strokeDirection) strokeDirection = { x:dx/step, y:dy/step };
  strokeTravel += step;
  if (passUsed || strokeTravel < 30 || Math.hypot(to.x - strokeStart.x, to.y - strokeStart.y) < 24) return;

  passUsed = true;
  heartPasses++;
  const remaining = redThreads.filter(line => line.state === 'attached');
  const left = heartPasses === 1 ? Math.round(redThreads.length * .53)
    : heartPasses === 2 ? Math.round(redThreads.length * .16) : 0;
  const nearby = remaining
    .map(line => {
      const [x,y] = line.points[Math.floor(line.points.length / 2)];
      return { line, distance:distanceToStroke(x,y,strokeStart,to) };
    })
    .sort((a,b) => a.distance - b.distance);
  const quantity = Math.max(0, remaining.length - left);
  for (let i = 0; i < quantity; i++) {
    const line = nearby[i].line;
    if (queuedRed.some(item => item.line === line)) continue;
    queuedRed.push({line, at:elapsed+between(0,.24), contact:to, push});
  }
}

function sweep(from, to) {
  const dx = to.x - from.x;
  const step = Math.hypot(dx,to.y - from.y);
  if (step < 2) return;
  const push = dx / step * Math.min(235, step * 14);
  const minX = Math.min(from.x,to.x)-brushRadius;
  const maxX = Math.max(from.x,to.x)+brushRadius;
  const minY = Math.min(from.y,to.y)-brushRadius;
  const maxY = Math.max(from.y,to.y)+brushRadius;
  const candidates = [];
  for (const line of threads) {
    if (line.state !== 'attached' || !line.points.length) continue;
    let distance = brushRadius ** 2;
    for (const [x,y] of line.points) {
      if (x < minX || x > maxX || y < minY || y > maxY) continue;
      distance = Math.min(distance, distanceToStroke(x,y,from,to));
    }
    if (distance < brushRadius ** 2) candidates.push({line, distance});
  }
  candidates.sort((a,b) => a.distance - b.distance);
  let blackBudget = Math.min(19, 4 + Math.floor(step * .59));
  let redBudget = Math.min(7, 1 + Math.floor(step * .2));
  for (const {line} of candidates) {
    if (line.red && redBudget > 0 && detach(line,to,push)) redBudget--;
    if (!line.red && blackBudget > 0 && detach(line,to,push)) blackBudget--;
  }
  if (heartPasses < 3) trackHeartPass(from,to,push);
}

function paintPiece(target, piece, color, flatten) {
  target.save();
  target.translate(piece.x, piece.y);
  target.scale(1, flatten);
  target.rotate(piece.angle);
  target.lineWidth = piece.width;
  target.strokeStyle = 'rgba(' + color + ',' + piece.opacity + ')';
  target.stroke(piece.path);
  target.restore();
}

function buildHouse(rootX) {
  // Both sides start in the pile, split at the sill, and meet at the ridge.
  const routes = [
    [[rootX,1191],[rootX-8,1180],[672,1175],[592,1178],[508,1180],
     [435,1180],[360,1175],[297,1174],[226,1169],[228,1115],
     [226,1062],[222,1000],[221,932],[218,865],[220,787],
     [226,747],[225,693],[223,647],[221,609],[217,584],
     [210,577],[169,574],[105,572],[39,571],[40,551],[44,520],
     [56,485],[81,444],[110,397],[140,351],[172,304],[211,254],
     [251,205],[294,158],[338,120],[377,85],[412,58],[427,48],[437,47]],
    [[rootX,1191],[rootX+11,1180],[774,1177],[802,1177],[824,1171],
     [827,1149],[826,1086],[824,1027],[823,964],[820,899],
     [821,829],[820,767],[821,721],[825,672],[829,632],[829,585],
     [853,579],[877,572],[890,560],[891,552],[873,522],[852,482],
     [834,449],[810,413],[781,374],[755,340],[724,296],
     [693,251],[662,215],[632,181],[596,150],[552,117],[514,91],
     [478,65],[448,50],[437,47]]
  ];
  return routes.flatMap((route, side) => Array.from({ length: 4 }, (_, strand) => {
    const samples = [{x:route[0][0],y:route[0][1],distance:0}];
    const phase = strand * 1.71 + side * 1.1;
    let distance = 0;
    for (let index = 1; index < route.length; index++) {
      const [x,y] = route[index-1];
      const [endX,endY] = route[index];
      const dx = endX-x;
      const dy = endY-y;
      const length = Math.hypot(dx,dy);
      const steps = Math.ceil(length/3.5);
      for (let step = 1; step <= steps; step++) {
        const at = step/steps;
        const d = distance + length*at;
        const taper = Math.min(1,d/24,(route.length-index-at)*3+.24);
        const deviation = (
          Math.sin(d*.054+phase)*(1.2+strand*.45)
          + Math.sin(d*.139-phase)*(.65+strand*.16)
          + Math.sin(d*.31+phase)*.36
          + (strand-1.4)*1.09
        ) * taper;
        samples.push({x:x+dx*at-dy/length*deviation,y:y+dy*at+dx/length*deviation,distance:d});
      }
      distance += length;
    }
    return { samples, distance, delay:strand*.025+side*.045, width:[1.45,.89,.73,.55][strand] };
  }));
}

function growHouse() {
  if (houseStartedAt === null) {
    const noRedInMotion = !queuedRed.length && !moving.some(piece => piece.red);
    if (!noRedInMotion || redThreads.some(line => line.state !== 'gone')) return;
    houseStartedAt = elapsed;
    const rootX = redLandingCount ? redLandingSum / redLandingCount : heartCenter.x;
    houseStrands = buildHouse(Math.max(671, Math.min(821, rootX)));
  }
  houseProgress = Math.min(1,(elapsed-houseStartedAt)/houseDuration);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const {samples, distance, delay, width} of houseStrands) {
    const shown = Math.max(0, Math.min(1, (houseProgress-delay)/(1-delay)));
    const time = shown * shown * (3 - 2 * shown);
    const limit = distance * time;
    if (limit <= 0) continue;
    ctx.beginPath();
    ctx.moveTo(samples[0].x,samples[0].y);
    for (let i = 1; i < samples.length; i++) {
      const next = samples[i];
      if (next.distance > limit) {
        const prev = samples[i-1];
        const t = (limit-prev.distance)/(next.distance-prev.distance);
        ctx.lineTo(prev.x+(next.x-prev.x)*t,prev.y+(next.y-prev.y)*t);
        break;
      }
      ctx.lineTo(next.x,next.y);
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = width > 1 ? 'rgba(25,23,25,.85)' : 'rgba(25,23,25,.53)';
    ctx.stroke();
  }
  ctx.restore();
}

function animate(now) {
  const delta = previousFrame === undefined ? 0 : (now - previousFrame) / 1000;
  const dt = Math.min(.05, delta);
  previousFrame = now;
  elapsed += delta;

  queuedRed = queuedRed.filter(item => {
    if (item.at > elapsed) return true;
    detach(item.line,item.contact,item.push);
    return false;
  });
  for (const line of threads) {
    if (line.state === 'detached' && elapsed >= line.healAt) line.state = 'healing';
    if (line.state === 'healing') {
      figureDirty = true;
      if (elapsed - line.healAt >= .65) line.state = 'attached';
    }
  }
  if (figureDirty) paintFigure();
  ctx.drawImage(background,0,0);
  ctx.drawImage(figure,0,0);
  ctx.drawImage(floor,0,0);

  for (let i = moving.length - 1; i >= 0; i--) {
    const piece = moving[i];
    if (piece.settledAt === null) {
      piece.vy += 900 * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.angle += piece.spin * dt;
      if (piece.x < 6 || piece.x > W - 6) {
        piece.x = Math.max(6, Math.min(W-6,piece.x));
        piece.vx *= -.3;
      }
      const column = Math.floor(piece.x / 12);
      const surface = H - 5 - columns[column] - Math.min(9,piece.reach * .28);
      if (piece.vy > 0 && piece.y >= surface) {
        piece.y = surface;
        piece.bounces++;
        piece.vx *= .55;
        if (piece.bounces === 1 && piece.vy > 80) {
          piece.vy = -Math.min(111, piece.vy * .17);
        } else {
          piece.settledAt = elapsed;
          columns[column] = Math.min(76,columns[column] + Math.max(.25,piece.reach * .031));
        }
      }
    }
    const landedFor = piece.settledAt === null ? 0 : elapsed - piece.settledAt;
    const fade = Math.min(1, landedFor / 4);
    const color = piece.red
      ? [Math.round(180 - 160 * fade), Math.round(39 - 21 * fade), Math.round(53 - 33 * fade)].join(',')
      : '20,18,20';
    if (piece.settledAt !== null && (!piece.red || fade === 1)) {
      paintPiece(floorInk,piece,'20,18,20',.32);
      paintPiece(ctx,piece,'20,18,20',.32);
      if (piece.red) {
        redLandingSum += piece.x;
        redLandingCount++;
      }
      moving.splice(i,1);
    } else {
      paintPiece(ctx,piece,color,piece.settledAt === null ? 1 : .32);
    }
  }
  growHouse();
  requestAnimationFrame(animate);
}

function movePointer(event) {
  const bounds = canvas.getBoundingClientRect();
  const point = {x:(event.clientX-bounds.left)*W/bounds.width,y:(event.clientY-bounds.top)*H/bounds.height};
  if (previousPointer) sweep(previousPointer,point);
  previousPointer = point;
}
canvas.style.touchAction = 'none';
canvas.addEventListener('pointermove',movePointer);
canvas.addEventListener('pointerdown',event => {
  if (event.pointerType === 'touch') {
    canvas.setPointerCapture(event.pointerId);
    movePointer(event);
  }
});
function leavePointer() {
  previousPointer = undefined;
  resetHeartStroke();
}
canvas.addEventListener('pointerleave',leavePointer);
canvas.addEventListener('pointercancel',leavePointer);
canvas.addEventListener('lostpointercapture',leavePointer);
requestAnimationFrame(animate);
window.threadFigureReady = true;
