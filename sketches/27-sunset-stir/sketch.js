/*
 * 杯中云海 · 一勺晚霞 | p5.js
 * 所有形状、体积云、光照、液面、运动与音效都由程序生成。详见 README。
 */
const CloudCup=(()=>{
const W=1000,H=W*4/3,dx=53,{sin,cos,pow,sqrt,abs,min,max,exp,PI,hypot}=Math,TAU=PI*2;
let g,R,seed;
const ivory='#fffdf0',ice='#ffffff',rose='#ec345d';
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rand=(a,b)=>a+(b-a)*rnd();
const sat=t=>min(1,max(0,t));
function smooth(a,b,x){let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const lerp=(a,b,u)=>a+u*(b-a);
function alpha(c,a){return c+Math.round(sat(a)*255).toString(16).padStart(2,'0')}
function stops(v,colors){
  colors.forEach((s,i)=>Array.isArray(s)?v.addColorStop(...s):v.addColorStop(i/(colors.length-1),s));return v
}
const lin=(x,y,u,v,...c)=>stops(g.createLinearGradient(x,y,u,v),c);
const rad=(x,y,r,...c)=>stops(g.createRadialGradient(x,y,0,x,y,r),c);
function group(f){g.save();f();g.restore()}
function at(x,y,a,f,sx=1,sy=1){g.save();g.translate(x,y);g.rotate(a);g.scale(sx,sy);f();g.restore()}
function blurred(s,f){group(()=>{g.filter='blur('+(s*R).toFixed(2)+'px)';f()})}
function curve(p){return typeof p==='string'?new Path2D(p):p}
function clip(p,f){group(()=>{g.clip(curve(p));f()})}
function fill(p,c){g.fillStyle=c;g.fill(curve(p))}
function stroke(p,c,w=1){g.lineWidth=w;g.strokeStyle=c;g.stroke(curve(p))}
function oval(x,y,w,h,a=0){let p=new Path2D();p.ellipse(x,y,w,h,a,0,TAU);return p}
function ellipse(x,y,w,h,c,a=0){fill(oval(x,y,w,h,a),c)}
function wash(c){g.fillStyle=c;g.fillRect(-160,-180,1320,1770)}
function orb(x,y,w,h,col,a=0){
  at(x,y,a,()=>{ellipse(0,0,w,w,rad(0,0,w,...col))},1,h/w)
}
function fog(x,y,w,h,c,o=1,a=0){
  orb(x,y,w,h,[alpha(c,o),[.48,alpha(c,.54*o)],[.78,alpha(c,.135*o)],alpha(c,0)],a)
}
function arc(x,y,w,h,from,to,c,d=1,angle=0){
  const p=new Path2D();p.ellipse(x,y,w,h,angle,from,to);stroke(p,c,d)
}
// 斜向胶片颗粒与云形共享的连续噪声。
const table=new Float32Array(512*512);
function noiseInit(){for(let i=0;i<table.length;i++)table[i]=rnd()*2-1}
function n2(x,y){
  const X=Math.floor(x),Y=Math.floor(y);
  let f=x-X,t=y-Y;f=f*f*(3-2*f);t=t*t*(3-2*t);
  const a=X&511,b=(X+1)&511,c=(Y&511)<<9,d=((Y+1)&511)<<9;
  return lerp(lerp(table[a+c],table[b+c],f),lerp(table[a+d],table[b+d],f),t)
}
function velvet(x,y){
  return .55*n2(x,y)+.26*n2(1.8*x-.97*y,1.8*y+.97*x)+.13*n2(4*x+y,4*y-x)+.06*n2(7*x-6*y,7*y+6*x)
}
function dust(x,y,rx,ry,n,d=1,a=0,c=ivory,power=.75){
  at(x,y,a,()=>{
    g.fillStyle=c;
    for(let i=0;i<n;i++){
      const t=rnd()*TAU,q=sqrt(rnd()),s=d*(.27+pow(rnd(),3)*1.36);
      g.globalAlpha=power*pow(1-q*q,1.2)*rand(.16,1);
      const u=q*rx*cos(t),v=q*ry*sin(t);
      if(s<.78)g.fillRect(u,v,s,s);else{g.beginPath();g.arc(u,v,s*.55,0,TAU);g.fill()}
    }
  })
}
// 瓷器和细小水光上的纤细星芒。
function glint(x,y,r,theta=0,o=1,stretch=.72){
  at(x,y,theta,()=>{
    const c=alpha(ice,o);
    fog(0,0,r*1.18,r*1.18,'#ffdfcb',.26*o);
    fog(0,0,r*.48,r*.48,ice,.71*o);
    for(let j=0;j<4;j++){
      g.rotate(PI/2);let l=r*(j%2?stretch:1),w=r*.062;
      let p=new Path2D();p.moveTo(0,-w);p.quadraticCurveTo(w*1.6,-w*.23,l,0);
      p.quadraticCurveTo(w*1.6,w*.23,0,w);p.closePath();
      fill(p,lin(0,0,l,0,c,alpha(ivory,.69*o),alpha(ice,0)))
    }
    ellipse(0,0,max(.71,r*.053),max(.71,r*.053),c)
  })
}
function backdrop(){
  wash(lin(50,0,694,1334,'#ffd9d9','#ffa2b2','#ff879b','#f06b87','#e63f68'));
  fog(325,-130,685,867,'#ffefdf',.84);
  fog(756,180,756,611,'#ff6688',.77);
  fog(70,1251,623,521,'#e6184d',.58);
  fog(823,1030,473,780,'#ffabb0',.72);
  for(const [x,y,w,h,t,c,f] of [
    [90,10,170,478,.28,'#ff637d',.51],[103,10,133,467,.27,'#ffe0dd',.96],
    [211,3,57,230,.55,'#fff4de',.59],[837,9,54,277,-.52,'#ffeeda',.64],
    [35,1106,120,380,-.46,'#fff4dd',.67],[768,1281,91,459,.68,'#ffddcc',.77]
  ])fog(x,y,w,h,c,f,t);
  // 向杯心聚集的轻柔放射纹。
  for(let j=0;j<4200;j++){
    const a=rnd()*TAU,d=rand(432,870),l=rand(16,280);
    let p=new Path2D();p.moveTo(503+cos(a)*d,451+sin(a)*d);
    p.lineTo(503+cos(a)*(l+d),451+sin(a)*(l+d));
    stroke(p,alpha(rnd()<.55?ivory:rose,rand(.006,.035)),rand(.31,1.4))
  }
}
function saucer(){
  const tilt=-.023;
  at(491,679,tilt,()=>{
    // 薄底、背光边及瓷盘。
    ellipse(0,9,592,476,lin(-530,0,481,107,'#ffbbbe','#fff5df','#ea7590','#f76d85','#ffbfaf','#fff6e5'));
    arc(0,12,591,474,.03,3.06,alpha(ivory,.68),2.6);
    const dish=oval(0,0,591,475);
    fill(dish,lin(-506,370,333,-294,'#ffc6c8','#ffa6b4','#ffd3d1','#ffede3','#fffdf1'));
    clip(dish,()=>{
      fog(-378,-136,370,537,ivory,.87,.2);
      fog(436,-40,279,569,'#fffcec',.94,.17);
      orb(-21,12,668,535,[
        '#f86a89','#ff7892',[.55,'#ff849adb'],[.74,'#ff9db37b'],[.87,'#fff5dd35'],[.94,'#ffeddfcd'],'#ffc5b8'
      ]);
      fog(-306,339,398,203,'#ffdbd0',.63,.49);
      fog(257,280,379,268,'#ffcfbd',.54,-.53);
      fog(462,145,192,408,'#fffcec',.95,.41);
      arc(0,0,579,464,1,4.7,alpha(ice,.57),3.3);
      arc(0,0,583,469,.33,2.75,alpha(ice,.7),1.2);
      arc(0,0,561,450,.36,1.25,alpha(ivory,.52),1.2);
      // 盘底同心的浅凹纹
      orb(0,-21,425,344,[
        '#f33e6611',[.72,'#ef456611'],[.81,'#ec425f23'],[.86,'#ef4c6f38'],[.9,'#fff4db24'],'#ffded500'
      ]);
      arc(0,-21,378,305,.49,1.77,alpha(ivory,.29),2.8);
      fog(-112,21,534,381,'#d92155',.57,-.16);
      fog(-36,8,428,298,'#cd204c',.76,-.066);
      fog(12,-9,339,228,'#b91549',.85);
      fog(-43,93,295,138,'#b91042',.72,.12);
      fog(325,213,221,91,'#d52656',.53,.53);
      fog(322,193,107,61,'#ff916d',.45,.46);
      blurred(16,()=>stroke('M219 119 Q260 229 330 254 Q427 282 380 156',alpha('#db294e',.42),43))
    });
    stroke(dish,alpha(ivory,.89),3.25);
    arc(0,0,589,474,-.07,1.21,alpha(ice,.74),4.6);
    arc(0,0,587,471,3.61,4.83,alpha(ice,.83),6.3);
  })
}

// 细丝状的星光像一簇被照亮的绒毛，只有少量光点带有长芒。
function tuft(x,y,r,angle=0,weight=.85,petals=6){
  at(x,y,angle,()=>{
    fog(0,0,1.26*r,r,'#ffd0bc',weight*.35);
    fog(0,0,.45*r,.72*r,ice,weight*.5);
    for(let j=0;j<petals;j++){
      const theta=TAU*j/petals+rand(-.09,.09);
      const l=r*(j%3===0?1.18:rand(.47,.93));
      at(0,0,theta,()=>{
        const bend=rand(-.1,.1)*l;
        const grad=lin(0,0,l,0,alpha(ice,weight),alpha(ivory,.95*weight),alpha(ice,0));
        let p=new Path2D();
        p.moveTo(0,0);p.quadraticCurveTo(l*.54,bend+r*.068,l,bend);
        p.quadraticCurveTo(l*.37,bend-r*.031,0,0);
        fill(p,grad);
        for(let i=0;i<9;i++){
          const end=bend+rand(-.19,.19)*l;
          stroke('M0 0 Q'+(l*.25)+' '+(bend*.68)+' '+(l*rand(.47,1.29))+' '+end,alpha(ice,rand(.09,.43)*weight),rand(.35,.86))
        }
      })
    }
    ellipse(0,0,r*.059,r*.059,ice)
  });
}
function splinters(){
  seed=61423;
  for(const [x,y,r,a] of [
    [414,593,16,-.33],[466,567,9,.15],[526,607,19,.26],[601,534,10,.22],
    [441,388,19,.18],[503,325,12,.62],[586,350,13,.08],[785,580,12,.72],
    [707,534,19,.06],[594,470,9,-.46],[334,333,14,.37],[267,477,10,.25]
  ]){tuft(x,y,r,a,.93);dust(x,y,2.4*r,r,109,1.39,a)}
  for(let i=0;i<330;i++){
    let x=rand(234,843),y=rand(281,684);
    if(hypot((x-527)/323,(y-518)/241)>.97||hypot(x-535,y-443)<66)continue;
    let r=rand(.4,1.86);
    fog(x,y,r*4,r*4,'#fff4d4',.54);
    ellipse(x,y,r*.77,r*.77,alpha(ivory,rand(.44,.96)))
  }
}
function glowFinish(){
  at(491,679,-.023,()=>{
    fog(385,295,196,93,ivory,.34,-.72);
    fog(-391,307,216,54,ivory,.47,.72);
    arc(0,0,579,467,2.3,2.67,alpha(ivory,.79),2.7);
    dust(-355,339,93,19,683,1.42,.71,ice,.93);
    dust(228,419,105,35,1163,1.25,-.47,ivory,.86);
    fog(181,402,241,35,ivory,.44,-.23)
  });
  fog(825,1042,350,381,'#fff1e1',.27);
  fog(214,786,229,208,'#ffe2da',.26);
  fog(432,1278,474,341,'#ffbdc6',.42);
  fog(754,31,567,338,'#fff3e5',.28);
  fog(394,129,531,259,'#ffeae3',.33);
  for(const [x,y,r,a] of [[130,457,27,.03],[425,711,26,.12],[710,153,20,.37],[279,181,26,.18],[760,633,29,.73],[842,811,16,.13],[46,715,18,.27],[429,708,12,.05]]){
    glint(x,y,r,a,.96);
    dust(x,y,r*2,r*.92,173,1.59,a+.25,ice,.91)
  }
  dust(765,642,92,17,1019,1.53,-.582,ice,.96);
  dust(324,679,118,28,1365,1.29,.41,ice,.97);
  dust(263,189,98,27,992,1.29,-.55,ice,.95);
}

function handle(){
  // 外弧自右上方受光，内侧留出能看见盘底的透孔。
  const body='M692 737 Q792 623 819 692 C845 724 909 774 921 837 C937 917 873 976 796 946 C743 925 711 879 668 836 L701 785 Q741 865 794 886 Q826 898 826 870 C823 824 751 789 694 776Z';
  fill(body,lin(747,903,903,744,'#c52655','#ee4268','#ff8d9b','#fee1d7','#fffbeb'));
  clip(body,()=>{
    fog(797,855,139,147,'#cc1749',.67);
    fog(846,779,92,137,ivory,.91,-.78);
    blurred(9,()=>stroke('M708 753 C780 756 885 868 838 912 Q784 948 680 812','#f85b78',44));
    blurred(9,()=>stroke('M673 801 Q802 990 851 913 Q902 835 789 740','#ffe1c9',29));
    blurred(9,()=>stroke('M779 680 C815 724 919 795 907 876 Q902 925 873 930',ivory,54));
    blurred(4,()=>stroke('M709 774 Q893 874 814 905 Q763 925 670 817','#d52552a3',8));
    stroke('M710 774 C790 806 859 876 818 893 Q779 912 689 794','#ffb19e',3.3);
    stroke('M814 684 C852 749 961 804 907 905',alpha(ice,.92),7.5);
    stroke('M713 885 Q818 1001 897 919',alpha(ice,.52),2.4)
  });
  stroke('M819 692 C845 724 909 774 921 837 C937 917 873 976 796 946',lin(792,904,911,865,'#fffdf000','#fffdf0d2','#fffdf0f5'),2.6);
}
const cupShell='M112 416 C114 539 146 670 224 741 C348 872 506 887 634 846 C754 812 865 708 899 534 Q908 476 910 418Z';
function bodyGlaze(){
  fill(cupShell,lin(110,695,883,639,
    '#fff3db',[.034,'#ffd7c6'],[.12,'#ffa9af'],[.27,'#ff819a'],[.47,'#fc5b7c'],[.63,'#ff6a84'],[.77,'#ff99a0'],[.89,'#ffe1ce'],'#fffdee'));
  clip(cupShell,()=>{
    fog(257,734,297,178,'#ffc0c0',.61,.63);
    fog(649,804,189,119,'#ffd8b5',.7,-.44);
    fog(587,730,269,80,'#c9164a',.36,-.21);
    orb(508,419,460,452,[[0,'#f05171'],[.67,'#f45d7977'],[.736,'#ec295689'],[.842,'#ed48664a'],[.953,'#ffb8a200'],[.99,'#d63458a6'],'#cf244a']);
    fog(175,585,62,248,ivory,.68,-.33);
    fog(756,677,128,167,'#f8446e',.9,.54);
    fog(656,777,96,41,'#fff2cf',.71,-.43);
    for(let i=0;i<1200;i++){
      let a=rand(0,PI),s=sin(a),c=cos(a),h=rand(13,143);
      const x=510+398*c,y=421+311*s;
      stroke('M'+x+' '+y+' l'+(-c*h*.46)+' '+h,alpha(rnd()<.57?ivory:'#d81e4a',rand(.002,.017)),rand(.3,1.54))
    }
    blurred(9,()=>stroke('M158 616 C241 856 545 925 747 781',alpha('#c2234d',.62),15))
  });
  stroke('M139 578 C213 848 518 941 745 795','#ffbaa862',3.6);
  // 把手在杯壁上的两个连接点。
  fog(744,749,76,43,'#f3375f',.6,-.45);
  const joint='M696 767 C692 729 765 658 819 692 C845 724 909 774 921 837 C883 809 861 886 851 902 C838 856 801 809 713 778 Q696 777 696 767';
  clip(joint,()=>{
    fog(789,743,92,104,'#ffd2bd',1,-.27);
    fog(836,760,53,114,ivory,.92,-.68);
    fog(761,776,74,56,'#f64062',.91,.27);
  });
  blurred(5,()=>stroke('M799 693 C816 717 830 728 844 744','#ffedd9aa',19));
  fog(793,726,55,73,'#ffe4cd',.62,-.59);
  fog(807,746,34,86,ivory,.75,-.64);
  fog(776,707,54,64,'#ff969e',.52,.33);
  fog(844,767,25,97,ivory,.97,-.65);
  blurred(3,()=>stroke('M793 706 Q881 782 895 837','#fffdf0a5',5.7));
}
const rimOuter=oval(511,421,399,311,-.013),rimInside=oval(521,419,369,283,-.01);
function porcelain(){
  // 以多个相近椭圆控制近、远两侧的杯沿厚度。
  fill(rimOuter,lin(131,514,908,419,'#ffa9b0','#fff2dc','#fff6ef','#ffada6','#fff6df'));
  clip(rimOuter,()=>{
    orb(509,414,405,319,[[0,'#fff3de'],[.857,'#ffdec9'],[.893,'#fff8ec'],[.931,'#fff5df'],[.956,'#fff9ee'],[.982,'#ffc3bd'],'#f7778e']);
    fog(231,293,158,276,ivory,.95,.47);
    fog(624,111,213,53,ice,.75,.28);
    fog(535,713,344,21,ice,.93,-.035);
    fog(827,567,61,205,ivory,.79,.55);
    stroke(oval(513,418,393,304,-.01),lin(115,465,870,333,'#fffdef43','#fff8ecba','#ffceb74a','#fffefa97'),3.4);
  });
  stroke(rimOuter,lin(170,632,682,141,'#ffebcfb5','#fff4f39a','#fffcedc6','#fff9ec'),1.7);
  fill(rimInside,lin(151,416,886,330,'#ffe6d7','#ff888f','#f14667','#ff436b','#ff6582','#ffcbbf'));
  clip(rimInside,()=>{
    fog(195,298,261,278,ivory,.75);
    fog(314,264,163,146,'#ffddd6',.65,.26);
    fog(543,276,302,148,'#ec4b71',.51,-.09);
    fog(511,142,409,109,'#ffccc8',.72);
    fog(368,179,164,156,ivory,.45,-.43);
    fog(777,274,196,168,'#ffb8ac',.76,.43);
    fog(795,290,112,209,ivory,.61,-.72);
    fog(874,458,88,189,'#ff4168',.58,.3);
    fog(197,510,45,92,'#cf2249',.8,-.17);
    orb(522,427,378,291,[[0,'#ff929300'],[.86,'#ffe5dc00'],[.936,'#ffdcc626'],[.98,'#d81e4938'],'#d426496a']);
    for(let j=0;j<2600;j++){
      const a=PI+rand(.03,3.11),x=521+370*cos(a),y=419+284*sin(a),s=rand(13,158);
      stroke('M'+x+' '+y+' l'+(-s*cos(a)*.37)+' '+s,alpha(rnd()<.57?ivory:rose,rand(.002,.018)),rand(.2,1.8))
    }
    blurred(3,()=>stroke(rimInside,'#ffd4c8',12))
  });
}
function accents(){
  stroke(rimInside,lin(275,141,485,709,'#fff5ecac','#ffded6aa','#fff8ecc8','#fffbe8'),2.6);
  arc(519,416,378,297,.28,2.77,alpha(ice,.69),2.3,-.01);
  arc(517,418,382,297,3.36,4.86,alpha(ice,.68),3.6,-.01);
  arc(512,420,392,303,4.95,5.83,alpha(ivory,.83),3.1,-.01);
  glint(269,200,25,.37,.93);glint(734,170,15,-.42,.92);
  glint(165,535,13,.22);glint(764,641,23,.08,.96);glint(379,689,16,.26,.94);
}
  const spoon='M-135 0 C-135 -62 -66 -86 -4 -79 C58 -71 98 -44 124 -24 C135 -16 145 -14 164 -14 Q475 -14 777 -27 C804 -28 828 -27 829 0 C829 25 805 29 779 28 Q461 16 166 16 C142 16 135 17 123 26 C88 55 31 81 -26 80 C-97 79 -135 50 -135 0Z';

function metal(lit){
    at(2,4,0,()=>fill(spoon,lin(70,10,710,44,'#b82a4c','#d9385b','#ef6682','#fff1d9','#ffafad')));
    fill(spoon,lin(0,-28,0,27,'#fff6ed',[.091,'#ffcdbf'],[.16,'#fffcf3'],[.224,'#fc96a7'],[.36,'#ffbec0'],[.54,'#fff0de'],[.72,'#ff939c'],[.88,'#f25374'],'#ffcebc'));
    clip(spoon,()=>{
      fog(298+lit*58,5,251,37,'#c71147',.69);
      fog(577-63*lit,5,168,33,ivory,.51);
      fog(766,-12,127,35,ice,.76);
      fill('M129 -10 Q457 -2 801 -17 Q818 -18 828 -3 L828 9 Q624 1 179 5Z',lin(115,0,827,0,'#eb3b6484','#ed435f69','#fff6d7ca','#ffc9b783','#fe9ba372'));
      stroke('M145 -12 Q460 -15 772 -25 Q826 -30 828 2',lin(134,0,821,0,'#fff9eba8','#ffd9c1','#fff8df','#fffdfb'),3.6);
      stroke('M159 12 Q436 11 777 23 Q819 27 827 6',alpha(ivory,.89),1.84);
      stroke('M320 -6 Q546 -8 753 -18',alpha(ice,.79),1.17);
      fog(92,3,114,71,'#f95d73',.83);
      fog(152,-5,48,38,ivory,.93);
      const head='M-132 0 C-132 -58 -69 -85 -6 -76 C58 -68 112 -30 122 -12 C135 30 35 83 -29 77 C-91 77 -132 43 -132 0Z';
      fill(head,lin(-10,-83,20,80,'#f36b7a','#fff5dd','#ffc6c3','#fff4e7','#fd91a3','#ffe1cf'));
      clip(head,()=>{
        const well='M-126 -1 C-119 -59 -66 -75 -10 -70 C38 -65 106 -31 113 -5 C117 25 45 69 -25 71 C-87 73 -129 45 -126 -1Z';
        fill(well,lin(-70,-49,75,60,'#ffdfcd','#e94d71','#ff8798','#fff6dc','#ff6d7d'));
        clip(well,()=>{
          orb(-8+28*lit,14-8*lit,141,91,['#ff929d','#ffbac2',[.56,'#ff89a0'],[.84,'#db2852'],'#ffb0a1'],.07);
          fog(47-lit*33,34-lit*14,81,43,ivory,.96,-.27);
          fog(-85,-23,37,59,'#ffd2c5',.93,.76);
          fog(-62+lit*15,15-20*lit,62,71,'#d71e4d',.54,-.71);
          fog(57,-36,38,88,'#ffeddc',.88,-1.01);
          blurred(5,()=>fill('M-94 -40 Q-68 -63 -10 -53 Q37 -46 62 -22 Q15 -54 -61 -32 Q-81 -26 -98 -12Z',alpha(ivory,.79)));
          fill('M-97 22 Q-74 66 -2 59 Q35 55 69 30 Q43 41 8 43 Q-63 53 -97 22Z',lin(-80,22,68,35,'#ffb6b533','#fff6edac','#fffce67b'));
          stroke('M-110 12 C-98 57 -29 81 63 39','#ffdfc69c',1.3);
          stroke('M-86 -36 Q-60 -53 -13 -49','#fff2db98',1.6);
        });
        stroke(well,alpha(ivory,.78),2.7)
      });
      stroke(head,lin(-133,0,123,0,ivory,'#fffced80',ivory,'#ffdbcd'),2.5);
    });
    stroke(spoon,'#fff9e6c9',1.5);

}

// 积云的轮廓由一组椭球组成。叠加细小气团后，用高度场的梯度求光照，
// 再让多尺度噪声扰动边缘与光照，避免每个云瓣上都留下完整的圆。
const clouds={
 high:[[473,51,66],[464,111,80],[552,77,62],[577,133,84],[658,31,91],[760,-6,104],[828,18,53],[773,85,73],[713,118,79],[807,137,57],[800,192,39]],
 west:[[-52,244,68],[-20,294,62],[-3,338,43],[-30,413,59],[-31,482,47]],
 east:[[942,1072,83],[868,1079,46],[904,1172,70],[836,1186,49],[888,1240,101],[802,1276,75],[913,1323,87],[743,1349,62],[798,1356,81]],
 dawn:[[161,1101,87],[244,1080,56],[300,1163,61],[330,1212,52],[253,1236,95],[267,1334,62],[120,1195,93],[24,1216,95],[-32,1280,84],[121,1296,106]],
 dawnLow:[[-22,1340,79],[60,1299,52],[111,1342,59],[179,1285,42],[200,1349,69],[288,1366,50],[424,1320,35],[385,1356,45],[460,1351,44]],
 left:[[294,407,43],[307,364,39],[331,403,57],[373,354,33],[375,391,31],[292,465,47],[306,532,57],[271,562,40],[314,585,55],[368,572,51],[384,617,40],[414,643,19],[388,538,54],[425,504,41],[443,452,37],[424,425,32],[388,472,51],[349,461,28],[360,515,48]],
 right:[[632,424,37],[660,413,54],[652,352,40],[711,293,54],[715,251,34],[747,268,23],[746,338,46],[712,373,57],[750,428,50],[777,456,54],[810,522,54],[756,513,66],[689,477,61],[657,476,40],[639,470,34],[694,525,37],[712,551,35],[784,398,17]],
 highWisp:[[541,312,12],[579,302,36],[585,261,26],[609,294,30],[642,302,23],[591,343,11]],
 south:[[606,628,24],[627,645,35],[646,610,38],[653,581,22],[679,604,26],[693,628,19],[661,637,29]],
 small:[[481,576,19],[503,571,14],[516,564,6],[477,595,9],[488,585,14]]
};
const cloudPalette=[
  [178,24,73],[216,43,85],[245,76,111],[253,112,133],[255,147,161],
  [255,179,182],[255,210,205],[255,228,218],[255,241,227],[255,248,234],[255,253,242],[255,255,251]
];
function cumulus(name,shade=0,opacity=1){
  seed=982177+name.length*721+name.charCodeAt(0)*2711;
  const bones=clouds[name];
  let u=Infinity,v=Infinity,w=-Infinity,h=-Infinity;
  for(let [x,y,r] of bones){
    let d=r*1.5+15;u=min(u,x-d);v=min(v,y-d);w=max(w,x+d);h=max(h,y+d)
  }
  u=Math.floor(u);v=Math.floor(v);
  let aw=Math.ceil((w-u)*R),ah=Math.ceil((h-v)*R),L=aw*ah;
  const field=new Float32Array(L),matte=new Float32Array(L),puffs=[];
  const zscale=(name==='small'?.48:name==='east'||name==='dawn'?1.48:1);
  let y0=Infinity,y1=-Infinity;
  for(const [x,y,r] of bones){y0=min(y0,y-r);y1=max(y1,y+r)}
  for(const [x,y,r] of bones){
    const a=rand(.9,1.07),b=rand(.9,1.11),z=rand(-.045,.13)*r+zscale*rand(2,10);
    puffs.push([x,y,r*a,r*b,z]);
    const count=Math.floor(10+r*.16);
    for(let j=0;j<count;j++){
      const t=TAU*(j+rnd())/count,r2=r*rand(.162,.455),s=(r-r2)*rand(.77,1.171);
      let x2=x+s*cos(t)*a,y2=y+s*sin(t)*b;
      const z2=z+(sqrt(max(0,r*r-s*s))-r2)*rand(.55,1.15);
      puffs.push([x2,y2,r2,r2*rand(.8,1.13),z2]);
      for(let k=0;k<3;k++){
        let r3=r2*rand(.24,.57),t2=t+rand(-1.29,1.29),s2=(r2-r3)*rand(.85,1.26);
        puffs.push([x2+cos(t2)*s2,y2+sin(t2)*s2,r3,r3*rand(.79,1.17),z2+.25*r2])
      }
    }
  }
  // 从观察方向投影出离镜头最近的云层。
  for(let [px,py,a,b,z] of puffs){
    const X=(px-u)*R,Y=(py-v)*R,A=a*R,B=b*R,rr=sqrt(a*b);
    const yTop=max(0,Math.floor(Y-B)),bottom=min(ah-1,Math.ceil(Y+B));
    const m=1+min(9,rr*.24);
    for(let j=yTop;j<=bottom;j++){
      const dy=(j-Y)/B,q=1-dy*dy;if(q<=0)continue;
      const left=max(0,Math.ceil(X-A*sqrt(q))),right=min(aw-1,Math.floor(X+A*sqrt(q)));
      for(let i=left;i<=right;i++){
        const s=(i-X)/A,idx=j*aw+i,th=rr*sqrt(max(0,q-s*s)),d=z+th*.86;
        const prev=field[idx],f=max(0,m-abs(prev-d));
        field[idx]=max(prev,d)+.25*f*f/m;
        matte[idx]=max(matte[idx],th)
      }
    }
  }
  const dot=(a,b)=>(.46*a-.71*b+.53)/sqrt(1+a*a+b*b);
  const sheet=document.createElement('canvas');sheet.width=aw;sheet.height=ah;
  const c=sheet.getContext('2d'),img=c.createImageData(aw,ah),data=img.data;
  const k=max(1,Math.round(2.3*R*zscale)),l=max(1,Math.round(8.3*R*zscale)),m=Math.round(15*R*zscale);
  const unit=1/zscale;
  for(let j=0;j<ah;j++){
    const y=v+j/R,yy=sat((y-y0)/(y1-y0));
    for(let i=0;i<aw;i++){
      const x=u+i/R;
      const e=velvet(x*.048*unit,y*.048*unit),f=velvet(7.43+y*.043*unit,x*.043*unit);
      const fine=n2(x*.49,y*.49),grain=rnd()-.5,gust=fine*.7+grain*.92;
      const x2=i+Math.round(R*(e*6*zscale+gust*1.1));
      const y2=j+Math.round(R*(f*7*zscale+fine-grain));
      if(x2<l||x2>=aw-l||y2<l||y2>=ah-l)continue;
      const p=y2*aw+x2,z=field[p];
      if(!matte[p])continue;
      const thickness=matte[p]*unit;
      const ddx=(field[p-k]-field[p+k])*.5*R/k;
      const ddy=(field[p-k*aw]-field[p+k*aw])*.5*R/k;
      const dx2=(field[p-l]-field[p+l])*.5*R/l,dy2=(field[p-l*aw]-field[p+l*aw])*.5*R/l;
      const light=.66*dot(ddx,ddy)+.34*dot(dx2,dy2);
      const shadow=sat(((field[p+l-aw*m]||0)-z)*.043*unit);
      const bend=velvet(x*.16,y*.16),fineShade=(.098*e+.079*f+.064*bend+.018*fine+.014*grain);
      const density=smooth(0,19,thickness);
      const local=velvet(x*.017+14,y*.021)*.07;
      const bright=.665+light*.343-yy*.343-shadow*.16+shade+fineShade*.74+.075*(1-density)+local;
      const ix=4*(j*aw+i),t=sat(bright)*(cloudPalette.length-1.001),a=Math.floor(t);
      for(let q=0;q<3;q++)data[ix+q]=lerp(cloudPalette[a][q],cloudPalette[a+1][q],t-a);
      data[ix+3]=255*sat(opacity*(.36+.64*smooth(0,12,thickness))*(.90+.13*density+fineShade*.33))
    }
  }
  c.putImageData(img,0,0);
  const paste=()=>g.drawImage(sheet,u,v,aw/R,ah/R);
  group(()=>{g.globalAlpha=.56;blurred(zscale*5.7,paste)});
  group(()=>{g.globalAlpha=.9;blurred(1.16*zscale,paste)});
  group(()=>{g.globalAlpha=.55;paste()});
  sheet.width=sheet.height=1
}
function vaporShadow(name,x,y,col,opacity){
  // 水面上柔软的云影。
  group(()=>{
    g.globalAlpha=opacity;
    blurred(12,()=>{
      let layer=new Path2D();
      for(const [cx,cy,r] of clouds[name]){
        layer.moveTo(cx+x+r,cy+y);layer.arc(cx+x,cy+y,r*1.06,0,TAU);
      }
      fill(layer,col)
    })
  })
}

function sea(shadows){
  const water=oval(528,519,329,249,-.012);
  clip(water,()=>{
    wash(lin(338,269,364,724,'#ec305a','#ff6d8a','#ff6385','#ff8090','#ffa8a1'));
    fog(529,457,352,274,'#f22b52',.70);
    fog(387,586,245,194,'#ff8993',.54,.44);
    fog(461,704,261,137,'#ffdcba',.67);
    fog(569,374,355,174,'#f43a67',.37,.14);
    fog(736,553,217,220,'#ff948a',.65);
    orb(530,530,338,265,['#ffb0a000',[.72,'#ff819300'],[.88,'#e63b6741'],[.936,'#cd345177'],[.98,'#fe7188b6'],'#ffc996']);
    for(let j=0;j<650;j++){
      const a=rand(.8,5.87),r=rand(188,326),s=rand(.011,.24);
      arc(528,519,r,r*.766,a,a+s,alpha(rnd()<.63?ivory:'#e20949',rand(.007,.045)),rand(.3,2.1),-.012)
    }
    // 水面细碎的反光。
    for(let j=0;j<820;j++){
      const x=rand(205,832),y=rand(292,714),u=rand(1,19),k=n2(x*.016,y*.1);
      const o=(.073+smooth(516,690,y)*.156)*rnd();
      stroke('M'+x+' '+y+' q'+(u*.56)+' '+(-k*1.9)+' '+u+' '+(-u*.16),alpha(rnd()<.74?ivory:'#be1442',o),rand(.4,1.5));
    }
    if(shadows){vaporShadow('right',-17,48,'#b50a45',.62);
    vaporShadow('left',-22,53,'#c61549',.56);
    vaporShadow('small',-6,20,'#c01c4c',.43);
    vaporShadow('south',-11,29,'#cf2445',.64);}
    fog(523,466,140,138,'#ff1f49',.64);
    fog(467,344,107,65,'#ffd2c7',.33,-.35);
    // 玫瑰色的光束从云缝向外扩散。
    for(let j=0;j<1470;j++){
      const r=39+rand(0,212),l=rand(14,155),a=rand(0,TAU);
      stroke('M'+(534+r*cos(a))+' '+(463+r*sin(a))+' l'+l*cos(a)+' '+l*sin(a),alpha(rnd()<.8?ivory:'#be0c42',rand(.012,.063)),rand(.29,.94))
    }
    fog(513,629,141,98,'#ffdda7',.44,-.3);
    dust(510,619,108,104,1050,1.14,.6,ivory,.7);
    dust(519,397,114,138,1400,1.13,-.4,ivory,.57);
  });
  stroke(water,'#ffb695d1',2.4);
  arc(528,519,328,248,3.22,5.48,ivory+'58',1.4,-.012);

}

const wing='M-2.7 -12 Q-2 -19.5 0 -19 Q3 -19 3.4 -13 L4 -6 L43 -3 Q46 -2 46 2.6 L45 5 L4 6 L2.3 30 L13 32 Q15 33 14.7 36 L2.3 37 L0 39 L-2 37 L-14 36 Q-16 35 -14 32 L-2.1 30 L-4 6 L-45 5 Q-47 1 -44 -3 L-3.3 -6Z';
function planePaint(){const body=wing;
    at(-1,1.4,0,()=>fill(body,'#ee9a8c'));
    fog(0,0,93,72,'#ffefe0',.17);
    fill(body,lin(-49,-5,42,3,'#ffefe5',ivory,ice,ivory,ice));
    clip(body,()=>{
      fill('M-3 -16 L0 -10 L.3 8 L-1 31 L-2.4 35 L-4 5Z','#ffc5b484');
      fill('M-46 2 L-3 3 L-5 6 L-46 6Z','#ffe0ce');
      fill('M3 3 L46 1 L47 5 L4 6Z','#ffebd8');
      fill('M-15 34 L-1 34 L-1 39 L-16 38Z','#ffe3d6');
      stroke('M0 -17 L1.4 14 L.6 31',ice,1.9);
      stroke('M-3 -11 Q0 -13 3 -11',alpha('#dd5660',.75),1.65);
      stroke('M-43 -2 L-4 -5 M5 -5 L44 -2',ice,1.3)
    });
    stroke(body,'#fff8e5b0',.78);
    fill('M-1 31 L0 26 L2 37 L0 41Z',ivory);

}

// 三段动作的统一时钟。时间以秒为单位，构图使用原始插画的逻辑坐标。
const duration=18,stirStart=7.7,touch=7.05;
const basin=oval(528,519,329,249,-.012);
const sq=x=>x*x,fade=(a,b,t)=>1-smooth(a,b,t);
function opacity(m,f){if(m>.0001)group(()=>{g.globalAlpha*=sat(m);f()})}
function segment(t0,t1,p){return sat((p-t0)/(t1-t0))}
function path(keys){
  const slopes=keys.map((k,j)=>k.map((v,i)=>{
    if(j===0||j===keys.length-1)return 0;
    const a=keys[j-1],b=keys[j+1],s=(v-a[i])/(k[0]-a[0]),u=(b[i]-v)/(b[0]-k[0]);
    return s*u>0?2*s*u/(s+u):0
  }));
  return t=>{
    let j=0;while(j<keys.length-2&&keys[j+1][0]<t)j++;
    let a=keys[j],b=keys[j+1],d=b[0]-a[0],f=sat((t-a[0])/d),m=1-f;
    return a.slice(1).map((x,i)=>x+(b[i+1]-x)*f*f*(3-2*f)+d*f*m*(m*slopes[j][i+1]-f*slopes[j+1][i+1]))
  }
}
// 时间、镜头中心、放大倍数、侧倾角。拉远时镜头始终落在有画面的区域内。
const dolly=path([
 [0,447,666.667,1,0],[.48,452,655,1.026,0],[1.73,513,508,1.57,-2.4],
 [2.86,535,474,1.88,-3.6],[3.49,530,478,1.86,-3.11],
 [4.59,419,633,1.077,-.5],[4.96,421,654,1.047,-.24],
 [5.65,407,643,1.106,1.73],[6.74,465,542,1.32,2.6],
 [7.29,478,488,1.48,2.26],[8.38,486,472,1.39,1.14],
 [9.59,512,475,1.284,-1.23],[11.44,523,486,1.493,-3.84],
 [13.35,515,496,1.719,-1.5],[14.88,513,490,1.538,2.3],
 [16.43,498,504,1.333,2.47],[18,478,556,1.226,1.21]
]);
// 升起时勺柄朝镜头旋转，勺碗离开盘子，然后沿弧线越过杯沿。
// 时间、勺心、勺柄方位、轴向俯仰、翻转、离盘高度。
const liftPath=path([
 [0,91,660,.771,0,0,0],[4.48,91,660,.771,0,0,0],
 [4.92,94,642,.763,.07,.075,26],[5.37,126,572,.545,.34,.31,106],
 [5.97,227,436,-.045,.55,.55,236],[6.49,391,323,-.873,.54,.784,305],
 [6.8,479,340,-1.256,.504,.818,263],[7.05,514,391,-1.324,.54,.756,198],
 [7.55,507,512,-1.257,.629,.582,52],[7.7,493,520.556,-1.203,.648,.551,39]
]);
// 从静止平滑加速，再减速至静止。积分后得到角位移，约两圈半。
function advance(t,a,b,rise,fall){
  const v=t-a,span=b-a,area=span-.5*(rise+fall);
  if(v<=0)return 0;if(v>=span)return 1;
  if(v<rise){const f=v/rise;return rise*f*f*f*(1-.5*f)/area}
  if(span-v<fall){const f=(span-v)/fall;return 1-fall*f*f*f*(1-.5*f)/area}
  return (v-.5*rise)/area
}
const rotateAt=t=>PI-.026+TAU*2.52*advance(t,stirStart,16.67,1.52,1.9);
function vessel(t){
  let [x,y,a,tilt,roll,lift]=liftPath(t);
  const phase=rotateAt(t),turn=smooth(stirStart,8.84,t),hold=smooth(15.43,17.25,t);
  if(t>stirStart){
    const reach=35+90*smooth(stirStart,8.91,t)+turn*(28+13*sin(phase*.63))+hold*34;
    x=528+reach*cos(phase);y=520+.61*reach*sin(phase);
    a+=turn*(-.105-.165*cos(phase)+.058*sin(phase))+.045*hold;
    tilt+=turn*(.083*sin(phase-.72)-.072);
    roll+=turn*(.17*cos(phase+.13)+.098*sin(phase*2))-.12*hold;
    y-=hold*13;
  }
  const raise=smooth(4.5,5.94,t),cost=cos(tilt),len=cost*(1+.064*raise-.067*smooth(6.45,7.51,t));
  const wide=cos(roll)*(1+.07*raise),shear=-sin(roll)*sin(tilt)*.58;
  const depth=smooth(6.95,7.78,t),wet=smooth(touch,7.73,t);
  const line=lerp(-134,51,wet)+turn*(8*sin(phase*.92)+4*cos(2*phase))-hold*32;
  const x0=x+len*line*cos(a),y0=y+len*line*sin(a);
  return {x,y,a,tilt,roll,lift,len,wide,shear,wet,depth,line,x0,y0,phase,turn,hold,raise}
}
function surfaceMotion(t){
  const twist=15.32*advance(t,7.72,18.51,2.31,3.83);
  const mix=smooth(7.75,14.97,t),sink=smooth(7.43,10.72,t);
  const drag=smooth(7.68,9.47,t)*fade(15.61,18.44,t);
  return {twist,mix,sink,drag};
}

// 沿液面的椭圆坐标追踪云滴。体积云先降到水面，再由不同半径的切向速度
// 拉出丝带。用两种扩散半径计算乳白浓度，局部回流来自勺碗后方的涡。
let fluid;
const sines=new Float32Array(16384);
const flowSpeed=r2=>.971/(.828+2.67*r2)-.056*r2+.066;
function makeFluid(){
  for(let i=0;i<16384;i++)sines[i]=sin(TAU*i/16384);
  const N=hq?928:compact?388:524;
  const field=document.createElement('canvas');field.width=N;field.height=N;
  const c=field.getContext('2d',{willReadFrequently:true}),image=c.createImageData(N,N);
  const raw=cloudLayer.getContext('2d').getImageData(0,0,N,N).data;
  const mats=new Float32Array(N*N),soft=new Float32Array(N*N),alive=new Float32Array(N*N);
  function diffusion(radius,dst){
    c.clearRect(0,0,N,N);c.filter='blur('+radius*N/704+'px)';c.drawImage(cloudLayer,0,0);c.filter='none';
    const src=c.getImageData(0,0,N,N).data;
    for(let i=0;i<N*N;i++)dst[i]=src[i*4+3]/255
  }
  diffusion(4.1,mats);diffusion(19.5,soft);
  const n1=new Float32Array(N*N),n3=new Float32Array(N*N),n5=new Float32Array(N*N);
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
    const u=i/N,v=j/N;
    alive[k]=.65*mats[k]+.35*soft[k];
    n1[k]=velvet(20*u,20*v);
    n3[k]=velvet(54*u+7,54*v+5);
    n5[k]=.76*n2(5*u+4.58,5*v)+.24*n2(14*u,14*v);
  }
  return {field,c,image,N,raw,mats,soft,alive,n1,n3,n5}
}
function whirl(t,s){
  if(t<=7.67){g.drawImage(cloudLayer,176,134,704,650);return}
  const {twist,mix,sink,drag}=surfaceMotion(t),end=smooth(14,18.89,t);
  const {field,c,image,N,raw,mats,soft,alive,n1,n3,n5}=fluid;
  const out=image.data;
  const cy=459+60*sink,rx=352-23*sink,ry=325-76*sink;
  const ax=(s.x0-528)/rx,ay=(s.y0-cy)/ry;
  const a=twist*.19,ca=cos(a),sa=sin(a);
  const pull=smooth(7.71,9.38,t),curl=smooth(8.12,11.23,t);
  const edge=smooth(8.19,10.03,t);
  const step=2/N;
  const h=N*.5-1,ang=16384/TAU;
  const spinA=.296*twist,spinB=.131*twist;
  let index=0;
  for(let j=0;j<N;j++){
    const Y=(j+.5)*step-1;

    for(let i=0;i<N;i++,index++){
      const X=(i+.5)*step-1,X2=X*X,Y2=Y*Y,r2=X2+Y2,ox=index*4;
      if(r2>1.1){out[ox+3]=0;continue}
      const k=index;
      const r=sqrt(r2),noise=n1[k],jitter=n3[index];
      const edgeR=sat((1.005-r)*31);
      const qx=X-ax,qy=Y-ay;
      const close=1/(1+23*(qx*qx+qy*qy));
      const pushing=drag*close*close;
      // 位于拖曳勺背的一对小涡。径向衰减使最外层液体贴着杯壁走。
      const bx=ca*X+sa*Y,by=-sa*X+ca*Y;
      const d1=sq(bx-.36)+sq(by+.43),d2=sq(bx+.49)+sq(by-.18);
      const backflow=curl*(.056/(.06+d1)-.051/(.048+d2));
      const gh=sat(1.35-r)*edgeR;
      const fC=cos(8*by+spinA+3*bx),fS=sin(6.07*bx+4*by-spinB);
      const shear=pull*edgeR*(.0185*n5[k]+.0044*noise+.0013*jitter);
      const swell=sines[Math.floor(ang*(5.4*r-.66*twist+2*bx))&16383];
      let x=X+gh*curl*(.032*fC+.012*fS)+shear*by+edgeR*(-.051*backflow+.021*swell*curl)+pushing*(.137*ay-.74*qy);
      let y=Y+gh*curl*(.056*fS-.017*fC)-shear*bx+edgeR*(.068*backflow+.016*n5[index]*curl)+pushing*(-.137*ax+.74*qx);
      const radius=sqrt(x*x+y*y),bend=sin(5.42*radius+twist*.3+bx*3.2);
      let k2=x*x+y*y;
      const theta=twist*flowSpeed(k2)+backflow*.88+pull*(.115*n5[index]+.034*noise+.052*bend)+.63*pushing;
      const idx=(theta*ang)|0;
      const co=sines[(idx+4096)&16383],si=sines[idx&16383];
      const U=co*x+si*y,V=co*y-si*x;
      const sx=(U+1)*h+.5,sy=(V+1)*h+.5;
      if(sx<0||sy<0||sx>=N-1||sy>=N-1){out[ox+3]=0;continue}
      const u=sx|0,v=sy|0,z=u+N*v,p=z*4;
      const fx=sx-u,fy=sy-v,izy=1-fy,izx=1-fx;
      const p0=izx*izy,p1=fx*izy,p2=izx*fy,p3=fx*fy;
      const orig=raw[3+p]*p0+raw[p+7]*p1+raw[p+N*4+3]*p2+raw[p+N*4+7]*p3;
      const thick=alive[z]*p0+alive[z+1]*p1+alive[z+N]*p2+alive[z+N+1]*p3;
      const f1=.68*n1[z]+.32*n3[z],foggy=soft[z],gob=mats[z];
      const streak=.5+.5*sines[(ang*(U*34+V*23+6*n5[z]+f1*2.1+twist*.09))&16383];
      const filament=pow(streak,4);
      const halo=4*thick*(1-thick);
      const fine=.49+.51*sines[(ang*(U*112+V*43+9*n5[z]+.2*twist))&16383];
      const foam=sat(thick*.69+foggy*.28+.13*f1+(filament*.24+fine*.091)*(.22+.78*foggy)+.15*halo);
      const vapor=.33*pull+.67*mix;
      const muscle=.96-.22*end;
      const bands=.5+.5*sines[Math.floor(ang*(28*V+17*U+2.43*n5[z]+.48*f1))&16383];
      const current=sat(foam*muscle*.78+.081*mix+.074*end+(.13*filament+.055*fine)*halo+.23*bands*bands*(.31+.62*foam)+.065*filament);
      const haze=mix*(.46*end+.18);
      const nearWall=1-edge+edge*edgeR;
      const cover=(1-vapor)*orig+vapor*255*lerp(current,.38*soft[z]+.435,haze);
      const white=sat(.12+.3*gob+.22*filament+.1*fine+.14*noise+.13*halo);
      const milkG=181+59*white-25*end+18*thick+8*noise+14*bands;
      const milkB=177+41*white-8*end+13*thick+8*bands;
      const ht=vapor*(.93+.07*mix);
      out[ox]=lerp(raw[p],255,ht);
      out[ox+1]=lerp(raw[p+1],milkG,ht);
      out[ox+2]=lerp(raw[p+2],milkB,ht);
      out[ox+3]=nearWall*cover;
    }
  }
  c.putImageData(image,0,0);g.drawImage(field,528-rx,cy-ry,2*rx,2*ry)
}

// 水中亮屑沿各自半径运动，外圈慢于勺子，靠近中心的亮屑先打转。
function flecks(t){
  const {twist,mix,drag}=surfaceMotion(t);
  seed=624801;
  for(let i=0;i<537;i++){
    const r=sqrt(rand(.019,.946)),a0=TAU*rnd(),z=rand(.3,1.6),phase=TAU*rnd();
    const angle=a0+twist*flowSpeed(r*r)+.014*sin(t*1.8+phase);
    const R=r+.013*mix*sin(angle*3+a0);
    const x=528+327*R*cos(angle),y=519+249*R*sin(angle);
    const shine=pow(.5+.5*cos(2.81*t+phase+angle),4);
    if(i%16===0&&shine>.075)glint(x,y,(6+4.5*z)*shine,.16*t+phase,.9*shine);
    else if(i%3===1&&drag>.12){
      arc(528,519,327*R,249*R,angle-.107*drag*z,angle,alpha(ivory,(.09+.4*shine)*drag),z);
    }else ellipse(x,y,z,z,alpha(ivory,.28+.68*shine));
  }
  if(mix>0){
    // 由旋涡斜面反射出的细弧线。
    for(let j=0;j<91;j++){
      const r=rand(.09,.96),q=rnd()*TAU,a=q+twist*flowSpeed(r*r);
      const len=rand(.12,.89),w=rand(.4,1.55),br=rand(.05,.61),p=new Path2D();
      for(let i=0;i<=27;i++){
        const f=i/27,theta=a+len*f,rho=r-.04*f+.0045*sin(q*4+f*4+t);
        p.lineTo(528+328*rho*cos(theta),519+249*rho*sin(theta))
      }
      stroke(p,alpha(j%5===0?'#e8466b':ivory,br*mix*(.69+.29*sin(a+t))),w)
    }
  }
}

// 圆环以水面的透视比例向外传播，较远一侧只留下断续的反光。
function ring(x,y,rx,ry,amp,phase=0){
  if(rx<.1||amp<.005)return;
  const r=rx;
  for(let j=0;j<2;j++){
    const p=new Path2D();let f=j?0:2.65;
    for(let i=0;i<=116;i++){
      const a=i*TAU/116,k=1+.018*sin(3*a+phase)+.009*sin(6*a-2*phase);
      p.lineTo(x+rx*k*cos(a),y+ry*k*sin(a)+f)
    }
    stroke(p,alpha(j?ivory:'#bf1944',(j?.62:.26)*amp),j?1.36:2.43)
  }
  for(let j=0;j<5;j++){
    const a=j*1.255+phase*.56;
    arc(x,y,r,ry,a,a+.28+.21*sin(j+phase),alpha(ice,.85*amp),1.13+.5*sin(phase+2*j))
  }
}
function ripple(t,start,x,y,life,size,strength=1){
  const dt=t-start,p=sat(dt/life);
  if(dt<=0||p===1)return;
  const r=7+size*(1-sq(1-p)),o=fade(.14,1,p)*strength*smooth(0,.052,dt);
  ring(x,y,r,.674*r,o,dt*2);
  if(r>22)ring(x,y,r-17,.674*(r-17),o*.48,dt*2-.29)
}
function airPearl(x,y,r,a){
  if(r<.05||a<=0)return;
  ellipse(x,y,r,r*.947,rad(x+r*.13,y-r*.08,r,alpha('#f77e94',.09*a),alpha('#dc345a',.22*a),alpha(ivory,.65*a)));
  arc(x,y,r,r*.94,2.85,5.03,alpha(ice,.84*a),min(1.5,r*.33));
  ellipse(x+.37*r,y-.52*r,r*.169,r*.13,alpha(ice,.94*a))
}
function scatter(t){
  seed=178361;
  for(let j=0;j<264;j++){
    const start=rand(1.36,3.46),span=rand(.45,1.62),a=rand(0,TAU),r=rand(11,92),sz=rand(.74,2.37),n=rand(-1,1);
    const p=(t-start)/span;
    if(p<=0||p>=1)continue;
    const ox=sin(a)*29,oy=cos(a)*14-ox*.53;
    const x=537+ox+.65*r*sin(a+n*p)*p,y=482+oy+.52*r*cos(a+n*p)*p+21*p-11*sin(PI*p);
    const alpha0=sin(p*PI)**.8;
    if(j%8===0)glint(x,y,sz*5.3*alpha0,p*1.6,.83*alpha0);
    else at(x,y,a+p*3,()=>{g.fillStyle=alpha(ivory,alpha0*.97);g.fillRect(-sz*.5,-sz*.5,sz,sz)})
  }
  for(let j=0;j<27;j++){
    const start=rand(1.63,3.86),span=rand(.32,.94),x0=rand(501,575),y0=rand(466,505),sz=rand(1.46,6.36);
    const p=(t-start)/span;
    if(p<=0||p>=1)continue;
    const x=x0+sin(j*4+p*5)*4.17,y=y0-p*38;
    airPearl(x,y,sz*(1+p*.39),smooth(0,.18,p)*fade(.72,.99,p));
    if(p>.72)ring(x,y,sz*(1+6*(p-.72)),.68*sz*(1+6*(p-.72)),fade(.72,1,p)*.78,j)
  }
}
function dissolve(t){
  if(t>5.34)return;
  const down=smooth(.58,2.88,t),drop=smooth(1.34,3.58,t);
  const x=538-5.5*down+4*drop,y=456+28*down+13*drop;
  const theta=-.552-.118*down+.06*drop;
  const cut=lerp(-24,45,smooth(1.25,2.94,t)),tilt=1-.27*down-.18*drop;
  const scale=1-.08*down-.18*drop,visibility=fade(2.37,3.91,t);
  clip(basin,()=>{
    at(x,y,theta,()=>{
      g.scale(scale,tilt);
      // 机头先入水，水线沿两翼推到尾翼，水下仍有可见的折射轮廓。
      opacity(fade(1.35,2.64,t),()=>at(-10+9*down,16-13*down,0,()=>blurred(4.6-2.55*down,()=>fill(wing,'#a4103998'))));
      fog(0,0,94,71,ivory,.15*visibility);
      const planeAbove=new Path2D();
      for(let i=0;i<=30;i++){
        const u=-55+i*110/30;planeAbove.lineTo(u,cut+.185*u+1.6*sin(.139*u+5*t))
      }
      planeAbove.lineTo(56,65);planeAbove.lineTo(-56,65);planeAbove.closePath();
      if(drop>0&&visibility>0){
        opacity((.67-.34*drop)*visibility,()=>{
          at(1.5*sin(9*t),4+11*drop,.022*sin(7*t),()=>blurred(.34+drop*1.93,()=>fill(wing,'#ffe6d8')))
        })
      }
      clip(planeAbove,()=>{
        planePaint();glint(43,-1,14+6*sin(3*t),.72+t*.2,.96);glint(-42,1,9,.58,.88);
      });
      if(t>1.29&&t<2.96){
        clip(wing,()=>stroke(planeAbove,'#fffef5',3.2));
        const tip=sat(1-abs(cut-1)/11);
        if(tip>0)glint(-25+50*tip,cut,17*tip,.1,.93);
      }
    });
    scatter(t);
    ripple(t,1.38,531,461,1.63,131,.92);
    ripple(t,1.91,534,477,2.17,184,.9);
    ripple(t,2.53,542,495,2.04,166,.85);
    ripple(t,3.17,548,498,1.66,110,.64);
    ripple(t,3.86,531,484,1.28,69,.58);
    const m=smooth(1.61,2.78,t)*fade(3.09,4.67,t);
    fog(539,491,79+45*drop,54+33*drop,'#ffeacb',.23*m);
  })
}

// 勺碗、柄和它们的阴影共用同一条空间轴线。
function orient(s,f){
  at(s.x,s.y,s.a,()=>{g.transform(s.len,0,s.shear,s.wide,0,0);f()})
}
function spoonShadow(t,s){
  const up=smooth(4.48,5.86,t),above=smooth(5.5,6.65,t),wet=s.wet;
  if(t<6.61)opacity(fade(5.83,6.61,t),()=>{
    at(-9-s.lift*.17,19+s.lift*.45,0,()=>orient(s,()=>{
      blurred(16+19*up,()=>fill(spoon,alpha('#b72248',.41-.19*up)));
      if(up<.96)at(-6,-9,0,()=>blurred(4+up*18,()=>fill(spoon,alpha('#a51446',.43*(1-up)))))
    }))
  });
  if(t>5.52)clip(rimInside,()=>{
    opacity(above,()=>{
      const h=1-wet;
      at(-7-28*h,12+97*h,0,()=>orient(s,()=>{
        fog(-22,3,176+52*h,94+42*h,'#b82551',.21+.02*h);
        blurred(6+h*16,()=>fill(spoon,alpha('#a71843',.103+.016*h)))
      }));
      fog(s.x0,s.y0,100+46*h,45+30*h,'#cb1b51',.16);
    })
  })
}
function motionTrail(t,s){
  if(t<7.04)return;
  clip(basin,()=>{
    const first=vessel(touch);
    ripple(t,7.065,first.x0,first.y0,2.13,185,.97);
    ripple(t,7.31,first.x0+8,first.y0+5,1.81,140,.8);
    ripple(t,7.74,500,481,1.26,95,.51);
    seed=160946;
    for(let j=0;j<19;j++){
      const rise=rand(.12,.59),start=rand(7.075,7.53),a=TAU*rnd(),r=rand(24,104),q=rand(1,3.74);
      const p=(t-start)/rise;if(p<=0||p>=1)continue;
      const x=first.x0+r*p*cos(a),y=first.y0+.56*r*p*sin(a)-132*p*(1-p);
      airPearl(x,y,q,.93*sin(p*PI)**.45)
    }
    if(t<7.7)return;
    const move=smooth(7.73,8.7,t)*fade(16.08,17.61,t);
    for(let lane=0;lane<16;lane++){
      const p=new Path2D(),offset=rand(-55,51),life=rand(.63,1.6),width=rand(.52,2.89);
      let ox=s.x0,oy=s.y0;
      for(let j=0;j<=34;j++){
        const f=j/34,tx=max(stirStart,t-f*life),u=vessel(tx);
        const d=offset*(1+.45*f)+sin(lane+f*8+t)*5;
        const a=rotateAt(tx)+.33*f;
        const w=cos(a)*d,h=sin(a)*d*.74;
        let X=u.x0-528,Y=(u.y0-519)/.755;
        const rot=.53*f*life*move;
        ox=528+X*cos(rot)-Y*sin(rot)+w;oy=519+.755*(X*sin(rot)+Y*cos(rot))+h;
        p.lineTo(ox,oy)
      }
      const col=lane%5===0?'#fb8299':'#fffceb';
      stroke(p,lin(s.x0,s.y0,ox,oy,alpha(col,.61*move),alpha(col,.28*move),alpha(col,0)),width)
    }
    for(let j=0;j<68;j++){
      const f=(j*.3791+t*.85)%1;
      const u=vessel(t-f*1.37),k=rand(-64,64);
      const x=u.x0+cos(u.phase)*k+17*f*cos(j),y=u.y0+sin(u.phase)*k*.76-29*f;
      airPearl(x,y,rand(.75,4.36),move*sin(PI*f)*.86)
    }
  })
}
function dip(s,t){
  const {line,wet}=s;
  const surface=new Path2D(),visible=new Path2D();
  const angle=(s.shear*sin(s.a)+s.wide*cos(s.a))/max(.45,-sin(s.a)*s.len);
  const submerged=new Path2D();
  for(let i=0;i<=66;i++){
    const y=(i-33)*3,x=line-3*sq(y/83)+1.35*sin(y*.098+t*7)+.91*angle*wet*y;
    surface.lineTo(x,y);visible.lineTo(x,y);submerged.lineTo(x+2,y);
  }
  visible.lineTo(890,102);visible.lineTo(890,-102);visible.closePath();
  submerged.lineTo(-180,102);submerged.lineTo(-180,-102);submerged.closePath();
  // 水下的勺碗折射后略微偏移。深处红光吸收银白高光。
  const light=sin(.53+t*.97-s.a)*.48+.47*cos(s.phase);
  if(t>=touch){
    clip(submerged,()=>{
      g.translate(line,0);g.scale(1-.235*wet,1-.046*wet);g.translate(-line,0);
      opacity(.74-.44*wet,()=>metal(light));
      clip(spoon,()=>{
        fill(spoon,lin(-125,0,69,0,alpha('#ffc7c6',.20*wet),alpha('#ffa4ae',.11*wet),alpha('#ffe9dd',.3*wet)));
        for(let i=0;i<6;i++){
          const aft=4-23*i+6*cos(t*3+i);
          stroke('M'+aft+' -83 q-17 31 8 70 t-12 129',alpha(ice,.145*wet),1.25)
        }
        stroke(surface,'#ffede2af',5)
      });
    })
  }
  clip(visible,()=>{
    at(-2,-1,0,()=>fill(spoon,alpha('#bf2a50',.42)));
    metal(light);
    clip(spoon,()=>{
      // 勺柄上的条状反光随翻转移动。
      const k=cos(t*1.43)+sin(s.phase);
      const flare=664-344*smooth(4.66,6.85,t)+178*sin(1.9*t);
      fog(flare,-9+7*k,141,26,ice,.49+.24*k);
      fog(-24+21*k,-29+33*light,118,29,ivory,.31,.2*k);
      fill(spoon,lin(0,-64,0,76,alpha(ice,.22*s.raise),alpha('#ff8d85',.1*s.raise),alpha('#c52450',.31*s.raise)));
      stroke('M123 -17 Q453 -4 811 -26',alpha(ice,.46+.22*light),1.5);
      if(t>touch){
        stroke(surface,alpha('#cb3150',.47),6);
        stroke(surface,alpha(ice,.91),2.4)
      }
    });
    glint(132,-13,27+12*sin(3*t),-.65+.22*light,.97);glint(740,-24,25+11*sin(3.06*t),-.52,.92);
    glint(-53,-74,25,.32,.96);glint(32,52,21,.25,.87);
    const u=segment(4.04,5.42,t);
    if(u>0&&u<1)glint(786-670*u,-22+10*u,45*sin(PI*u),.58,.99)
  })
}
function utensil(t,s){
  if(t<touch)orient(s,()=>dip(s,t));
  else clip('M-120 -400 H1190 V461 H889 C875 603 707 701 521 701 C319 701 153 588 152 426 H-120Z',()=>orient(s,()=>dip(s,t)));
  if(t>=touch){
    clip(basin,()=>{
      const m=smooth(touch,7.25,t),r=23+39*sin(PI*s.wet*.66)+6*cos(s.phase*2)**2;
      const x=s.x0,y=s.y0;
      fog(x,y,1.7*r,.60*r,ivory,.47*m);
      for(let j=0;j<4;j++){
        const d=r+j*8.2,a=.27*sin(3*t+j);
        arc(x,y,d,.273*d,.19+a,2.87+a,alpha(ivory,m*(.83-.17*j)),2.73-j*.47);
        arc(x,y,d,.27*d,2.84+a,3.41+a,alpha('#e52249',.24*m),1.3)
      }
      seed=93481;
      for(let j=0;j<33;j++){
        const a=rand(-.15,PI+.1),p=(rand(0,3)+t*.94)%1,d=r+rand(-6,24)*p;
        const sx=x+d*cos(a),sy=y+d*.264*sin(a);
        const size=rand(1.12,4.21)*sin(p*PI);
        airPearl(sx,sy,size,m*.95);
        if(j%9===0)glint(sx,sy,size*4,.16*t+j,.87*m)
      }
    })
  }
}

// 分层缓存静止的瓷器与外景。p5.js 画布只重算当前时刻的云、水和动作。
const hq=new URLSearchParams(location.search).has('hq'),compact=innerWidth<680;
let canvas,board,sky,upper,cloudLayer,reflection,dry,stars,paper;
const cacheScale=hq?2.04:compact?1:1.28;
function cache(x,y,w,h,fn,rx=cacheScale,ry=rx){
  const old=g,oldScale=R;
  const c=document.createElement('canvas');
  c.width=Math.round(w*rx);c.height=Math.round(h*ry);
  g=c.getContext('2d');R=rx;
  g.scale(c.width/w,c.height/h);g.translate(-x,-y);g.lineCap=g.lineJoin='round';
  fn();g=old;R=oldScale;
  return {c,x,y,w,h}
}
function display(p){g.drawImage(p.c,p.x,p.y,p.w,p.h)}
function prepare(){
  seed=436909;noiseInit();
  sky=cache(-163,-140,1220,1630,()=>{
    wash('#ffd8d4');backdrop();cumulus('high',.052);saucer();handle();bodyGlaze();porcelain();
  });
  seed=67482;reflection=cache(161,227,727,563,()=>sea(true));
  seed=67482;dry=cache(161,227,727,563,()=>sea(false));
  const res=hq?928:compact?388:524;
  cloudLayer=cache(176,134,704,650,()=>{
    cumulus('highWisp',-.07,.94);cumulus('right',.023);cumulus('left',.014);
    cumulus('south',.034,.94);cumulus('small',.08,.94);
  },res/704,res/650).c;
  fluid=makeFluid();
  stars=cache(138,134,762,622,()=>{
    fog(444,653,129,95,'#ffe1c5',.19);
    dust(423,603,81,147,1734,1.38,.47);
    dust(688,334,162,133,1674,1.24,-.35);
    dust(602,389,49,96,615,1.31,.53);
    dust(467,501,55,87,401,1.25,.35);
    dust(368,382,109,96,1388,1.1,.97);
    splinters()
  });
  upper=cache(-157,-106,1208,1598,()=>{
    accents();glowFinish();
    cumulus('west',.06);cumulus('east',-.046);cumulus('dawn',.065);cumulus('dawnLow',.049)
  });
  const p=document.createElement('canvas');p.width=p.height=457;
  const c=p.getContext('2d'),I=c.createImageData(457,457);
  for(let i=0;i<I.data.length;i+=4){
    const v=(rnd()+rnd()+rnd()-1.5)*12+3*n2((i>>2)%457*.54,(i/1828)*.61);
    I.data[i]=I.data[i+1]=I.data[i+2]=v<0?0:255;
    I.data[i+3]=abs(v)*1.29
  }
  c.putImageData(I,0,0);paper=board.createPattern(p,'repeat')
}
function scene(t){
  const s=vessel(t);
  display(sky);
  clip(rimInside,()=>{
    const q=smooth(7.57,9.16,t);
    if(q<1)display(reflection);
    opacity(q,()=>display(dry));
    whirl(t,s);
    opacity(fade(7.33,9.08,t),()=>display(stars));
    clip(basin,()=>flecks(t));
    dissolve(t);
    motionTrail(t,s)
  });
  display(upper);
  spoonShadow(t,s);utensil(t,s);
  const pulse=(1+cos(t*2.13))*.5;
  glint(760,633,21+13*pulse,.61+.11*t,.79);
  glint(259,189,22+15*(1-pulse),.21+.13*t,.82);
  glint(378,687,11+14*sin(t*1.26)**2,.24+.2*t,.86)
}
function paint(t){
  t=max(0,min(t,duration));
  const [x,y,k,a]=dolly(t);
  g=board;g.save();g.scale(R,R);
  g.translate(500,H*.5);g.rotate(PI*a/180);g.scale(k,k);g.translate(-x,-y);
  scene(t);g.restore();
  // 柔粉色调、胶片纸纹。颗粒固定在屏幕坐标上，慢镜头中不会闪烁。
  g.save();g.globalCompositeOperation='screen';g.fillStyle='#510f09';g.fillRect(0,0,g.canvas.width,g.canvas.height);
  g.globalCompositeOperation='source-over';g.globalAlpha=.77;g.fillStyle=paper;g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore()
}
function build(){
  pixelDensity(1);const w=hq?1080:compact?540:756;
  canvas=createCanvas(w,w*4/3);noLoop();board=drawingContext;R=w/W;
  board.imageSmoothingQuality='medium';board.lineCap=board.lineJoin='round';
  if(document.getElementById('frame'))canvas.parent('frame');
  prepare();paint(0);
  window.cupFilm={duration,paint,canvas:canvas.elt};
  if(!new URLSearchParams(location.search).has('thumb')&&typeof mountCup==='function')mountCup(window.cupFilm)
}
return {build}
})();
function setup(){CloudCup.build()}
function draw(){if(window.cupFilm?.tick)window.cupFilm.tick()}
