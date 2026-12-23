/* 独立的舒展手型。原点在掌指关节一带，向上为指端。
 * 把轮廓分在指尖、指蹼和桡/尺侧腕骨，确保交握后每一指都有对应的归宿。
 * 开场按刚体轨迹入画。收指时只有掌指关节以远的部分转动。
 */
const reachPose=[
 'M-73 163',
 'C-75 138 -98 115 -111 100 C-127 82 -131 58 -140 42 Q-149 26 -167 8 C-175 -2 -191 -13 -197 -28 Q-201 -38 -192 -44',
 'C-180 -52 -162 -43 -151 -34 Q-137 -23 -129 -10 C-117 6 -106 10 -102 -8',
 'C-100 -25 -106 -56 -106 -77 Q-106 -93 -108 -108 C-109 -131 -113 -154 -96 -158',
 'C-77 -162 -75 -140 -71 -122 Q-68 -109 -66 -94 C-64 -78 -59 -56 -57 -40 Q-54 -20 -50 -23',
 'C-44 -28 -47 -72 -45 -94 Q-44 -106 -44 -124 C-43 -158 -45 -183 -26 -184',
 'C-7 -186 -7 -163 -6 -140 Q-6 -122 -5 -108 C-3 -87 -6 -61 -4 -38 Q-3 -18 2 -22',
 'C7 -26 10 -62 14 -88 Q17 -103 19 -120 C22 -143 23 -164 41 -163',
 'C59 -162 57 -140 56 -119 Q55 -98 53 -82 C52 -59 51 -43 49 -21 Q49 -6 55 -7',
 'C63 -9 72 -50 79 -67 C86 -86 90 -116 107 -111',
 'C121 -108 119 -93 113 -71 Q109 -54 103 -36 C96 -11 97 0 91 22 C88 39 95 54 89 77 C85 98 71 132 73 163',
 'C75 266 106 489 116 692 C120 825 -119 823 -114 690 C-106 528 -71 256 -73 163'
];
// 交握完成后，拇指绕入掌后。轮廓按与静态画面相同的位置闭合。
const fistPose=[
 [
  'M449 471',
  'C438 455 428 448 411 438',
  'Q396 426 382 420',
  'C356 406 343 414 315 430 L283 455 Q274 471 262 480 Q257 484 251 484',
  'C240 484 233 475 235 465 C237 450 253 431 260 421',
  'L240 438 C228 455 224 482 205 479',
  'Q190 476 191 457 C192 439 211 408 228 390',
  'L201 411 L190 438 Q184 458 175 463 Q170 466 164 466',
  'Q150 465 148 447 C148 426 166 390 188 367',
  'L164 383 L152 403 Q143 423 130 427 Q126 428 122 428',
  'Q107 425 108 406 C109 391 120 369 131 352 Q145 336 169 320 C187 304 199 292 220 291 Q237 279 266 285 C285 281 300 283 319 293 Q347 294 365 303 C399 315 420 331 456 338',
  'C502 347 551 347 592 358 C626 368 649 384 649 418 Q649 502 543 510 Q487 513 449 471'
 ],[
  'M326 501',
  'C334 505 358 507 367 501 C355 480 333 468 324 443 Q321 432 327 423',
  'Q334 414 346 416 C370 418 389 442 410 449 Q428 455 448 435',
  'Q455 430 447 416 C439 403 427 397 416 392 C397 384 377 376 382 359',
  'C387 343 402 341 416 345 L446 357',
  'Q422 341 431 326',
  'C438 313 456 312 469 318 L496 333',
  'Q479 318 488 305',
  'C496 294 508 297 523 303 L558 324',
  'Q559 305 568 310',
  'Q576 308 584 311 C596 315 621 333 631 349 Q653 379 660 408 C672 451 653 505 631 532 C617 550 590 565 557 578 Q510 603 457 612 C414 622 393 650 352 654',
  'C307 660 271 636 226 594 C175 552 139 519 104 479 C81 456 72 415 93 381 Q108 358 121 348 C137 334 178 354 196 376 C217 407 236 435 258 453 C283 478 314 498 326 501'
 ],[
  'M463 609',
  'C425 620 401 635 384 633',
  'C366 632 348 617 338 607',
  'Q315 583 285 573 L230 556 Q204 548 193 532 Q180 512 172 498 C168 488 161 481 151 482',
  'Q133 482 130 507',
  'Q114 499 103 514',
  'C93 530 96 556 108 574',
  'Q107 578 108 587',
  'Q114 621 136 642',
  'Q139 654 146 666',
  'Q159 693 174 709 C188 737 219 754 242 774 C260 788 280 803 306 791 Q351 774 381 768',
  'C458 754 498 731 562 707 C612 689 650 682 662 639 C671 605 654 526 640 519 Q626 512 607 540 Q574 575 463 609'
 ]
];
function readCurves(sections){
  let start=sections[0];
  const el=document.createElementNS('http://www.w3.org/2000/svg','path');
  return sections.slice(1).map((d,i)=>{
    el.setAttribute('d',start+' '+d);
    const len=el.getTotalLength(),n=i===10?260:i===9?102:56;
    const line=Array.from({length:n+1},(_,k)=>{
      const isEnd=i%2===0;
      const z=isEnd?1-k/n:k/n,halfTip=Math.min(29,len*.72);
      const dist=z<.30?z*halfTip/.30:halfTip+(z-.30)*(len-halfTip)/.70;
      const v=el.getPointAtLength(i>9?len*k/n:isEnd?len-dist:dist);return [v.x,v.y];
    });
    start='M'+line[n][0]+' '+line[n][1];
    return line;
  });
}
const restLines=readCurves(reachPose),fistLines=fistPose.map(readCurves);
const pointMix=(a,b,r)=>[lerpN(a[0],b[0],r),lerpN(a[1],b[1],r)];
const travel=[
 [[.22,1035,-36,-2.28],[1.98,611,217,-2.28],[2.75,515,280,-2.23],[3.6,375,358,-2.22],[4.8,284,429,-2.2],[5.3,282,428,-2.2]],
 [[0,-272,684,1.18],[1.8,102,531,1.12],[2.75,239,491,1.045],[3.7,404,472,.79],[4.8,478,447,.44],[5.3,481,445,.36]],
 [[.53,698,1300,-.50],[1.94,527,951,-.54],[2.75,445,828,-.72],[3.8,317,718,-.82],[4.8,258,696,-.89],[5.3,254,697,-.89]]
];
const proportions=[
 [.928,.954, .84,1,1,1,.96],
 [.975,1.02,1,1,.99,.98,.92],
 [-.964,.938,.96,.94,.99,.98,.89]
];
// 每个指根单独收拢，指长和手掌宽度在交握前不随位置改变。
function reachHand(id,t){
  const [x,y,r]=trackAt(t,travel[id]),[scaleX,scaleY,...size]=proportions[id];
  const flex=ease01([3.52,3.64,3.86][id],[4.76,4.84,4.91][id],t);
  const f=ease01(4.94+id*.066,6.35+id*.038,t);
  const arm=ease01(5.36+id*.018,6.32+id*.03,t);
  const ca=Math.cos(r),sa=Math.sin(r);
  const root=[[-104,70],[-77,0],[-24,-5],[24,-2],[68,15]];
  const spread=[[.09,.00,-.065,-.122,-.176],[-.17,-.035,-.035,-.048,-.116],[.08,.03,.006,-.03,-.068]];
  function handPoint(u,v,finger=-1){
    if(finger>=0){
      const [ax,ay]=root[finger],w=finger===0?ease01(78,-13,v)*ease01(103,150,-u):ease01(-23,-86,v);
      const a=w*((1-flex)*spread[id][finger]+flex*[.227,.088,-.013,-.095,-.216][finger]);
      const dx=u-ax,dy=(v-ay)*(1+w*(size[finger]-1)-flex*w*.055);
      u=ax+Math.cos(a)*dx-Math.sin(a)*dy;
      v=ay+Math.cos(a)*dy+Math.sin(a)*dx;
      const arc=[.065,-.048,.05][id]*(1-flex*.8);
      if(finger>0){u+=arc*Math.max(0,-v-29)**2/126;v+=([0,3,1,5,11][finger])*w*w*(id===0?.18:1);}
    }
    u*=scaleX;v*=scaleY;
    // 腕部转动，前臂从画外沿弧线自然接入掌根。
    if(v>70){
      const turn=[.56,1.43-r,-.095][id]*ease01(2.52,4.83,t);
      const w=turn*ease01(70,238,v);
      const x0=x-70*sa+u*Math.cos(r+w),y0=y+70*ca+u*Math.sin(r+w);
      const m=Math.min(168,v-70),q=Math.max(0,v-238),n=turn*m/168;
      const arc=n===0?m:m*Math.sin(n/2)/(n/2);
      return [x0-arc*Math.sin(r+n/2)-q*Math.sin(r+turn),y0+arc*Math.cos(r+n/2)+q*Math.cos(r+turn)];
    }
    return [x+ca*u-sa*v,y+sa*u+ca*v];
  }
  const curves=restLines.map((seg,i)=>seg.map(([u,v],k)=>{
    const digit=i<10?Math.floor(i/2):-1;
    let a=handPoint(u,v,digit);
    if(i===10){
      const weight=ease01(163,430,v);
      const amt=(1-arm)*weight*([.03,-.03,.04][id]);
      a[1]+=amt*(v-163);
    }
    if(id===2&&i<2){
      const weight=i===0?ease01(0,18,k):1;
      return arcPose(a,fistLines[id][i][k],cupThumb[i][k],f,weight);
    }
    if(id===2&&i===2){
      const weight=ease01(27,0,k);
      return [lerpN(a[0],fistLines[id][i][k][0],f)+weight*4*f*(1-f)*5,
              lerpN(a[1],fistLines[id][i][k][1],f)+weight*4*f*(1-f)*3];
    }
    if(id===2&&(i===7||i===8||i===9)){
      const w=i===7?ease01(0,seg.length-1,k):i===8?1:ease01(55,0,k);
      a[0]-=w*53*ease01(.14,.78,f);
    }
    if(id===1&&i<10){
      const join=i===0?ease01(0,18,k):i===9?ease01(seg.length-1,seg.length-26,k):1;
      return arcPose(a,fistLines[id][i][k],halfGrip[i][k],f,join);
    }
    return pointMix(a,fistLines[id][i][k],i===10?lerpN(f,arm,ease01(164,420,v)):f);
  }));
  if(id===2&&f>.05&&f<1){
    // 第四、五指搭到腕后时，圆滑处理小指外缘。
    const line=curves[7].slice(0,-1).concat(curves[8],curves[9].slice(1));
    const w=Math.sin(f*Math.PI);
    const copy=line.map(p=>p.slice());
    for(let i=39;i<133;i++){
      const j=Math.min(16,i-37,134-i);
      const mass=copy.slice(i-j,i+j+1).reduce(([x,y],[u,v])=>[x+u,y+v],[0,0]);
      const q=pointMix(copy[i],mass.map(v=>v/(2*j+1)),w);
      line[i][0]=q[0];line[i][1]=q[1];
    }
    curves[7][56]=curves[8][0];curves[9][0]=curves[8][56];
  }
  const outline=new Path2D();
  curves.forEach((section,j)=>section.forEach(([u,v],i)=>{
    if(i===0&&j===0)outline.moveTo(u,v);else outline.lineTo(u,v);
  }));
  outline.closePath();
  return {id,t,f,flex,arm,handPoint,curves,outline};
}
