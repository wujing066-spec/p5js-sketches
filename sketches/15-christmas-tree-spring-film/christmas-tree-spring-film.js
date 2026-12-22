const restingBase=985;
const springFps=60;
const mainOrbit=[
  [0,0],[1.5,.82],[3,1.60],[4.5,1.96],[5.35,3.19],
  [6.5,4.77],[9.5,6.91],[12,8.26]
];
const profile=[
  // time, spacing, lift, tilt, extra star lift, star yaw, star roll
  [0,1,0,0,0,0,0],[1.5,1,0,0,0,0,0],
  [1.9,.94,0,.006,0,.04,-.045],[2.42,.76,0,-.009,0,-.12,-.13],
  [3,.54,0,0,0,-.20,-.17],[4.5,.54,0,0,0,-.12,-.11],
  [4.70,.76,7,.009,16,.56,.19],[4.91,1.12,73,.024,38,1.46,.40],
  [5.13,1.115,114,.029,46,2.50,.44],[5.37,1.115,125,.018,51,3.55,.27],
  [5.64,1.09,103,-.009,46,4.81,-.21],[5.91,1.01,49,-.026,24,5.83,-.33],
  [6.13,.79,0,-.029,10,6.46,-.23],[6.35,1.075,39,.046,18,6.71,.24],
  [6.57,1.02,21,.025,5,6.37,.15],[6.81,.93,0,-.036,0,6.10,-.14],
  [7.02,1.023,12,.033,3,6.38,.10],[7.29,.974,0,-.025,0,6.22,-.065],
  [7.54,1.02,4,.018,1,6.32,.046],[7.85,.984,0,-.013,0,6.25,-.037],
  [8.26,1.01,0,.008,0,6.30,.026],[8.66,.995,0,-.005,0,6.27,-.016],
  [9.5,1,0,0,0,2*Math.PI,0],[12,1,0,0,0,2*Math.PI,0]
];
const cameraMotion=[
  [0,1,0],[1.5,1,0],[3,1.052,0],[4.5,1.052,0],
  [4.80,1.027,12],[5.17,1.002,48],[5.48,1,53],
  [5.86,1.009,14],[6.22,1.016,-4],[6.60,1.011,2],
  [7.3,1.004,0],[8.7,1,0],[12,1,0]
];
const ornamentOrbits=[
  {ring:rings[0], phase:2.17, pace:.93, radius:27, green:false},
  {ring:{x:451,y:714,rx:157,ry:47,angle:.14},phase:.63,pace:.81,radius:31,green:false},
  {ring:{x:440,y:563,rx:107,ry:28,angle:-.055},phase:2.89,pace:1.04,radius:13.5,green:false},
  {ring:rings[0],phase:1.22,pace:.93,radius:10.6,green:true},
  {ring:rings[1],phase:2.22,pace:1.03,radius:10.4,green:true},
  {ring:rings[2],phase:2.14,pace:1.12,radius:6.1,green:true}
];

function betweenFrames(keys,t) {
  const next=keys.findIndex(key=>key[0]>t);
  if(next<0) return keys.at(-1).slice(1);
  if(next===0) return keys[0].slice(1);
  const left=keys[next-1],right=keys[next];
  const dt=right[0]-left[0];
  const u=(t-left[0])/dt;
  const u2=u*u,u3=u2*u;
  // Maintain motion through in-between poses and ease only at holds or reversals.
  function tangent(index,j) {
    if(index===0||index===keys.length-1) return 0;
    const a=keys[index-1], b=keys[index], c=keys[index+1];
    const before=(b[j]-a[j])/(b[0]-a[0]);
    const after=(c[j]-b[j])/(c[0]-b[0]);
    return before*after>0?2*before*after/(before+after):0;
  }
  return left.slice(1).map((value,i)=>{
    const j=i+1;
    return (2*u3-3*u2+1)*value+(u3-2*u2+u)*dt*tangent(next-1,j)
      +(-2*u3+3*u2)*right[j]+(u3-u2)*dt*tangent(next,j);
  });
}

function ringTravel(t) {
  // Hermite interpolation keeps orbital velocity continuous at changes of pace.
  let i=mainOrbit.findIndex(key=>key[0]>t)-1;
  if(i<0) i=t<mainOrbit[0][0]?0:mainOrbit.length-2;
  const [a,from]=mainOrbit[i], [b,to]=mainOrbit[i+1];
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  function speed(j) {
    const [time1,x1]=mainOrbit[Math.max(0,j-1)];
    const [time2,x2]=mainOrbit[Math.min(mainOrbit.length-1,j+1)];
    return (x2-x1)/(time2-time1);
  }
  const u2=u*u,u3=u2*u;
  return (2*u3-3*u2+1)*from+(u3-2*u2+u)*(b-a)*speed(i)
    +(-2*u3+3*u2)*to+(u3-u2)*(b-a)*speed(i+1);
}

function stageAt(t) {
  const [spacing,airborne,tilt,starLift,yaw,roll]=betweenFrames(profile,t);
  if(t>=3 && t<4.5) {
    const drift=Math.sin((t-3)*Math.PI/1.5)**2;
    return {spacing,airborne,tilt,starLift,yaw:yaw+drift*.085,roll:roll+drift*.048};
  }
  return {spacing,airborne,tilt,starLift,yaw,roll};
}

