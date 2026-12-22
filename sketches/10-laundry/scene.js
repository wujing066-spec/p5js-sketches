const W=750,H=1000,paper='#f8f9f6';
const wine='#6b3037',rose='#d4a59a';
let c=document.querySelector('canvas').getContext('2d');
const threads=[
  'THE AIR IS FULL OF QUIET THINGS   CLOTH CATCHES THE LIGHT   ',
  'TURN THE CUFFS INSIDE OUT   LEAVE THE WHITE SPACE FOR THE WIND   ',
  'A LINE BETWEEN TWO WINDOWS   THE LAUNDRY DRIES IN ITS OWN TIME   ',
  'WASH RINSE HANG FOLD   A SOFT PATTERN IN THE AFTERNOON   ',
  'WHEN THE WIND PASSES THROUGH THE SHEET   THE SHADOW MOVES   '
];
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function word(value,x,y,size,color,alpha=1,rotation=0,weight=700){
  c.save();c.translate(x,y);c.rotate(rotation);
  c.globalAlpha=alpha;c.fillStyle=color;c.font=weight+' '+size+'px Consolas, "Courier New", monospace';
  c.textBaseline='middle';c.textAlign='left';c.fillText(value,0,0);c.restore();
}
function clipPeg(x,y,slant=0){
  const letters='KETRFLHN';
  const index=(Math.floor(x*.3+y*.7)+letters.length)%letters.length;
  const rotation=(90+((Math.floor(x+y*2)+slant*4+62)%31))*Math.PI/180;
  c.save();c.translate(x,y+1);c.rotate(rotation);
  c.font='700 18px Consolas, "Courier New", monospace';
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=wine;c.fillText(letters[index],0,0);
  c.restore();
}
function rope(points,seq,flex=0){
  const [a,b,d,e]=points;
  let dist=0,old=a,n=0;
  for(let i=0;i<=640;i++){
    const t=i/640,u=1-t;
    const x=u**3*a[0]+3*u*u*t*b[0]+3*u*t*t*d[0]+t**3*e[0];
    const y=u**3*a[1]+3*u*u*t*b[1]+3*u*t*t*d[1]+t**3*e[1]+Math.sin(Math.PI*t)*flex;
    dist+=Math.hypot(x-old[0],y-old[1]);
    if(dist>3.45){
      const angle=Math.atan2(y-old[1],x-old[0]);
      word(threads[seq][n%threads[seq].length],x,y,5.35,wine,.91,angle);
      n++;dist=0;
    }
    old=[x,y];
  }
}
const clothes=[
  {d:'M39 126 Q107 149 185 117 C188 173 195 211 205 263 Q126 284 44 270 Q46 195 39 126Z',
   box:[39,115,207,277],color:'#b5676c',shade:'#943b45',s:1,alpha:.52},
  {d:'M281 121 Q326 135 374 114 C377 153 391 172 403 194 L351 213 L330 166 L316 221 L264 215 Q275 150 281 121Z',
   box:[263,113,405,224],color:'#676763',shade:'#434340',s:3,alpha:.54},
  {d:'M489 123 Q558 145 647 127 L666 225 C620 210 574 213 507 235Z',
   box:[487,121,668,237],color:'#747470',shade:'#474744',s:6,alpha:.48},
  {d:'M90 177 Q143 180 193 173 C187 220 177 245 180 275 L195 316 L162 326 L141 275 L116 269 L99 332 L67 327 Q78 239 90 177Z',
   box:[64,170,197,334],color:'#383635',shade:'#211f1e',s:10,alpha:.91,
   folds:['M101 189 Q109 225 101 271','M181 189 Q171 236 181 281']},
  {d:'M231 166 Q279 193 351 153 L364 293 Q302 308 225 294Z',
   box:[224,153,365,310],color:'#b8565c',shade:'#823d44',s:8,alpha:.71,
   folds:['M243 184 Q251 229 239 272','M350 169 Q339 214 352 280']},
  {d:'M396 157 Q476 179 550 143 C562 198 582 266 593 330 Q510 341 418 317Z',
   box:[396,143,595,342],color:'#b96a70',shade:'#9d5157',s:14,alpha:.54},
  {d:'M610 178 Q657 182 710 155 C708 197 722 265 736 299 L722 310 Q697 280 686 244 Q658 257 623 255Z',
   box:[608,155,738,311],color:'#ab6267',shade:'#9b454d',s:12,alpha:.53},
  {d:'M212 172 L223 172 Q215 207 221 225 L223 263 Q220 288 210 292 L203 287 Q211 267 207 244Z',
   box:[202,170,226,294],color:'#282421',shade:'#252321',s:28,alpha:.96,pitch:4.3},
  {d:'M197 173 L205 172 Q200 205 204 229 Q204 256 188 272 L180 268 Q192 245 191 220Z',
   box:[180,171,207,273],color:'#262221',shade:'#302823',s:21,alpha:.92,pitch:4.0},
  {d:'M560 178 L569 177 Q564 214 568 239 Q565 268 553 278 L547 273 Q555 246 553 221Z',
   box:[546,176,571,278],color:'#332624',shade:'#292120',s:18,alpha:.92,pitch:4.0},
  {d:'M572 175 L580 175 Q577 214 583 234 Q583 255 575 269 L568 266 Q575 235 571 218Z',
   box:[568,173,585,272],color:'#2b2322',shade:'#201d1c',s:30,alpha:.93,pitch:4.0},
  {d:'M111 330 Q165 351 236 332 C231 383 226 427 211 475 L204 506 L187 506 L185 473 Q192 425 177 397 L159 395 L129 451 L110 482 L88 477 Q93 459 103 428 Q105 380 111 330Z',
   box:[87,330,237,509],color:'#a9555c',shade:'#89434b',s:32,alpha:.78,
   folds:['M113 338 Q119 388 159 391 Q198 380 232 344','M115 348 L122 397 L146 408','M229 348 L207 399 L186 390','M89 474 L111 480','M188 498 L205 500']},
  {d:'M263 343 L269 342 Q264 390 260 423 C258 444 268 454 278 446 Q287 435 289 407 L302 346 L308 347 Q306 394 300 428 Q298 459 305 481 Q282 482 251 466 C252 434 253 398 263 343Z',
   box:[250,341,310,485],color:'#2d2928',shade:'#201e1c',s:36,alpha:.90,pitch:4.2,
   folds:['M255 459 Q279 468 299 470','M254 464 Q278 473 303 474']},
  {d:'M361 344 Q406 368 454 345 Q446 385 450 417 Q445 461 454 490 L453 528 L436 527 Q429 484 428 461 Q407 474 391 460 Q385 482 376 512 L359 505 Q368 475 369 444 Q365 398 361 344Z',
   box:[357,343,457,529],color:'#b64b58',shade:'#822e3f',s:42,alpha:.91,
   folds:['M376 362 Q387 401 380 448','M441 364 Q429 401 431 447']},
  {d:'M489 332 Q561 333 637 290 C645 340 665 393 680 466 Q603 478 528 500 C520 451 502 390 489 332Z',
   box:[486,288,682,502],color:'#4e4d49',shade:'#282925',s:50,alpha:.94,
   folds:['M500 333 Q512 358 517 389','M635 301 Q646 369 666 425','M531 493 Q601 471 676 462']}
];
const washes=[
  [rose,wine],[wine,rose],[rose,wine],
  [wine,wine],[rose,wine],[rose,wine],
  [rose,wine],[wine,wine],[wine,wine],[wine,wine],[wine,wine],
  [rose,wine],[wine,wine],[rose,wine],[wine,wine]
];
function garmentCells(item,index){
  const {box,s,alpha}=item;
  const [color,shade]=washes[index];
  const [x0,y0,x1,y1]=box;
  const cells=[];
  const random=seeded(s),pitch=item.pitch??5.0;
  const size=item.pitch?5.4:6.4;
  for(let j=0,y=y0+2;y<y1+3;j++,y+=pitch){
    const row=threads[(j+s)%threads.length];
    for(let i=0,x=x0-2;x<x1;i++,x+=size*.58){
      const u=(x-x0)/(x1-x0),v=(y-y0)/(y1-y0),n=random();
      const fold=Math.sin(u*33+Math.sin(v*4+s)*1.43);
      if(n<.045||fold>.92&&n<.13)continue;
      const tilt=Math.sin(u*Math.PI)*Math.sin(v*2.7+s)*3.25;
      const value=row[(i+j*3)%row.length];
      if(value===' ')continue;
      cells.push({value,x,y:y+tilt,size,color:fold<-.74?shade:color,
        opacity:Math.min(1,alpha*(.77+.24*n+.08*Math.max(0,-fold))),weight:fold<-.45||s>=32?700:500});
    }
  }
  return cells;
}
function garment(item,index,cells=garmentCells(item,index)){
  c.save();
  c.clip(new Path2D(item.d));
  for(const glyph of cells){
    if(!glyph.removed)word(glyph.value,glyph.x,glyph.y,glyph.size,glyph.color,glyph.opacity,0,glyph.weight);
  }
  c.restore();
}
const rows=[
  {offset:-9,range:[0,3],points:[[-6,111],[232,138],[481,105],[757,125]],
    pegs:[[40,126,-1],[184,118,2],[281,122,-2],[374,115,1],[489,124,-1],[647,127,1]]},
  {offset:24,range:[3,11],points:[[-4,164],[256,197],[536,123],[758,148]],
    pegs:[[90,177,-1],[193,173,1],[232,166,-1],[351,154,1],[397,158,-1],[550,144,2],
      [611,178,-1],[710,156,1],[197,174,0],[212,172,1],[562,177,-1],[574,176,1]]},
  {offset:49,range:[11,11],points:[[-5,205],[261,215],[444,332],[755,249]],pegs:[]},
  {offset:79,range:[11,15],points:[[-10,277],[252,389],[488,370],[762,239]],
    pegs:[[111,330,1],[236,332,2],[264,344,-1],[305,347,2],[361,344,0],[454,346,2],[489,333,-1],[637,291,-3]]}
];
if(typeof p5==='undefined'){
c.fillStyle=paper;c.fillRect(0,0,W,H);
for(const [index,row] of rows.entries()){
  c.save();c.translate(0,row.offset);
  rope(row.points,index);
  for(let i=row.range[0];i<row.range[1];i++)garment(clothes[i],i);
  for(const peg of row.pegs)clipPeg(...peg);
  c.restore();
}
const scatter=seeded(594);
for(const [cx,tip,spread,color,count] of [
  [158,592,58,rose,30],[265,574,43,wine,19],[424,614,58,rose,36],[606,591,62,wine,24]
]){
  for(let j=0;j<count;j++){
    const n=scatter(),distance=n<.58?scatter()*127:102+scatter()*235;
    const x=cx+(scatter()+scatter()-1)*spread*(.14+distance/306);
    const y=tip+11+distance*.73;
    const text=threads[j%threads.length].replaceAll(' ','');
    word(text[(scatter()*text.length)|0],x,y,5.3+scatter()*2,color,.27+scatter()*.44,(scatter()-.5)*1.8);
  }
  for(let j=0;j<30;j++){
    const x=cx+(scatter()+scatter()-1)*spread*(.77+scatter()*.43);
    const y=916-scatter()**2*23+Math.sin(x*.035)*1.7;
    const glyph='FOLDWINDCLOTH'[(scatter()*13)|0];
    word(glyph,x,y,5.5+scatter()*1.8,color,.29+scatter()*.55,(scatter()-.5)*3.2);
  }
}
window.laundryPreviewReady=true;
}
