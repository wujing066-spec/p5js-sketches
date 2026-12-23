// 用曲线、渐变和细颗粒生成 3:4 的耳廓底版，只在第一次绘制时计算。
function makeEar(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const b=c.getContext('2d',{willReadFrequently:true});b.lineCap='round';
  let seed=145;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function path(d,clr,size=0,blur=0){
    b.save();b.filter=blur?'blur('+blur+'px)':'none';
    const shape=new Path2D(d);if(size){b.lineWidth=size;b.strokeStyle=clr;b.stroke(shape)}
    else{b.fillStyle=clr;b.fill(shape)}b.restore();
  }
  function gradient(x,y,u,v,...stops){
    const g=b.createLinearGradient(x,y,u,v);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
  }
  b.fillStyle='#161515';b.fillRect(0,0,w,h);
  for(let i=0;i<1700;i++){
    const x=random()*840-95;
    b.strokeStyle='rgba(198,186,179,'+(.015+.19*random())+')';b.lineWidth=1+random()*2;
    b.beginPath();b.moveTo(x,-50);b.bezierCurveTo(x-130-random()*68,452,x-170,901,x+102+random()*180,h+63);b.stroke();
  }
  path('M353 320 C688 98 669 420 1140 394 L1140 1520 L696 1520 C684 1218 466 1222 353 320',gradient(668,580,1070,557,'#1a191b','#b2a8a1','#544f50'),0,39);
  const shell='M903 1086 C942 1273 780 1343 607 1210 C436 1102 200 987 172 626 C111 130 545 44 721 321 Q782 389 813 581';
  path(shell,'#080809',137,55);
  path(shell+' Q890 793 903 1086',gradient(136,420,871,315,'#393537','#978f8c','#575053','#c3bdb3'),0,15);
  path('M604 1052 C337 947 222 780 275 557 C334 308 600 244 658 455 Q708 599 604 714 C733 692 707 926 836 981 Q749 1069 688 1034Z','#181618',0,24);
  path('M528 973 C339 875 304 712 371 536 Q429 425 561 469 L662 488 Q568 581 522 694 Q470 816 539 915 L659 945Z',gradient(355,649,610,771,'#a09a96','#4e4b4b','#bbb3ad'),0,29);
  path('M487 797 C454 700 490 601 617 549 M416 583 Q488 490 387 446','#d1cac1',52,34);
  path('M653 667 Q683 542 655 425 Q564 221 314 407 C110 596 263 942 529 1044','#242224',25,21);
  path(shell,gradient(174,515,763,1132,'#d4ccc0','#8f8983','#beb6ad','#b1a9a1'),90,24);
  path('M882 675 C726 718 830 948 901 967 Q801 1079 668 1017','#c3bcb1',71,30);
  path('M760 716 C738 855 788 884 839 961 Q777 995 723 913','#0e0d10',40,21);
  const img=b.getImageData(0,0,w,h),d=img.data;
  for(let i=0;i<d.length;i+=4){
    const grain=(random()+random()-1)*22;
    for(let j=0;j<3;j++)d[i+j]=.82*d[i+j]+grain;
  }
  b.putImageData(img,0,0);return c;
}