function splitWave(t, position) {
  const delay=(1-position)*.26;
  const u=t-4.50-delay;
  const spread=betweenFrames([
    [0,0],[.16,.30],[.47,.87],[.8,1],[1.16,.74],[1.51,.16],[1.73,0],[3,0]
  ],u)[0];
  const settle=betweenFrames([
    [0,0],[1.57,0],[1.78,-.28],[1.98,.26],[2.17,-.15],[2.37,.14],[2.64,-.07],[3,0]
  ],u)[0];
  return {spread,settle};
}

function springPart(stage,y,shapeScale,paint) {
  const level=Math.max(0,Math.min(1,(902-y)/475));
  const {spread,settle}=splitWave(stage.time,level);
  const separation=(10+62*level+(level>.62&&level<.92?9:0))*spread + (8+29*level)*settle;
  const sideDrift=Math.sin(level*14+.38)*(9+18*level)*(spread+.3*settle);
  push();
  translate(450,restingBase-stage.airborne);
  rotate(stage.tilt);
  translate(-450,-restingBase);
  translate(450+sideDrift,restingBase-(restingBase-y)*stage.spacing-separation);
  rotate(Math.sin(level*11)*.105*(spread+.38*settle));
  scale(1,shapeScale);
  translate(-450,-y);
  paint();
  pop();
}

function paintOrb(item,stage,back) {
  const edge=Math.max(0, Math.min(1, (item.depth+.23)/.46));
  const frontOpacity=edge*edge*(3-2*edge);
  const opacity=back?.83*(1-frontOpacity):frontOpacity;
  if(opacity===0) return;
  springPart(stage,item.ring.y,stage.spacing,()=>{
    const radius=item.radius*(1+.19*item.depth);
    ctx.globalAlpha=opacity;
    // Keep the globe spherical while the orbit itself is vertically compressed.
    translate(item.x,item.y);
    scale(1,1/stage.spacing);
    orb(0,0,radius,item.green);
  });
}

function paintStar(stage) {
  springPart(stage,427,1,()=>{
    translate(446,427-stage.starLift);
    rotate(stage.roll);
    const facing=Math.cos(stage.yaw);
    const width=Math.sign(facing||1)*Math.max(.025,Math.abs(facing));
    ctx.transform(width,0,.19*Math.sin(stage.yaw),1,0,0);
    drawStar(0,0,77);
    if(Math.abs(facing)>.53 && stage.airborne>35) {
      haze(-9,-19,32,46,[[0,'#fff8d6b3'],[1,'#fff8db00']]);
    }
  });
}

function animateSpring(frame) {
  const t=frame/springFps;
  const stage=stageAt(t);
  stage.time=t;
  const [zoom,follow]=betweenFrames(cameraMotion,t);
  const travel=ringTravel(t);
  const balls=ornamentOrbits.map(orbital=>{
    const angle=orbital.phase+travel*orbital.pace;
    const [x,y]=orbitalPoint(orbital.ring,angle);
    return {...orbital,x,y,depth:Math.sin(angle)};
  });

  seed=SEED;
  backdrop();
  push();
  translate(450,700+follow);
  scale(zoom);
  translate(-450,-700);
  const treeGlowY=restingBase-(restingBase-807)*stage.spacing-stage.airborne;
  haze(448,treeGlowY,386,445*(.5+.5*stage.spacing),[[0,'#93f7d3a1'],[.66,'#b3e8ff53'],[1,'#90dcff00']]);
  haze(450,996,256-.58*stage.airborne,139,
    [[0,'rgba(82,168,216,'+(.46-stage.airborne*.0016)+')'],[.61,'#6ec8ee35'],[1,'#80ccff00']]);
  springPart(stage,427,1,()=>{
    dust(453,345-stage.starLift*.7,74,126,262,'255,250,214',.82,-.18);
  });
  dust(406,1004,202,98,405,'239,255,255',.85,-.24);
  springPart(stage,851,stage.spacing,()=>dust(642,851,139,130,329,'223,255,252',.92,-.38));
  rings.forEach(ring=>springPart(stage,ring.y,stage.spacing,()=>drawOrbit(ring,false)));
  for(const ball of balls) paintOrb(ball,stage,true);
  for(const [index,disc] of discs.entries()) {
    const level=(902-disc.y)/475;
    const {spread}=splitWave(t,level);
    const squash=1+(stage.spacing-1)*(.38+.09*index)-.29*spread;
    const separated={...disc,angle:disc.angle*(1-.48*spread)};
    springPart(stage,disc.y,squash,()=>drawDisc(separated,index));
  }
  rings.forEach(ring=>springPart(stage,ring.y,stage.spacing,()=>drawOrbit(ring,true)));
  for(const ball of balls) paintOrb(ball,stage,false);
  paintStar(stage);
  pop();
  // A fixed seed keeps the paper grain steady as the tree moves.
  seed=SEED+1;
  grain(6);
}

window.draw=()=> {
  animateSpring(0);
  window.springFilmReady=true;
};
window.renderSpringFrame=animateSpring;
