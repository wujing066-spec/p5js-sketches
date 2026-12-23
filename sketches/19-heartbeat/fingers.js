/* 染色按手背、掌骨、指节和甲床分层。每一条高光都跟随关节点。 */
const openBones=[
 [[-111,78],[-134,35],[-157,1],[-182,-29],-2.43],
 [[-78,4],[-86,-71],[-90,-113],[-93,-139],-1.69],
 [[-24,-4],[-25,-83],[-25,-130],[-26,-164],-1.58],
 [[24,0],[34,-72],[38,-113],[40,-144],-1.52],
 [[69,19],[85,-39],[96,-72],[103,-96],-1.28]
];
const foldedBones=[
 [
  [[399,416],[402,426],[407,435],[412,438],1.1],
  [[316,396],[275,427],[260,448],[251,467],2.17],
  [[279,368],[234,411],[218,442],[208,461],2.00],
  [[235,336],[195,393],[177,421],[167,446],1.95],
  [[198,316],[155,360],[140,383],[126,407],2.04]
 ],[
  [[380,487],[368,459],[353,445],[342,435],-2.38],
  [[480,455],[473,410],[443,375],[402,361],-2.75],
  [[533,450],[532,398],[494,351],[451,332],-2.65],
  [[587,441],[580,387],[545,338],[504,314],-2.54],
  [[629,433],[631,384],[605,354],[574,324],-2.55]
 ],[
  [[368,632],[371,632],[380,630],[384,629],0],
  [[275,609],[213,576],[175,542],[151,503],-1.99],
  [[253,651],[176,611],[142,575],[116,528],-1.89],
  [[228,692],[177,667],[143,635],[115,595],-1.92],
  [[234,729],[196,704],[169,684],[147,661],-2.19]
 ]
];
const tones=[
 ['#7a131d','#af343c','#df766c','#cc5258','#b0383a','#882028'],
 ['#912417','#c75442','#ee8e75','#df6e59','#c54c38','#932219'],
 ['#6b100f','#9b241e','#cb5744','#be4333','#992c23','#7c1914']
];
function stainBand(a,b,w,col,alpha,shift=0){
  const u=b[0]-a[0],v=b[1]-a[1],angle=Math.atan2(v,u);
  pool((a[0]+b[0])/2+Math.sin(angle)*shift,(a[1]+b[1])/2-Math.cos(angle)*shift,
    Math.max(5,Math.hypot(u,v)*.77),w,angle,col,alpha);
}
function fingerBones(h,i){
  const target=foldedBones[h.id][i],base=openBones[i];
  const p=base.slice(0,4).map(([u,v],k)=>h.id===1?arcPose(h.handPoint(u,v,i),target[k],midNodes[i][k],h.f):pointMix(h.handPoint(u,v,i),target[k],h.f));
  if(h.id===2&&i===0){
    const grip=[[362,634],[375,604],[385,595],[392,586]];
    for(let j=0;j<4;j++)p[j]=arcPose(h.handPoint(base[j][0],base[j][1],0),target[j],grip[j],h.f);
  }
  const a=base[4],b=h.handPoint(base[3][0]+3*Math.cos(a),base[3][1]+3*Math.sin(a),i);
  const c=h.handPoint(...base[3],i),theta=Math.atan2(b[1]-c[1],b[0]-c[0]);
  const da=(h.id===2&&i===0?-1.12:target[4])-theta;
  return [...p,theta+h.f*Math.atan2(Math.sin(da),Math.cos(da))];
}
function washHand(h){
  const {id,f,outline,handPoint:xy}=h;
  const axis=[
    [[435,486],[354,281]],
    [[349,447],[533,613]],
    [[384,574],[242,785]]
  ][id];
  const l=pointMix(xy(-134,30),axis[0],f),r=pointMix(xy(129,-5),axis[1],f);
  const wrist=pointMix(xy(0,165),[[448,400],[331,564],[400,689]][id],f);
  const palm=pointMix(xy(0,68),[[318,347],[489,502],[299,681]][id],f);
  const bones=openBones.map((_,i)=>fingerBones(h,i));
  paint(outline,[...l,...r],tones[id],()=>{
    const dry=1-f;
    stainBand(palm,wrist,85,'#fde6ba',.23,11);
    stainBand(pointMix(xy(-53,110),wrist,f),pointMix(xy(-68,630),palm,f),45,'#6f0a0e',.5*dry,5);
    stainBand(pointMix(xy(15,80),wrist,f),pointMix(xy(14,632),palm,f),65,'#ffcea7',.28*dry,-9);
    stainBand(pointMix(xy(65,100),wrist,f),pointMix(xy(84,510),palm,f),31,'#741515',.53*dry,3);
    pool(...palm,104,91,-.49,'#c85044',.45);
    pool(...pointMix(wrist,palm,.28),102,47,.2,'#721016',.22);
    pool(...bones[0][0],68,44,.4,'#7b1c16',.32);
    const wash=(a,b,c,d,col,alpha,w)=>{
      const p=new Path2D();p.moveTo(...a);p.bezierCurveTo(...b,...c,...d);
      trace(p,col,w,alpha);return p;
    };
    const skin=(u,v)=>pointMix(xy(u,v),palm,f);
    for(const k of [-1,1]){
      wash(skin(k*64,103),skin(k*60,134),skin(k*49,148),skin(k*57,192),'#8c1c19',.44*dry,.98);
      wash(skin(k*54,114),skin(k*46,133),skin(k*55,148),skin(k*46,172),'#84261a',.39*dry,1.05);
    }
    for(let i=0;i<5;i++){
      const [m,p,d,n,angle]=bones[i];
      const width=[22,21,21,20,17][i];
      ctx.save();
      const turnAway=(id!==1&&i===0);
      if(turnAway)ctx.globalAlpha=1-(id===2?ease01(.4,.81,f):ease01(.08,.66,f));
      const s=pointMix(xy((i-2.35)*14,150),wrist,f);
      const dp=pointMix(s,m,.57);dp[1]-=9;
      const line=wash(s,dp,pointMix(dp,m,.30),m,'#8b221d',.17,8);
      trace(line,'#79211d',.88,.41);
      stainBand(s,m,15,'#ffd1ae',.23,7);
      pool(...m,width*1.56,width*1.26,-.2,'#ffb087',.51);
      pool(m[0]+5,m[1]+6,width*1.4,width*.7,-.5,'#ac4037',.29);
      const lineA=[m,p,d,n];
      for(let j=0;j<3;j++){
        const a=lineA[j],b=lineA[j+1];
        stainBand(a,b,width*.8,'#72070c',.31,-width*.72);
        stainBand(a,b,width*.58,'#881518',.23,width*.84);
        stainBand(a,b,width*.95,'#ffb894',.58,3);
      }
      const phi=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2;
      creaseAt(...p,phi(m,d),width*1.8,.52);
      creaseAt(...d,phi(p,n),width*1.49,.43);
      const r=phi(s,p);
      ctx.save();ctx.translate(...m);ctx.rotate(r);
      crease('M-14 -3 Q-9 -7 -3 -6 M-5 -8 Q7 -11 12 -5',.53,.97);
      glow('M-6 -10 Q0 -13 4 -11',.87,.52);ctx.restore();
      pool(...n,width*.95,width*.98,angle,'#d5644e',.64);
      const foreshorten=id===2&&i>=3?1-ease01(.28,.85,f):1;
      nailAt(...n,angle,[20,21,22,20,16][i]*foreshorten,[20,24,25,23,19][i],.83*foreshorten);
      ctx.restore();
    }
    // 松开时的指蹼，交握后的指缝。
    for(let i=1;i<4;i++){
      const a=h.curves[i*2+1].at(-1);
      const b=pointMix(bones[i][0],bones[i+1][0],.5);
      const c=pointMix(bones[i][1],bones[i+1][1],.5);
      const d=pointMix(bones[i][2],bones[i+1][2],.5);
      const prog=ease01(.51,.99,f);
      const p=wash(a,pointMix(pointMix(a,b,.33),pointMix(a,d,.62),prog),pointMix(pointMix(a,b,.73),c,prog),b,'#6a0a07',.19,10);
      edge(p,1.24,.51+f*.23);
      pool(...a,18,14,0,'#690308',.45);
    }
    stainBand(bones[0][1],bones[1][0],20,'#720d0e',.25*dry);
    const v=h.curves[1].at(-1);
    wash(v,pointMix(v,bones[0][0],.32),pointMix(bones[0][0],palm,.2),pointMix(wrist,palm,.5),'#6d0c0d',.33*dry,1.1);
    trace(outline,'#790d0b',22,.098);
    trace(outline,'#6c0c0c',6,.14);
    ctx.save();ctx.translate(1.5,2);trace(outline,'#ffd4ae',1.12,.42);ctx.restore();
  },.97);
  edge(outline,1.18,.66);
}
