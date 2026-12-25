const Film=(()=>{
const {sin,cos,PI,sqrt,max,min,abs,pow,exp}=Math,TAU=PI*2,cl=(a,l=0,h=1)=>max(l,min(h,a)),lerp=(a,b,t)=>a+(b-a)*t,s=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},V=(a,b,t=1)=>a.map((x,i)=>x+t*b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((m,x,i)=>m+x*b[i],0);
let seed=1210707;function rnd(a=0,b=1){seed=(1664525*seed+1013904223)>>>0;return lerp(a,b,seed/4294967296)}
let gl,gb,vao,prog,dep,F,sh,cv,ctx,W,H,cam,time,fall,mat=[],id=0;const thumb=new URLSearchParams(location.search).has('thumb'),M=thumb?1024:2048;
let multisample,focusBuffer,imageTex,zTex,lensShader,focus;
function initGL(){
 cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const g=gl=cv.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:false});
 if(!g){
   const message=document.createElement('p');
   message.textContent='这本立体书需要 WebGL 2。请开启浏览器的图形加速后刷新。';
   document.querySelector('main').replaceChildren(message);
   return false
 }
 function build(v,frag){
 let p=g.createProgram();for(let [t,code] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,frag]]){
 let a=g.createShader(t);g.shaderSource(a,'#version 300 es\nprecision highp float;\n'+code);g.compileShader(a);if(!g.getShaderParameter(a,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(a));g.attachShader(p,a)}
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p}
 const v=`layout(location=0) in vec3 pos; layout(location=1) in vec2 st; layout(location=2) in float l;
 out vec2 uv;out vec3 wp;out float light;out vec3 sc;
 uniform vec3 right,up,eye,sight;uniform float mag;
 void main(){uv=st;light=l;
 float k=clamp(abs(pos.x)/2.98,0.,1.);
 float h=(sin(3.14159*pow(k,.79))*.137-.014*k)*smoothstep(-.005,.369,pos.z)*(1.-smoothstep(.47,1.14,pos.z));
 wp=pos+vec3(0.,0.,h);
 sc=vec3(dot(wp,vec3(.84,.542,0.))*.128, dot(wp,vec3(-.43,.665,.607))*.145, -dot(wp,vec3(-.33,.51,.793))*.119);`;
 const h=`in vec2 uv;in vec3 wp;in float light;in vec3 sc;uniform sampler2D tex;`;
 dep=build(v+'gl_Position=vec4(sc,1.);}',h+'void main(){if(texture(tex,uv).a<.46)discard;}');
 prog=build(v+`vec3 p=wp-eye;float z=dot(p,sight);gl_Position=vec4(mag*dot(p,right),mag*.75*dot(p,up),z*1.012-.7,z);}`,h+`
 uniform highp sampler2DShadow shadowMap;uniform float dusk,tm,kind;out vec4 col;
 float noise(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 void main(){
 vec4 a=texture(tex,uv);if(a.a<.46)discard;vec3 b=a.rgb;
 vec3 q=sc*.5+.5;float vis=0.;q.z-=.00075;
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)vis+=texture(shadowMap,q+vec3(float(i),float(j),0.)*.00062);
 vis*=.04;vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));float lam=abs(dot(n,vec3(-.33,.51,.793)));
 float bright=.85+.24*lam;float leaf=sin(wp.x*2.+wp.y*3.+tm*.74+sin(4.*wp.y+tm))*.5+.5;
 float grain=noise(gl_FragCoord.xy)-.5;
 vec3 c=b*bright*mix(vec3(.57,.62,.75),vec3(1.),vis)*light;
 c+=vec3(.074,.064,.001)*leaf*vis*(1.-dusk);
 c+=vec3(.1,.022,.047)*dusk*max(0.,.7-.22*wp.x);
 if(kind==1.){
 float g=exp(-pow(abs(uv.x+.6*uv.y-1.75+tm*.54)*6.,2.));c+=g*b.r*vec3(.54,.48,.39); }
 if(kind==2.){c+=(.23+.21*leaf)*smoothstep(.78,.99,b.r)*vec3(1.,.82,.53);}
 if(kind==3.){c=mix(c,vec3(1.,1.,.94),.55);}
 if(kind==6.){
   float shine=pow(abs(cos((uv.x-13.)*.225+tm*.04)),8.);
   float win=noise(floor(uv*vec2(8.,6.)));
   float glint=pow(max(0.,cos(uv.x*.88-uv.y*.173+tm*3.14)),18.);
   float lit=smoothstep(.83,.9,win);
   c=b*vec3(1.06,1.,.93)*(.52+.45*abs(n.z)+.28*shine+win*.13)+lit*vec3(.25,.23,.21);
   c+=glint*vec3(.54,.54,.44)*(.9-.6*win);
   c+=vec3(.28,.173,.019)*smoothstep(.62,1.,b.g)+shine*vec3(.24,.14,.067);
 }
 if(kind==5.){
   float f=pow(abs(n.x),1.8);
   float crest=sin(25.*uv.x+6.*uv.y+tm*2.)*.5+.5;
   float coat=sin(uv.y*760.+sin(uv.x*88.+tm)*3.+tm*4.);
   c+=vec3(1.,.8,.5)*f*(.08+.2*pow(crest,8.));
   c+=vec3(.9,1.,1.)*step(.1,b.b-b.r)*pow(.5+.5*coat,28.)*.115*pow(crest,3.);
 }
 if(light>2.38)c=mix(b,vec3(1.,.91,.71),.56);
 c=(c-.4)*1.07+.4; c=mix(vec3(dot(c,vec3(.27,.62,.11))),c,1.09);
 col=vec4(c+grain*.049,1.);}`);
 gb=g.createBuffer();vao=g.createVertexArray();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,gb);
 for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,[3,2,1][i],g.FLOAT,false,24,[0,12,20][i])}
 F=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,F);sh=g.createTexture();g.bindTexture(g.TEXTURE_2D,sh);
 g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,M,M,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
 for(let [key,value] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]])g.texParameteri(g.TEXTURE_2D,key,value);
 g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,sh,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);g.bindFramebuffer(g.FRAMEBUFFER,null);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
 multisample=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,multisample);
 for(let [key,fmt] of [[g.COLOR_ATTACHMENT0,g.RGBA8],[g.DEPTH_ATTACHMENT,g.DEPTH_COMPONENT24]]){
 const r=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,r);g.renderbufferStorageMultisample(g.RENDERBUFFER,4,fmt,W,H);g.framebufferRenderbuffer(g.FRAMEBUFFER,key,g.RENDERBUFFER,r)}
 function tex2(type,format,ty,key){
 let t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,type,W,H,0,format,ty,null);
 for(let k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);
 for(let k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);
 g.framebufferTexture2D(g.FRAMEBUFFER,key,g.TEXTURE_2D,t,0);return t}
 focusBuffer=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,focusBuffer);
 imageTex=tex2(g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,g.COLOR_ATTACHMENT0);
 zTex=tex2(g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT,g.DEPTH_ATTACHMENT);
 g.bindFramebuffer(g.FRAMEBUFFER,null);
 lensShader=build(`out vec2 st; void main(){st=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(st*2.-1.,0.,1.);}`,
 `in vec2 st;uniform sampler2D scene;uniform highp sampler2D depth;uniform float plane,aperture;out vec4 frag;
 void main(){
 vec4 mid=texture(scene,st);if(mid.a<.003){frag=vec4(0.);return;}
 float z=.7/(2.012-texture(depth,st).r*2.);
 float r=clamp((abs(z-plane)-.23)*aperture,0.,.019);
 vec4 allp=mid;float tot=1.;
 if(r>.00048)for(int i=0;i<48;i++){
   float f=float(i)+.5,a=f*2.39996;
   vec2 tap=st+vec2(cos(a),sin(a)*.75)*sqrt(f/48.)*r;
   vec4 q=texture(scene,tap);float d=.7/(2.012-texture(depth,tap).r*2.);
   float k=smoothstep(.1,.6,q.a)*(1.-smoothstep(.55,2.3,abs(z-d)));allp+=q*k;tot+=k;
 }
 frag=allp/tot;
 }`)
}
function tile(w,h,fn,kind=0){
 let b=document.createElement('canvas');b.width=w;b.height=h;let c=b.getContext('2d',{willReadFrequently:true});c.lineCap=c.lineJoin='round';fn(c,w,h);
 let g=gl,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,b);
 for(let a of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,g.CLAMP_TO_EDGE);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.generateMipmap(g.TEXTURE_2D);
 let m={t,kind,list:[]};mat.push(m);return m
}
function quad(m,a,b,c,d,k=1,u=0,v=0,U=1,Y=1){
 let l=m.list;function put(p,x,y){l.push(p[0],p[1],p[2],x,y,k)}
 put(a,u,v);put(b,U,v);put(c,U,Y);put(a,u,v);put(c,U,Y);put(d,u,Y)
}
function mesh(m,n,r,fn,k=1,uv=[0,0,1,1]){
 let dots=[];for(let j=0;j<=r;j++){let a=[];for(let i=0;i<=n;i++)a.push(fn(i/n,j/r));dots.push(a)}
 const [x,y,X,Y]=uv;
 for(let j=0;j<r;j++)for(let i=0;i<n;i++)quad(m,dots[j][i],dots[j][i+1],dots[j+1][i+1],dots[j+1][i],k,lerp(x,X,i/n),lerp(y,Y,j/r),lerp(x,X,(i+1)/n),lerp(y,Y,(j+1)/r))
}
function camera(x,y,z,w,az,el,roll,ratio=1.65){
 const a=az*PI/180,e=el*PI/180,u=[cos(a),sin(a),0],v=[-sin(a)*sin(e),cos(a)*sin(e),cos(e)],d=[-sin(a)*cos(e),cos(a)*cos(e),-sin(e)],dist=w*ratio;
 focus=dist;cam={right:V(mul(u,cos(roll)),v,sin(roll)),up:V(mul(v,cos(roll)),u,-sin(roll)),eye:V([x,y,z],d,-dist),sight:d,mag:2*dist/w}
}
function project(a){const r=V(a,cam.eye,-1),d=dot(cam.sight,r),k=.5*cam.mag/d;return [.5+k*dot(cam.right,r),2/3-k*dot(cam.up,r),d]}
function render(){
 let g=gl,all=[];for(let m of mat){m.start=all.length/6;m.len=m.list.length/6;for(let x of m.list)all.push(x);m.list.length=0}
 g.bufferData(g.ARRAY_BUFFER,new Float32Array(all),g.DYNAMIC_DRAW);
 function pass(p){
 g.useProgram(p);const u=n=>g.getUniformLocation(p,n);
 if(p===prog){
 for(let key of ['eye','right','sight','up'])g.uniform3fv(u(key),cam[key]);
 g.uniform1f(u('mag'),cam.mag);g.uniform1f(u('tm'),time);g.uniform1f(u('dusk'),fall);
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,sh);g.uniform1i(u('shadowMap'),1)
 }
 g.activeTexture(g.TEXTURE0);g.uniform1i(u('tex'),0);
 for(let m of mat)if(m.len){g.bindTexture(g.TEXTURE_2D,m.t);if(p===prog)g.uniform1f(u('kind'),m.kind);g.drawArrays(g.TRIANGLES,m.start,m.len)}
 }
 g.bindFramebuffer(g.FRAMEBUFFER,F);g.viewport(0,0,M,M);g.clear(g.DEPTH_BUFFER_BIT);pass(dep);
 g.bindFramebuffer(g.FRAMEBUFFER,multisample);g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.DEPTH_BUFFER_BIT|g.COLOR_BUFFER_BIT);pass(prog);
 g.bindFramebuffer(g.READ_FRAMEBUFFER,multisample);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,focusBuffer);
 g.blitFramebuffer(0,0,W,H,0,0,W,H,g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT,g.NEAREST);
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.disable(g.DEPTH_TEST);g.useProgram(lensShader);
 const u=k=>g.getUniformLocation(lensShader,k);
 g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,imageTex);g.uniform1i(u('scene'),0);
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,zTex);g.uniform1i(u('depth'),1);
 let dist=focus;
 let bird=crane(time,0),track=s(2.22,3.03,time)*(1-s(4.33,5.13,time)),edge=s(5.93,6.48,pt)*(1-s(6.84,7.66,pt));
 let cat=s(13.38,14.12,time)*(1-s(15.35,15.75,time)),boat=s(15.27,15.75,time)*(1-s(17.27,18.17,time));
 let lake=1-s(.9,2.21,time);
 dist=lerp(dist,project([bird.xx,bird.yy,bird.zz])[2],track);
 dist=lerp(dist,project([0,-.39,1.85])[2],s(7.98,9.14,time)*(1-s(10.04,11.1,time)));
 dist=lerp(dist,project(catTrack(time))[2],cat);
 dist=lerp(dist,project([-.22+.25*(time-14),-.425-.33*sin((time-14)*.89),.676])[2],boat);
 dist=lerp(dist,project([-1.19+.75*s(0,1.65,time),.02,.78])[2],lake);
 dist=lerp(dist,project(leaf(2.58,-1.65))[2],edge);
 if(micro)dist=focus+shift;
 g.uniform1f(u('plane'),dist);g.uniform1f(u('aperture'),micro||.00094+.00225*track+.00049*cat+.0027*boat+.0016*lake+.00047*edge+.00036*fall);
 g.drawArrays(g.TRIANGLES,0,3);g.enable(g.DEPTH_TEST);g.activeTexture(g.TEXTURE0);ctx.drawImage(cv,0,0,W,H)
}

const A={};
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function wash(c,y,Y,...cols){let g=c.createLinearGradient(0,y,0,Y);cols.forEach((x,i)=>g.addColorStop(i/(cols.length-1),x));return g}
function path(c,d,b,o,w=1){let p=new Path2D(d);if(b){c.fillStyle=b;c.fill(p)}if(o){c.strokeStyle=o;c.lineWidth=w;c.stroke(p)}}
function oval(c,x,y,a,b,col,ang=0,o=null,l=1){c.beginPath();c.ellipse(x,y,a,b,ang,0,TAU);if(col){c.fillStyle=col;c.fill()}if(o){c.strokeStyle=o;c.lineWidth=l;c.stroke()}}
function stars(c,w,h,n,colors){for(let i=0;i<n;i++)oval(c,rnd(0,w),rnd(0,h),rnd(.3,2.5),rnd(.4,2.2),colors[i%colors.length])}
function lake(c,w,h,r){
 box(c,wash(c,0,h,...(r?['#ffbd97','#fff0cf','#fff6e4']:['#c2f4dc','#efffdd','#fff7e8'])),0,0,w,h);
 c.save();c.beginPath();for(let j=0;j<2;j++)for(let i=0;i<=80;i++){let y=115+(j?80-i:i)*12;knot(j,y,i)}
 function knot(j,y,i){let x=1000+(j?1:-1)*(790+70*sin(.016*y)+47*cos(y*.039)-.0013*(y-530)**2);c.lineTo(x,y)}
 c.closePath();c.clip();box(c,wash(c,60,1210,...(r?['#9d6eba','#fe9883','#ffdd90','#c496c3']:['#0a594f','#157b7a','#26bbb2','#91dacc'])),0,0,w,h);
 for(let j=0;j<6200;j++){let x=rnd(0,w),y=rnd(0,h);box(c,['#fffbb077','#ffffff3b','#eedf8638','#3362b32c'][j%4],x,y,rnd(1,43),rnd(.5,4))}
 for(let [x,y] of r?[[680,530]]:[[560,569],[1410,560],[934,931]]){
 for(let j=0;j<6;j++)oval(c,x,y,89+j*26,52+j*12,null,0,'#fffbdda6',j===1?8:3);
 for(let j=0;j<150;j++)box(c,'#fff9a990',x+rnd(-42,42),y+rnd(0,220),rnd(5,50),3)
 }
 c.restore();for(let j=0;j<10;j++)oval(c,1000,533,928+j*6,550+j*4,null,0,'#4b96783a',j===5?3:1);
 for(let i=0;i<480;i++){let x=rnd(310,1660),y=rnd(409,1060);oval(c,x,y,rnd(.5,7.3),rnd(.5,2.7),['#fff3c4d9','#fffbc98c','#fff7ddcb'][i%3])}
 if(!r){for(let j=0;j<400;j++){let x=rnd(-280,280),y=rnd(-400,400);oval(c,300+x,720+y,4+rnd(0,12),7+rnd(0,26),['#14607a29','#29871c24','#fff57880'][j%3],-1)}}
 stars(c,w,h,51000,['#39529414','#ffffff45']);
 let shd=c.createLinearGradient(920,0,1080,0);shd.addColorStop(0,'#37234900');shd.addColorStop(.5,'#33182f5c');shd.addColorStop(1,'#07072e00');box(c,shd,920,0,160,h);
 for(let i=0;i<40;i++){let x=rnd(124,1890),y=rnd(870,1300);oval(c,x,y,rnd(5,14),rnd(12,24),r?'#ff8446ab':'#ffb4c9cd',rnd(0,5))}
}
function textures(){
 const fill=(key,color,type=0)=>A[key]=tile(8,8,c=>box(c,color,0,0,8,8),type);
 fill('navy','#152047');fill('paper','#fcf0d9');fill('lemon','#fff9e4',3);fill('sun','#ffeb80',3);fill('rose','#ff9eb4',2);fill('lava','#ff6138',2);fill('gold','#ffce68',2);fill('brick','#b44941');fill('mist','#7266af');fill('teal','#308e93');

 A.edge=tile(1024,128,(c,w,h)=>{box(c,'#eddebb',0,0,w,h);for(let i=0;i<47;i++)box(c,i%4?'#fff4dc70':'#7f5a5570',0,rnd(0,h),w,rnd(.5,4));stars(c,w,h,9000,['#925e3b28','#fff6dc77'])});
 A.lake=tile(2000,1400,(c,w,h)=>{lake(c,w,h,0);filigree(c,w,h,0)},5);A.sunset=tile(2000,1400,(c,w,h)=>{lake(c,w,h,1);filigree(c,w,h,1)},5);
 A.willow=tile(1000,1180,oldWillow);A.maple=tile(500,500,forest);
 for(let i=0;i<6;i++)A['hill'+i]=tile(1000,490,(c,w,h)=>hills(c,w,h,i));
 A.disc=tile(512,512,c=>oval(c,256,256,255,255,wash(c,0,512,'#fff99d','#ffb251')),3);
 A.leaf=tile(200,200,c=>path(c,"M96 196 L102 133 L23 151 L55 119 L0 59 L67 82 L61 11 L94 51 L115 0 L126 74 L182 39 L149 92 L199 111 L125 132 L109 125 Z",wash(c,0,200,"#f73c54","#f73017","#ff9413"),"#ffe2a1",4));
 A.petal=tile(128,128,c=>path(c,'M64 127Q-24 15 46 6L66 20Q112 -27 113 49Q98 104 64 127Z','#ffb7cc','#ffedf1',6));

 A.wall=tile(300,200,c=>{box(c,'#9b3444',0,0,300,200);for(let j=0;j<5;j++)box(c,wash(c,0,190,'#ff702b','#ffe078','#fff7a2'),11+56*j,20,43,161);for(let j=0;j<4;j++)box(c,'#994449',0,29+j*21,300,5);box(c,'#ffcf76',0,185,300,10)},2);
 A.eave=tile(320,200,c=>{box(c,wash(c,0,200,'#201c54','#69436c','#252659'),0,0,320,200);for(let j=0;j<16;j++)box(c,'#b79fc98a',j*20,0,3,200);box(c,'#ffc97d',0,185,320,15);box(c,'#fff1d5',0,193,320,6)});
 A.bird=tile(600,180,egret,0);
 A.wing=tile(555,600,feather);
}

// 用独立纸层表现树影、散射光和风。随机笔触在初始化时固定，运动只改变光照和视差。
const scenePaper=[],trees=[],sprigs=[];
function canvasLayer(width,height,paint){
 const b=document.createElement('canvas');b.width=width;b.height=height;
 const c=b.getContext('2d',{willReadFrequently:true});c.lineJoin=c.lineCap='round';paint(c,width,height);return b
}
function haze(c,x,y,r,color,a=.6,sy=1){
 c.save();c.translate(x,y);c.scale(1,sy);const g=c.createRadialGradient(0,0,.0001,0,0,r);
 g.addColorStop(0,color);g.addColorStop(.53,color+'53');g.addColorStop(1,color+'00');c.globalAlpha*=a;
 box(c,g,-r,-r,r*2,r*2);c.restore()
}
function petalBrush(c,x,y,r,angle,color,light,filament){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/100,r/100);
 path(c,'M0 0 C16 -15 54 -27 100 -8 Q42 23 0 0Z',color,light,1.25);
 if(filament)path(c,'M0 0Q55 -8 90 -8',null,filament,1.5);
 c.restore()
}
function cherry(c,x,y,r,a,bright){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r/42,r/42);
 let pale=bright?'#fff9ed':'#f9b4cf';
 for(let j=0;j<5;j++){
  c.rotate(TAU/5);c.save();c.scale(rnd(.87,1.09),rnd(.8,1.2));
  path(c,'M0 3 Q-30 -17 -13 -40 Q-6 -45 0 -35 Q13 -47 16 -33 Q23 -16 0 3Z',wash(c,-42,2,pale,bright?'#ffc7c6':'#f083aa','#e6578c'),'#fff8da',1.5);
  path(c,'M0 1Q-7 -11 -7 -22M0 -2L7 -16',null,'#fff2dca1',1.8);c.restore()
 }
 for(let j=0;j<9;j++){c.rotate(TAU/9);path(c,'M0 0L2 -12',null,'#ffec93',.85);oval(c,2,-12,2,2,'#fffbbd')}
 c.restore()
}
function mapleLeaf(c,x,y,r,a,color){
 c.save();c.translate(x,y);c.scale(r/55,r/55);c.rotate(a);
 path(c,'M0 55L0 24L-40 36L-25 14L-60 -22L-20 -12L-23 -49L-9 -32L1 -64L11 -30L31 -45L22 -10L54 -18L32 9L49 22L8 21L4 54Z',color,'#ffce7b95',1.1);
 path(c,'M1 45L1 -54 M2 19L-45 -11 M4 11L42 -12 M0 8L-16 -33M0 9L21 -28',null,'#fff2a9ab',1.3);c.restore()
}
function branch(c,x,y,a,len,depth,width,mode,arr,root=false){
 let tipx=x+len*cos(a),tipy=y+len*sin(a),mx=(x+tipx)*.5+rnd(-.16,.16)*len,my=(y+tipy)*.5+rnd(-.16,.16)*len;
 const tone=['#103938','#442337','#331d44','#081636'][mode];
 path(c,'M'+x+' '+y+' Q'+mx+' '+my+' '+tipx+' '+tipy,null,tone,width);
 path(c,'M'+x+' '+(y-width*.37)+' Q'+mx+' '+(my-width*.32)+' '+tipx+' '+(tipy-width*.28),null,['#afc566','#ff9065','#be86b4','#48649a'][mode],width*.12);
 if(depth<3){
  for(let i=0;i<8;i++){
   let u=rnd(0,1),ox=lerp(x,tipx,u)+rnd(-15,15),oy=lerp(y,tipy,u)+rnd(-14,14);
   arr.push([ox,oy,rnd(7,23)*(root?1.43:1),a+rnd(-1.42,1.42),i])
  }
 }
 if(depth>0)for(let i of [-1,1])branch(c,tipx,tipy,a+i*rnd(.22,.83),len*rnd(.62,.83),depth-1,width*rnd(.48,.78),mode,arr,root)
}
function botanics(c,mode,isNear){
 const paletteFlower=[['#073536','#075248','#288148','#64ae31','#bfd936'],['#4c1d3a','#8f2349','#e83a43','#ff592d','#ffae3d'],['#253055','#324663','#647151','#98a45e','#ffc4e7'],['#071632','#0e2354','#152d68','#124373','#3571a2']][mode];
 let points=[];
 branch(c,-56,mode===2?362:192,-.38,rnd(145,213),5,24,mode,points,isNear);
 if(!isNear)branch(c,69,-41,.53,167,5,16,mode,points,isNear);
 for(let [x,y,r,a,i] of points){
   let j=Math.floor(rnd(0,5)),color=paletteFlower[j];
   if(mode===2&&i%4===0)cherry(c,x,y,r*.82,a,j>1);
   else if(mode===1)mapleLeaf(c,x,y,r*.94,a+1.23,color);
   else petalBrush(c,x,y,r*1.86,a+.77,color,j===4?'#fff8be':null,'#eeebb239')
 }
}
function paperSky(c,w,h,m){
 const colors=[
 ['#061c35','#0d544b','#36b4a0','#145666','#041831'],
 ['#244591','#9565ba','#fb7477','#ff5925','#392352'],
 ['#1b1e62','#6b53b1','#e992c0','#9f6ab7','#261947'],
 ['#030a2e','#0b2364','#2945af','#2251bf','#030c30']][m];
 box(c,wash(c,0,h*[.86,.57,.74,.86][m],...colors),0,0,w,h);
 c.save();c.globalCompositeOperation='screen';
 let top=['#ffd82c','#ff6933','#ed4d92','#105cdd'][m];
 haze(c,w*.27,h*.26,580,top,.7);haze(c,w*.84,h*.28,425,['#97ff60','#f459be','#ca8af9','#167cff'][m],.57);
 for(let i=0;i<36;i++){
  let x=rnd(-90,w+10),y=rnd(32,855),r=rnd(80,378);
  haze(c,x,y,r,[top,'#88aaff','#ff9287','#ffe67a'][i%4],m===3?.044:.093,m===0?.69:rnd(.07,.22));
 }
 if(m===3){
  for(let i=0;i<1800;i++){
   let x=rnd(-60,w),y=681-.47*x+70*sin(x*.006)+rnd(-120,120)*rnd(.1,1.4);
   haze(c,x,y,rnd(4,73),['#8aa6ff','#ab4bb8','#2c60cc'][i%3],.038);
   oval(c,x,y,rnd(.18,1.46),rnd(.18,1.49),'#bee0ffae')
  }
 }
 c.restore();
 if(m===0){
  c.save();
  for(let i=0;i<4550;i++){
   let x=rnd(-40,w+10),y=rnd(-30,525),q=sin(x*.023+y*.005)+.5*cos(y*.029)+cos(.014*x-.022*y);
   if((q>.4&&y<345+111*cos(x*.006))||y<100)oval(c,x,y,rnd(3,36),rnd(3,24),['#00263134','#276a222c','#ceff5336','#b3df384f','#fffbab2a'][i%5],rnd(0,PI))
  }
  for(let i=0;i<92;i++){
    let x=rnd(0,w),y=rnd(-140,390),r=rnd(4,29);
    if(y>280+74*cos(x*.009))continue;
    haze(c,x,y,r*3,'#f0ff52',.53);oval(c,x,y,r*.85,r,['#efff6699','#fff783a1','#f6e5503f'][i%3],-.56);
  }
  for(let i=0;i<19;i++){
    let x=rnd(235,610);let g=wash(c,0,912,'#fffaac00','#fff9b21e','#fff8c500');
    path(c,'M'+x+' 90l'+rnd(200,368)+' 850l-97 -24Z',g)
  }c.restore()
 }else if(m!==3){
  for(let i=0;i<72;i++){
   let x=rnd(-200,w),y=rnd(63,842)-.088*x,l=rnd(67,455),hue=['#fff2c0','#ffbfd2','#fe8e85','#a58cce'][i%4];
   for(let j=0;j<67;j++){let k=rnd(),hgt=sin(k*PI);oval(c,x+k*l,y+.081*k*l+rnd(-12,12)*hgt,rnd(1,41)*hgt,rnd(.6,5),hue+(m===1?'4a':'29'),.08)}
  }
 }
 // Layered distant mountains made up of broken pastel strokes.
 for(let layer=0;layer<4;layer++){
  let d='M-15 1050',base=[715,801,779,734][m]+layer*57;
  for(let x=-15;x<=w+22;x+=4){
    let y=base+sin(x*.007+layer*7)*48+cos(x*.019+layer*5)*25+cos(x*.05+layer)*8+sin(x*.31)*1.3+rnd(-1,1);
    d+=' L'+x+' '+y
  }
  path(c,d+' V1440 H-50Z',wash(c,base-65,base+149,...[['#08384199','#083344e3'],['#4e42785e','#30183bc5'],['#66438983','#222156db'],['#11258d74','#071947ad']][m]),'#ffe7df41',1.55)
 }
 if(m===1){
   c.save();c.globalCompositeOperation='screen';haze(c,w*.31,701,610,'#ff4c12',.83,.47);haze(c,w*.22,772,395,'#ff8012',.87,.49);
   for(let j=0;j<3000;j++){
    let x=rnd(-100,w),y=600+44*sin(x*.013)+35*sin(x*.042)+rnd(-96,91);
    oval(c,x,y,rnd(2,19),rnd(.4,2.6),'#ffc03449',-.06)
   }c.restore()
 }
 let base=w*.77;box(c,wash(c,base-180,h,'#09173100',colors[4],['#020f21','#180e26','#10152f','#02061b'][m]),0,base-180,w,h-base+180);
 for(let i=0;i<43000;i++){
  let x=rnd(0,w),y=rnd(0,h),s=rnd(.7,3.1);
  oval(c,x,y,s*1.43,s*.71,['#ffebba1c','#4977951c','#09072d1d','#fff1e125'][i%4],-.29)
 }
}
function plant(){
 for(let m=0;m<4;m++){
  seed=514775+1473*m;
  scenePaper.push(canvasLayer(1380,1830,(c,w,h)=>paperSky(c,w,h,m)));
  trees.push(canvasLayer(850,700,c=>botanics(c,m,false)));
  sprigs.push(canvasLayer(820,650,c=>botanics(c,m,true)))
 }
}
function stageLight(c,t,p){
 const base=Math.floor(p),x=cl(p-base),dr=cam.right[1],yaw=.076*dr-.021*rig[1],pitch=(rig[6]-24)/80;
 const paintSet=(m,a)=>{
   c.save();c.globalAlpha=a;
   c.drawImage(scenePaper[m],-.09+yaw*.66,-.127-.147*pitch+.045*(rig[3]-1.2)+.011*sin(t*.61),1.18,1.62);
   for(let i=0;i<2;i++){
    c.save();c.translate(i?1.06:-.056,-.033-.14*pitch+.016*sin(t*.89+i));c.scale(i?-1:1,1);
    c.rotate((i?-.06:.14)+.032*cos(.68*t+i)+dr*.09);
    c.globalAlpha=a*(m===3?.55:i?.78:.97);
    const y=i?.33:(m===3?.36:.49);
    c.drawImage(trees[m],-.06-yaw,-.016,y*1.51,y);c.restore()
   }
   c.restore()
 };
 paintSet(base,1);if(x>.00001&&base<3)paintSet(base+1,x)
}
function edgeGarden(c,t){
 const p=palette,k=floorJS(p),u=p-k;
 function sides(m,a){
   for(let j=0;j<2;j++){
    c.save();c.translate(j?1:0,1.32);c.scale(j?-1:1,-1);
    const wave=.014*sin(1.5*t+j)+.055*cam.right[1];
    let w=[.42,.49,.37,.31][m]*(j?.7:1);
    c.globalAlpha=a*(m===3?.62:.84);
    c.filter='blur('+W*.006+'px)';
    c.drawImage(sprigs[m],-.072+wave,-.071+.03*cos(t+.4),w,w*.8);
    c.restore()
   }
 }
 sides(k,1-u);if(k<3&&u>0)sides(k+1,u);
}
const floorJS=Math.floor;

// Prints on the inside sheets and their folded edges.
function filigree(c,w,h,m){
 c.save();
 let ink=['#087069','#983638','#79366e','#3057ad'][m],metal=['#fff0a1','#fff5ae','#ffdf96','#e1d6ff'][m];
 for(let side of [0,1]){
   c.save();if(side){c.translate(w,0);c.scale(-1,1)}
   c.strokeStyle=ink+'99';c.lineWidth=2;c.strokeRect(33,37,923,h-71);
   c.strokeStyle='#d49f56aa';c.lineWidth=3;c.strokeRect(47,49,899,h-98);
   for(let top of [false,true]){
    c.save();if(top){c.translate(0,h);c.scale(1,-1)}
    path(c,'M32 267Q33 80 217 38H32Z',ink+'29');
    path(c,'M51 188Q82 65 191 50M49 110Q71 50 133 48M57 78Q110 123 131 60',null,'#d4a562',4);
    for(let j=0;j<8;j++)petalBrush(c,96+j*33,55,27+j*4,.3+j*.073,ink+'75',metal,'#ffffffb0');
    c.restore()
   }
   for(let i=0;i<9;i++){
     let y=1200+i*13;c.lineWidth=2;
     path(c,'M92 '+y+' C399 '+(y-184+i*14)+' 540 '+(y+94)+' 902 '+(y-32),null,i===3?'#e3b061':ink+'38',i===3?4.6:2);
     let x=121+i*79;
     if(m===1)mapleLeaf(c,x,1171+41*sin(i),rnd(16,36),i,['#d05233ab','#e38370ae'][i%2]);
     if(m===2&&i%2)cherry(c,x,1188+47*cos(i),rnd(17,34),i,true);
     if(m===0)petalBrush(c,x,1148+36*sin(i*.7),64+rnd(0,55),-.62,ink+'72','#ffe980','#fee5ae')
   }
   c.restore()
 }
 // Engraved shooting-star arcs and tiny foil constellations.
 for(let side of [-1,1]){
   c.save();c.translate(1000,0);c.scale(side,1);
   for(let n=0;n<6;n++){
    let rad=28+n*30;
    path(c,'M48 '+(1060+n*12)+'C'+(480+rad)+' 1064 '+(917+rad*.19)+' 758 898 '+(458-rad),null,ink+'51',2.8);
    path(c,'M31 '+(984+rad)+'Q719 '+(1193+rad*.41)+' 887 '+(744+rad),null,metal+'9d',3.3)
   }
   for(let x=0;x<18;x++){
     let q=x/18,a=835+46*cos(q*PI),y=255+q*647;
     if(m===2&&x%3===0)cherry(c,a,y,26+9*cos(2*x),x,true);
     else if(m===1&&x%2===0)mapleLeaf(c,a,y,16+24*abs(cos(x)),x,'#dc4a279e');
     else if(m===0)petalBrush(c,a,y,61+17*sin(x),-.41,ink+'81','#f8c97f','#fffaa8');
     else{
      path(c,'M'+a+' '+y+'l'+(-69+43*sin(x))+' 50',null,'#bd7d43a1',2);
      oval(c,a,y,7,7,ink+'ae',0,'#ffe19b',3)
     }
   }
   c.restore()
 }
 for(let j=0;j<14;j++){
  let x=rnd(96,w-230),y=rnd(120,1270),l=rnd(30,205);
  path(c,'M'+x+' '+y+'q'+(l*.6)+' -4 '+l+' -25',null,metal+'af',2)
 }
 for(let i=0;i<167;i++){
  let x=rnd(82,w-87),y=rnd(71,h-79),r=rnd(1,8);
  if(abs(x-w*.5)<46)continue;
  c.save();c.translate(x,y);c.scale(r,r);c.rotate(i);
  path(c,'M-1 0Q0 0 0 -1.45 Q0 0 1 0Q0 0 0 1.45Q0 0 -1 0',i%2?metal:'#dfb861be');c.restore()
 }
 let g=c.createLinearGradient(0,0,w,0);
 for(const [pos,v] of [[0,'#afa08742'],[.04,'#fff9e22a'],[.465,'#ffffff05'],[.493,'#48274c29'],[.501,'#240f332e'],[.536,'#fffcec10'],[.96,'#fff8da19'],[1,'#ad798335']])g.addColorStop(pos,v);
 box(c,g,0,0,w,h);c.restore()
}
function grainInk(c,w,h,n,amount=1){
 c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=amount;
 stars(c,w,h,n,['#0a23572a','#efde9b4d','#fff9de51','#0f163d20']);c.restore()
}
function hills(c,w,h,i){
 let m=i%3,tones=[['#bfebfb','#609ab5','#396a90'],['#8cdaaf','#37aba1','#145270'],['#bae671','#52b783','#13675e'],['#eb9f8b','#8a74a2','#4b4183'],['#b76466','#5e4b85','#382556'],['#ed8157','#694b76','#3a3152']][i];
 let d='M-1 489',edge=[];
 for(let x=-1;x<=1005;x+=3){
  let y=(143+66*cos(x*.013+i*5.1)+27*sin(x*.029*i*.28+2)+5*sin(x*.06+i)+rnd(-2,2)+376*abs(x*.002-1)**4);
  edge.push(y);d+='L'+x+' '+y
 }
 d+='V490 H-1Z';path(c,d,wash(c,99,464,...tones),'#fff0be',7);
 c.save();c.clip(new Path2D(d));
 for(let j=0;j<3200;j++){
  let x=rnd(-30,w),y=rnd(87,h),r=rnd(.3,20);
  oval(c,x,y,r,r*rnd(.3,2.7),[tones[1]+'37','#faebca30','#0c336124','#fbdd7733'][j%4],-.43)
 }
 for(let x=3;x<950;x+=rnd(4,13)){
   let y=edge[floorJS(x/3)]+rnd(2,34);
   path(c,'M'+x+' '+y+'q-15 9 -29 46',null,'#f4e2b68a',rnd(1,4))
 }
 for(let i=0;i<7;i++){
  let x=100+i*138,y=rnd(242,406);
  for(let j=0;j<14;j++){
   let xx=x+rnd(-45,45),yy=y+rnd(-13,25),r=rnd(6,36);
   path(c,'M'+xx+' '+yy+'l'+ -r*.43+' '+r+'h'+r*.86+'Z',tones[2]+'a2')
  }
 }
 for(let j=0;j<21;j++){
   let x=rnd(16,w),y=rnd(335,478),r=rnd(32,117);
   oval(c,x,y,r,r*.81,tones[2]+'99',-.35,'#ffe29599',2);
   path(c,'M'+x+' '+(y+r)+'l-10 '+(-1.41*r)+' m3 '+(.58*r)+'l'+(-.36*r)+' '+(-.56*r),null,'#ffda898c',2.5)
 }
 c.restore()
}
function feather(c){
 path(c,'M116 619Q3 418 111 258Q108 136 11 9Q415 42 541 349L467 615Z',wash(c,0,566,'#ffe6c6','#fffbe6','#ceebff','#96addb'),'#fffff5',4);
 for(let i=0;i<12;i++){
  let a=i/11;c.save();c.translate(289+147*sin(a*2.3),382+89*a);c.rotate(-.83+a*1.14);
  c.scale(.68+.46*a,.84+.17*sin(PI*a));
  path(c,'M-58 0Q-104 -214 -42 -451Q46 -326 58 -195L39 -12Z',wash(c,-428,0,'#fffbda','#fdfcf8','#c1d9ec'),'#9ebdd9',3);
  path(c,'M-31 -398Q0 -167 0 -22',null,'#fffef4',3.4);c.restore()
 }
 for(let k=0;k<3;k++)for(let i=0;i<14;i++)oval(c,141+i*20+k*12,376+61*k+36*sin(i*.22),28-k*3,89-k*17,wash(c,291,564,'#fffff1','#f7fff5','#c6dce8'),-.78+.072*i,'#b4d1ed',1.6);
 grainInk(c,555,600,5000,.52)
}
function egret(c){
 for(let j of [0,1]){
   const y=143+24*j;
   path(c,'M225 '+(135+7*j)+'L20 '+y,null,'#393044',4.4);
   path(c,'M23 '+y+'l-17 -3M23 '+y+'l-16 4',null,'#f4aa43',3)
 }
 path(c,'M45 128 Q159 78 247 76 C355 69 333 156 379 110 C414 73 357 57 422 25 Q476 -4 514 39 L484 59 Q408 51 417 106 Q410 153 329 158 Q182 185 95 144Z',wash(c,20,166,'#fffef4','#fcfded','#b7d1ed'),'#fffbef',4);
 path(c,'M490 27L599 47L488 48Z','#f39d41');oval(c,467,29,8,8,'#212639');oval(c,466,27,2,2,'#ffeed6');
 for(let i=0;i<5;i++)path(c,'M'+(62+i*12)+' 135Q221 '+(144-i*7)+' 267 '+(138-i*7),null,'#faffff',2.6);
 for(let i=0;i<3;i++)path(c,'M454 '+(13+4*i)+'Q415 '+(12+3*i)+' 354 '+(5+10*i),null,'#fffde4',2.8);
 path(c,'M493 39L587 47M477 30L496 36',null,'#882a2f',1.5);
 oval(c,467,29,9,9,'#201539',0,'#ffb734',2);
 oval(c,464,26,2.5,2.5,'#e5fff9');
 grainInk(c,600,180,1500,.46)
}
function makeFolds(){
 A.silk=tile(150,480,(c,w,h)=>{box(c,'#257880',0,0,w,h);for(let x=0;x<w;x+=3)box(c,'#84dbdb69',x,0,1,h);
 for(let y=0;y<h;y+=41)path(c,'M2 '+y+'l73 46 73 -46',null,'#eccb81',3);for(let x of [7,140])box(c,'#ffd783',x,0,3,h)});
 A.drum=tile(720,240,(c,w,h)=>{
   box(c,wash(c,0,h,'#dbbca4','#fff6df','#d1c8c4','#967e7b'),0,0,w,h);
   for(let i=0;i<5;i++){let x=i*144+72;oval(c,x,113,52,74,'#af774b',0,'#fff1cb',7);oval(c,x,112,41,59,'#ff9431');oval(c,x,113,32,49,'#ffed8e');oval(c,x-5,115,21,35,'#fffbd8')}
   grainInk(c,w,h,1800)
 },2)
 A.stone=tile(300,150,(c,w,h)=>{box(c,wash(c,0,h,'#fffdf0','#e6d7cd','#b89987'),0,0,w,h);grainInk(c,w,h,4000)});
 A.rail=tile(480,123,(c,w,h)=>{
  for(let i=0;i<9;i++){box(c,'#8f3444',i*58,10,13,h);box(c,'#ffd278',i*58+2,11,5,h);oval(c,i*58+6,9,8,8,'#ffd073')}
  for(let y of [26,69,105]){box(c,'#933938',0,y,w,17);box(c,'#ffe0a3',0,y,w,6)}
 });
 A.fire=tile(100,209,c=>{path(c,'M50 0V202',null,'#602b24',6);oval(c,50,110,46,65,'#ff5e13',0,'#ffdd75',6);
   for(let i=0;i<3;i++)oval(c,50,110,7+i*9,61,null,0,'#ffe776',4);box(c,'#ffbb34',43,167,14,40)},2)
 A.bell=tile(148,231,c=>{box(c,'#f2bb52',70,0,6,213);path(c,'M15 167Q45 168 43 85 Q67 42 100 85 Q103 163 134 167Z','#dc9128','#ffec94',7);oval(c,73,200,15,15,'#fff1ac')},2)
 A.lintel=tile(458,280,(c,w,h)=>{
  box(c,'#873842',0,0,w,h);for(let i=0;i<4;i++){let x=i*113;
  box(c,'#91323b',x,20,111,241);path(c,'M'+(x+13)+' 258v-118a43 45 0 0 1 87 0v118Z',wash(c,66,271,'#f9a639','#643242','#552839'),'#e7b174',6)}
  for(let y of [44,72,250])box(c,'#ed924b',0,y,w,6)
 });
 A.woven=tile(640,204,(c,w,h)=>{
  box(c,wash(c,0,h,'#25254a','#6b4b78','#342453','#151849'),0,0,w,h);
  for(let i=0;i<25;i++){let x=i*26;box(c,'#110e3b91',x,0,9,194);box(c,'#c09cb39a',x+9,0,5,186);oval(c,x+6,183,11,10,'#483459',0,'#f6ae66',3)}
  box(c,'#ffac51',0,194,w,7);box(c,'#ffe49e',0,201,w,3)
 });
 A.shade=tile(650,243,(c,w,h)=>{box(c,'#992e28',0,0,w,h);for(let j=0;j<6;j++){
 let x=j*107;box(c,wash(c,0,h,'#e35224','#ffe683','#fffaad','#ff9633'),x+6,31,90,202);
 for(let k=0;k<4;k++)box(c,'#a84127c7',x+k*23,28,4,210);
 for(let y of [50,79,188,204])box(c,'#762834',x,y,105,6);
 path(c,'M'+(x+8)+' 133l39 -42 44 42 -44 41Z',null,'#bc5a2e',4)
 }},2)
}
function templeLantern(p,x,y,b){
 const ring=(m,z,r,Z,R,n=24)=>mesh(m,n,1,(u,v)=>{
   let a=(u-.5)*TAU,d=b*lerp(R,r,v);
   return p(x+d*sin(a),y-d*cos(a),b*lerp(Z,z,v))
 });
 for(let [z,r,Z,R] of [[0,.18,.032,.185],[.032,.18,.075,.144],[.075,.154,.094,.162],[.094,.152,.146,.104],[.146,.12,.17,.126],[.17,.124,.203,.08],[.395,.083,.405,.146],[.405,.176,.425,.176],[.425,.17,.477,.1],[.477,.095,.526,.071],[.526,.122,.544,.12],[.544,.122,.59,.048],[.59,.074,.62,.055],[.62,.053,.644,.063],[.644,.063,.69,.04],[.69,.04,.737,0]])ring(A.stone,z,r,Z,R,20);
 ring(A.relief,.101,.152,.145,.109,48);ring(A.relief,.434,.164,.48,.104,48);
 for(let [z,r] of [[.031,.187],[.092,.165],[.169,.129],[.406,.178],[.54,.123]])ring(A.brass,z,r,z+.004,r,42);
 mesh(A.lattice,52,10,(u,v)=>{let a=(u-.5)*TAU,r=b*sqrt(.132**2-((.5-v)*.198)**2);return p(x+r*sin(a),y-r*cos(a),b*(.394-.198*v))});
}

// 毛笔质感的纸雕树冠。枝杈、叶片、花蕊分别着色。
function oldWillow(c){
 const d='M87 1179 C350 787 -42 386 281 232 Q461 172 627 82 Q486 208 327 278 C79 414 416 904 270 1180Z';
 path(c,d,wash(c,0,1180,'#1d4555','#0c354a','#3f6054','#ac8c53'),'#ffebc4',7);
 c.save();c.clip(new Path2D(d));for(let i=0;i<27;i++){const x=i*9;path(c,'M'+(84+x)+' 1177 C'+(315+x)+' 630 '+(-93+x)+' 468 315 202',null,i%3?'#a8de874f':'#042e3b80',rnd(3,9))}c.restore();
 for(let i=0;i<26;i++){
  let x=87+(i*293)%732,Y=390+rnd(-139,146)+abs(x-464)*.39,dy=rnd(160,383),X=x+12;
  let d='M171 517 Q289 '+(22+i*5)+' '+(x*.78+57)+' '+(Y-227)+' Q'+(x+43)+' '+(Y-197)+' '+x+' '+Y;
  path(c,d,null,i%2?'#417637':'#385455',rnd(4,12));
  let line='M'+x+' '+Y;
  for(let j=0;j<20;j++){
    let v=j/19,u=v*1.43-.43,q=1-(u<0?-u*.54:u*.34);
    let xx=x+(u<0?u*u*-368+15:15+23*sin(4*u+i)+u*60),y=u<0?Y+u*525:Y+u*dy;
    if(u>=0)line+='L'+xx+' '+y;
    let p=j%2?1:-1;
    petalBrush(c,xx,y,rnd(52,102)*q,1.48+.39*p+.22*cos(j*.5+i),['#18654f','#4ba76a','#aeda24','#edfa5b','#c7d744','#387934','#b2c93a'][i%7],'#d3f186','#e9ff9677')
  }
  path(c,line,null,'#dfee83b5',2.7)
 }
 for(let i=0;i<130;i++){
   let x=rnd(72,774),y=132+159*abs(x-460)/350+rnd(-79,161);
   petalBrush(c,x,y,rnd(49,108),rnd(.3,2.4),['#5eac49','#267b5c','#cff479','#92d64d','#80b838'][i%5],'#ddff9266','#fffbb577')
 }
 for(let j=0;j<54;j++)cherry(c,rnd(64,336),rnd(807,1162),rnd(11,45),j,j%3===0);
 grainInk(c,1000,1180,23000)
}
function blossomSpray(c){
 c.save();c.translate(87,89);c.scale(.79,.745);
 let dark='#402036';
 path(c,'M9 519 C290 435 290 164 901 100Q480 203 426 293 Q202 361 78 567Z',wash(c,0,565,'#282c56','#592041','#933641'), '#ffeee5',5);
 for(let [x,y,X,Y] of [[105,470,75,206],[156,418,321,119],[322,275,450,49],[396,259,537,336],[581,184,801,44],[287,356,733,425],[551,166,888,219],[160,442,272,520]]){
  path(c,'M'+x+' '+y+'Q'+X+' '+(y-35)+' '+X+' '+Y,null,dark,13);
  for(let j=0;j<48;j++){
   let r=rnd(34,106),q=rnd(0,TAU),a=X+r*cos(q),b=Y+r*.67*sin(q);
   if(j<18)path(c,'M'+X+' '+Y+' L'+a+' '+b,null,'#4b284c',4);
   if(j<27)petalBrush(c,a,b,rnd(24,106),q,['#114c51','#185f60','#81af55','#46896b'][j%4],'#fff19c','#ffd69e');
   else cherry(c,a,b,rnd(9,36),q,j%3===0)
  }
 }
 c.restore();grainInk(c,940,566,9000)
}
function forest(c){
 c.save();c.translate(58,57);c.scale(.769,.873);
 path(c,'M220 500L254 210L260 497Z M232 408L124 230 243 379 M242 298L386 112 238 329','#4c2248','#ffc485',3);
 for(let j=0;j<12;j++){
   let x=rnd(83,399),y=rnd(93,331);
   path(c,'M253 376L'+x+' '+y,null,'#4f2140',6);
   for(let i=0;i<22;i++){
    let X=x+rnd(-78,78),Y=y+rnd(-66,64);
    mapleLeaf(c,X,Y,rnd(17,48),rnd(-2,2),['#952142','#eb3541','#ff7b29','#ffa335','#f65632','#ee5848','#ffe580'][floorJS(rnd(0,7))])
   }
 }
 c.restore();grainInk(c,500,500,9700)
}
// 桥头白猫 · 前后爪错步，尾巴沿曲线摆动。
function catCel(c,q,glance=0,pose){
 c.save();
 // A cat's shoulder and hip rise on alternating pairs of steps.
 let shoulder=144+4.1*cos(q*2+.26)+pose.chest,hip=146-3.8*cos(q*2)+pose.hip;
 const rim='#fffce2',rose='#ffc7ab',cream='#fffcee',pearl='#efe8f5';
 const coat=wash(c,99,223,'#fffdf1','#fffee9','#fff6e3','#f6dbee','#c3abd5');
 const sh=wash(c,146,300,'#cdb2c3','#c5aed4','#f7dece');
 const legColor=wash(c,141,298,'#fff6dc','#ffe7e1','#ffebd7','#fffef2');
 // Tapered tail with a moving hooked tip.
 function curve(t){
  let d=1-t,L=sin(q-.47*t)*8+glance*13;
  return [196*d*d*d+3*(28-32*pose.reach)*d*d*t+3*(151-58*pose.reach)*d*t*t+(34-42*pose.reach)*t*t*t+L*t,
  (hip+6)*d*d*d+3*(140+L+pose.hip)*d*d*t+3*(2+L+pose.tail*.83)*d*t*t+(47+L+pose.tail)*t*t*t+13*glance*t]
 }
 let forward=[],back=[];
 for(let i=0;i<=35;i++){
   let t=i/35,[x,y]=curve(t),[a,b]=curve(t+.002),r=16.5-8.5*t+2.7*sin(PI*t),len=Math.hypot(a-x,b-y);
   let X=(b-y)/len*r,Y=(x-a)/len*r;
   forward.push([x+X,y+Y]);back.unshift([x-X,y-Y])
 }
 let tip=curve(1);
 path(c,'M'+forward.concat(back).map(v=>v.join(' ')).join('L')+'Z',wash(c,14,193,cream,'#fff8dc',pearl),rim,2.3);
 oval(c,...tip,8,8,cream);
 // Stance phase keeps the supporting paws fixed to the bridge. Ankles tuck on return.
 function limb(hind,far){
   let t=((q/TAU+(far?.5:0)+(hind?.193:0))+3)%1;
   let p=cl((t-.59)/.41),h=sin(PI*p)**1.65,x=hind?200:360;
   let dx=t<.59?71-142*t/.59:-71+142*s(0,1,p);
   // During the pause both hind paws carry weight and the nearer front paw lifts slightly.
   let foot=x+lerp(dx,hind?(far?17:-41):(far?-24:19),glance);
   let ank=294-lerp(35*h,!hind&&!far?11:0,glance),hy=hind?hip:shoulder;
   let paw=pose.paws[(hind?0:2)+(far?1:0)];
   foot=lerp(foot,x+paw[0],pose.weight);
   ank=lerp(ank,paw[1],pose.weight);
   h=lerp(h,pose.tuck,pose.weight);
   let knee=hind?x+23+.22*(foot-x):x-.27*(x-foot)-4-13*h;
   let heel=hind?lerp(x,foot,.66)-16-12*h:lerp(x,foot,.86)-4*h;
   let toe=foot+14,fy=ank-34+pose.tuck*7;
   const d=hind?
    'M'+(x-28)+' '+hy+
    ' Q'+(x-37)+' '+(hy+32)+' '+(knee-25)+' '+(hy+61)+
    ' Q'+(knee-25)+' '+(hy+67)+' '+(heel-10)+' '+(fy-3)+
    ' Q'+(heel-12)+' '+(fy+4)+' '+(foot-8)+' '+(ank-6)+
    ' Q'+(foot-6)+' '+(ank+2)+' '+toe+' '+ank+' q16 1 10 -8 q-3 -7 -16 -7'+
    ' L'+(heel+9)+' '+(fy+2)+' Q'+(heel+8)+' '+(fy-2)+' '+(knee+8)+' '+(hy+62)+
    ' Q'+(x+44)+' '+(hy+17)+' '+(x+22)+' '+hy+'Z':
    'M'+(x-23)+' '+hy+' Q'+(x-19)+' '+(192+pose.chest*.67-33*pose.reach)+' '+(knee-15)+' '+(216+pose.chest*.52-52*pose.reach)+' Q'+(heel-12)+' '+fy+' '+(foot-9)+' '+(ank-4)+
    ' Q'+foot+' '+(ank+3)+' '+toe+' '+ank+' q17 0 10 -9 q-3 -5 -16 -6'+
    ' Q'+(heel+6)+' '+fy+' '+(knee+10)+' '+(212+pose.chest*.58-52*pose.reach)+' Q'+(x+32)+' '+(177+pose.chest*.93-25*pose.reach)+' '+(x+22)+' '+hy+'Z';
   path(c,d,far?sh:legColor,far?'#f2d6dd':rim,far?2:3)
 }
 limb(true,true);limb(false,true);limb(false,false);limb(true,false);
 let body='M154 '+(hip+15)+'Q149 '+(hip-48)+' 226 '+(hip-42)+' C267 '+(106+pose.hip*.68+pose.chest*.32)+' 300 '+(119+pose.chest*.74+pose.hip*.26)+' 344 '+(shoulder-38)+' Q373 '+(105+pose.chest)+' 396 '+(76+pose.chest)+' L437 '+(126+pose.chest)+' Q418 '+(136+pose.chest)+' 398 '+(169+pose.chest)+' Q376 '+(216+pose.chest)+' 335 '+(204+pose.chest)+' C280 '+(192+pose.chest*.5+pose.hip*.5)+' 265 '+(173+pose.hip*.74+pose.chest*.26)+' 224 '+(199+pose.hip)+' Q173 '+(212+pose.hip)+' 154 '+(hip+15)+'Z';
 path(c,body,coat,rim,2.4);
 c.save();c.translate(0,pose.hip);path(c,'M168 126 Q205 88 256 120 Q209 108 168 140Z','#fffdf6');c.restore();
 // Small ears, downy neck and a short muzzle with a single dark almond eye.
 c.save();c.translate(422+pose.reach*6,104+3*cos(2*q)+pose.chest);c.rotate(.025*sin(q)-glance*.37+pose.nod);
 path(c,'M-7 -24L18 -67Q26 -66 30 -17Z','#fee3cf',rim,2);
 path(c,'M-40 23 Q-53 4 -47 -17 L-53 -62 Q-50 -72 -20 -38 Q10 -46 29 -27 L42 -2 L53 4 Q54 20 42 26 Q37 41 4 36 Q-21 41 -40 23Z',wash(c,-58,42,'#fff3d9',cream,'#fff9e6','#ffeadd'),rim,3);
 path(c,'M-45 -53L-23 -31L-39 -21Z',rose);
 path(c,'M13 -4 Q23 -15 31 -10 Q29 4 21 1Z','#413451');oval(c,25,-7,1.9,1.7,'#ffe4a7');
 path(c,'M46 2L56 4L51 10Z','#9e5b6e');path(c,'M14 15l53 -6 M19 18l47 4 M-34 9l-25 13',null,'#fffdf0',1.9);
 c.restore();c.restore()
}
function town(c,w,h,i){
 let hue=['#4385f9','#8c67b3','#2c9ad5','#4b95ff','#376de3','#995cad'][i];
 let shell=['M14 700V124L177 36L271 106V700','M16 700V179L44 159V68L144 28L249 80V183L274 212V700','M11 700C120 336 -151 21 179 32L273 75Q206 334 274 700','M8 700V151L69 120V65H106V29H182V65H228V123H266V700','M16 700L42 79L239 36L279 700','M13 700Q15 126 97 72L172 28L266 96V700'][i]+'Z';
 if(i===1||i===3){path(c,'M143 68V4',null,'#ffe0e3',4);oval(c,143,7,6,6,'#ffae95')}
 path(c,shell,wash(c,0,h,hue,'#382e83','#131640','#1c438f'),'#fff8cd',7);
 c.save();c.clip(new Path2D(shell));path(c,'M180 8L290 0V700H180Z','#11134499','#4fd8e9',4);
 for(let y=79;y<h;y+=i%2?21:26){
  box(c,'#88b5ff48',2,y,270,2);
  for(let j=0;j<12;j++){let x=18+j*22;box(c,rnd()<.39?['#ffe6a7','#c8f4ff','#ffcecc','#94feff'][j%4]:'#76a7ef5a',x,y+4,i%2?14:9,i===3?12:9)}
 }
 for(let j=0;j<8;j++)box(c,'#95d5eb3e',16+j*35,32,3,h);
 if(i%2===0)for(let y=64;y<670;y+=93)box(c,'#b4f7ff9a',0,y,w,5);
 box(c,wash(c,15,h,'#acaaff00','#634bc200','#81b3ff66'),0,0,w,h);
 c.restore();grainInk(c,w,h,2700)
}
function detailTiles(){
 makeCatTile();
 A.bank=tile(610,324,(c,w,h)=>{
   for(let [x,y,r] of [[148,210,105],[280,145,126],[488,217,98],[369,202,94],[212,244,84]]){
    let hue=wash(c,y-r,y+r,'#7ab9bd','#105369','#0a2852');
    oval(c,x,y,r,r*.85,hue,0,'#ffe69d',6);
    path(c,'M'+x+' 324L'+x+' '+(y-31)+'m0 65l35 -54m-35 48l-38 -41',null,'#fac57d',5);
    for(let j=0;j<50;j++){
      let a=rnd(0,TAU),q=r*rnd(.13,.95);
      oval(c,x+cos(a)*q,y+sin(a)*q*.84,5,9,j%4?'#f1a76a77':'#ffc577c2',a)
    }
   }
   path(c,'M4 323Q185 233 301 268Q467 212 606 320Z',wash(c,229,324,'#3d43ab','#182458'),'#ffde8a',6);
   grainInk(c,w,h,2800)
 });
 A.ice=tile(4,4,c=>box(c,'#87deff',0,0,4,4));
 A.turq=tile(4,4,c=>box(c,'#00d9cd',0,0,4,4));
 A.river=tile(1440,450,(c,w,h)=>{
  for(let i=0;i<106;i++){
   let x=i*w/106,W=rnd(29,85),height=rnd(73,386);
   box(c,wash(c,h-height,h,'#5584dc','#293781','#10183e'),x,h-height,W,height);
   for(let y=h-height+10;y<h;y+=13)for(let j=1;j<5;j++)if(rnd()<.5)box(c,j%3?'#ffa4cc':'#83ffe6',x+j*9,y,5,4);
  }
  box(c,'#ffe6cb',0,436,1440,7)
 })
}
function lightWake(p,x,y,w,l){
 for(let sign of [-1,1])for(let j=0;j<3;j++)mesh(j===1?A.gold:A.lemon,19,1,(u,v)=>{
   const k=(j+time*1.4)%3,r=.048+k*.037;
   return p(x+w*(u-.57)-.032*k,y+sign*(r+.093*(1-u)+.022*sin(6*u+time*4))+.007*v*sin(PI*u),.017)
 })
 for(let j=0;j<25;j++){
  let X=x-.114+.1*sin(j*64+time*3.21),Y=y-.168-.022*j;
  mesh(j%4?A.gold:A.rose,1,1,(u,v)=>p(X+u*.125*(1+.51*sin(j*.81+time*4)),Y+.015*v,.035))
 }
}

function cityPrint(c,w,h,isCity){
 box(c,wash(c,0,h,...(isCity?['#6975dc','#e3ddff','#fff4eb']:['#dcb6ec','#ffe7f5','#fff8ee'])),0,0,w,h);
 let d=isCity?'M0 540 Q1600 110 1940 528 Q2140 896 923 1075Q190 1170 213 1009Q422 863 30 797Z':'M559 73 Q629 476 209 763 Q339 825 158 1045 Q675 1352 1820 1091Q1584 907 1843 698 Q1456 471 1472 79Z';
 c.save();c.clip(new Path2D(d));box(c,wash(c,100,1220,...(isCity?['#162c7a','#111d75','#1456c8','#448cee']:['#785cac','#64468a','#bc6392','#919dea'])),0,0,w,h);
 for(let i=0;i<4900;i++){let x=rnd(0,w),y=rnd(0,h);box(c,['#f6e6f699','#172d7e5d','#ffe6ab66','#2ab8ee38'][i%4],x,y,rnd(5,72),rnd(1,5))}
 for(let x of (isCity?[210,443,628,744,855,1251,1428,1840]:[370,628,1120,1485])){
   for(let i=0;i<200;i++)box(c,'#ffef99b0',x+rnd(-40,40)+24*sin(i*.06),540+i*2.66,rnd(1,60),rnd(1,4))
 }
 c.restore();stars(c,w,h,45000,['#25326918','#ffeab54a'])
}
function rowhouse(c,w,h){
 box(c,wash(c,0,h,'#a68cce','#fff0e7','#ddbece'),55,120,w-110,h);
 for(let i=0;i<3;i++){
   let x=99+i*104;box(c,'#342d4e',x,216,86,119);
   for(let j=0;j<3;j++)box(c,'#ffd083',x+8+24*j,229,17,94);
   for(let k=0;k<6;k++)box(c,'#552a49',x+8+k*13,227,2.5,98);
   box(c,'#876785',x,248,85,7);
   box(c,'#342d4e',x,416,86,181);box(c,'#ffbf7f',x+13,430,60,67)
 }
 for(let j of [0,260]){
   c.save();c.translate(0,j);path(c,'M1 86 Q96 130 163 32 L343 32 Q400 126 500 86 L451 186 Q262 229 40 190Z',wash(c,0,200,'#26315e','#51407b','#181c3f'),'#fff6ec',6);
   for(let x=0;x<22;x++)path(c,'M'+(144+x*10)+' 54L'+(58+x*18)+' 174',null,'#b5bceb',2);
   for(let j=0;j<23;j++)oval(c,49+j*18,189+14*sin(j*.14),9,8,'#614d76',0,'#fff4cf',1.7);
   c.restore()
 }
 for(let x of [71,416]){
   box(c,'#331c3c',x,190,6,366);
   for(let y of [243,509]){
    oval(c,x,y,28,38,'#ff792c',0,'#ffdd96',4);
    for(let n=0;n<3;n++)oval(c,x,y,n*9+2,39,null,0,'#ffec91',2);
    box(c,'#bb3441',x-13,y+35,26,7);box(c,'#ff9b45',x-5,y+39,8,23)
   }
 }
 grainInk(c,w,h,2500)
}
function bridgeArt(c,w,h){
 function arc(x){return 39+144*(1-cos(x*TAU/w-PI))}
 c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=4)c.lineTo(x,arc(x)+84);c.lineTo(w,h);c.closePath();c.fillStyle=wash(c,0,h,'#fdd9c7','#ab90bd','#5b4e84');c.fill();
 c.save();c.clip();for(let i=0;i<38;i++){for(let j=0;j<14;j++){let x=i*55+j%2*22;box(c,'#ffe3de40',x,50*j,52,46);}}
 c.restore();
 for(let [x,r] of [[350,205],[1000,362],[1650,205]]){
   oval(c,x,h,r,r,null,0,'#ffdab2',77);oval(c,x,h,r,r,null,0,'#fff6dd',47);
   for(let i=1;i<24;i++){let a=i*PI/24;path(c,'M'+(x+r*cos(a))+' '+(h-r*sin(a))+'l'+(cos(a)*38)+' '+(-sin(a)*38),null,'#b67777',5)}
   c.globalCompositeOperation='destination-out';oval(c,x,h,r,r,'#000');c.globalCompositeOperation='source-over'
 }
 for(let x=5;x<w;x+=69){box(c,'#ffe4d6',x,arc(x),12,100)}
 for(let x=21;x<w;x+=163){box(c,'#ffdfce',x,arc(x)-17,28,136);oval(c,x+14,arc(x)-16,17,14,'#fff5e0')}
 for(let y of [0,84,100]){let d='M0 '+(arc(0)+y);for(let x=0;x<=w;x+=4)d+='L'+x+' '+(arc(x)+y);
 path(c,d,null,y===0?'#fff5eb':'#fbd6c7',y===0?21:10)}
 for(let x=14;x<w-61;x+=69){
  let y=arc(x)+45;
  c.save();c.translate(x+31,y);c.rotate(.44*sin(x*.00314-PI));path(c,'M-31 0L0 -30L31 0L0 30Z',null,'#ffd59a',5);
  oval(c,0,0,6,6,'#ffeacc');c.restore()
 }
 for(let x=55;x<1950;x+=61){
   box(c,'#8c587867',x,arc(x)+128,4,37);box(c,'#ffe2af',x-7,arc(x)+131,16,6)
 }
 grainInk(c,w,h,17000)
}
function paperProps(){
 A.pages=[A.lake,A.sunset,tile(2000,1400,(c,w,h)=>{cityPrint(c,w,h,false);filigree(c,w,h,2)},5),tile(2000,1400,(c,w,h)=>{cityPrint(c,w,h,true);filigree(c,w,h,3)},5)];
 A.bloom=tile(940,566,blossomSpray);A.home=tile(500,606,rowhouse,2);A.bridge=tile(2000,609,bridgeArt);
 A.grad=tile(340,648,(c,w,h)=>box(c,wash(c,0,h,'#d8edff','#6699ea','#6857bd'),0,0,w,h));
 A.grid=tile(270,270,(c,w,h)=>{
   box(c,wash(c,0,h,'#632035','#bd4325','#ffad39','#d45121','#89294a'),0,0,w,h);
   for(let j=0;j<6;j++)for(let i=0;i<4;i++){
     let x=14+i*64,y=18+j*42;
     box(c,'#63213479',x,y,58,38);
     box(c,wash(c,y,y+32,'#d76736','#ffc45c','#f89433'),x+1,y+1,55,28);
     box(c,'#692b48b7',x+26,y,4,34);
     box(c,'#ffbd50',x,y+35,57,2);
     path(c,'M'+x+' '+y+'l18 28h15l-18 -28Z','#fff0b95c')
   }
   for(let j of [0,131,263]){
      box(c,'#ffc86a',0,j,w,6);box(c,'#ffecd8',j,0,4,h)
   }
   for(let j of [0,262]){
      box(c,'#ffedab',0,j,w,7);box(c,'#fcd67d',j,0,7,h);
   }
   for(let j=0;j<42;j++){oval(c,j*6.4,4,2,2,'#fff');oval(c,4,j*6.4,2,2,'#fff')}
 },6);
 gl.bindTexture(gl.TEXTURE_2D,A.grid.t);for(let key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.REPEAT);
 A.moon=tile(920,500,c=>{
   path(c,'M100 482L150 240L860 68L800 460Z',wash(c,0,500,'#5d60bc','#213f96','#fda971'),'#f0ebff',9);
   for(let x=115;x<806;x+=25)path(c,'M'+x+' 469l42 -266',null,'#fffec6',7);
   path(c,'M2 177 Q394 393 907 19 Q746 401 139 324Z',wash(c,0,370,'#f9f8ff','#cab4ff','#5da9ff'),'#fffaff',11);
   for(let i=0;i<6;i++)path(c,'M'+(30+18*i)+' '+(198+18*i)+' Q458 '+(334+19*i)+' 884 57',null,'#ffffffaa',5);
   path(c,'M115 472Q554 420 863 470L877 496H80Z','#bdecfe')
 },2);
 for(let j=0;j<6;j++)A['house'+j]=tile(290,700,(c,w,h)=>town(c,w,h,j));
 A.glass=tile(110,450,(c,w,h)=>{
  box(c,wash(c,0,h,'#fff5a7','#ff932a','#b55437','#904165'),0,0,w,h);
  for(let y=0;y<420;y+=85)box(c,'#ffe7ab',0,y,w,4)
 },2);
 A.blade=tile(130,150,c=>petalBrush(c,5,127,159,-.71,'#ffe78a','#ffdabb','#fffede'),2);
 A.lily=tile(256,256,c=>{path(c,'M150 132L231 93A112 111 0 1 0 239 141Z','#48ab67','#b5e957',7);for(let i=1;i<18;i++)path(c,'M125 127l'+cos(.35*i)*100+' '+sin(.35*i)*95,null,'#bdeb887a',3)});
 A.lotus=tile(400,306,c=>{for(let i=-3;i<=3;i++)oval(c,200+i*38,131+abs(i)*32,48,120,wash(c,17,286,'#ff7eb9','#ffe6ea','#fffaca'),.37*i,'#ffe8ee',6);oval(c,205,237,66,29,'#ffdda4')},2)
}
function west(p,card,f){
 firstSpring(p);
 lightWake(p,.07+time*.204,.829+.029*sin(time*3),.86,.4);
 card(A.bloom,-1.971,-1.261,1.43,.72,.21);
 for(let j=0;j<12;j++){
 let x=1.47+.47*sin(7*j),y=-.91-.32*cos(j*4.37),r=.18+.068*sin(j*4.23);
 mesh(A.lily,3,3,(u,v)=>p(x+r*(2*u-1),y+r*(2*v-1),.016+j*.004))
 }
 card(A.lotus,1.64,-1.156,.42,.31,.16);card(A.lotus,1.99,-.79,.28,.19,-.1);
 for(let [x,y] of [[-1.27,.29],[1.24,.32],[-.19,-.66]]){
  for(let j=0;j<24;j++){
   let X=x-.084+.063*sin(time*4+j*73),Y=y-.019*j-.134,r=.058+.037*cos(j*22+time*3.1);
   mesh(j%3===0?A.gold:A.tide,2,1,(u,v)=>p(X+u*r*1.6,Y+v*.011,.018))
  }
 }
}
// Ease in and out of each crossing, with a pause under the falling blossom.
function bridgeWalk(u){
 const k=.21;
 u=cl(u);return u<k?u*u/(2*k*(1-k)):u>1-k?1-(1-u)**2/(2*k*(1-k)):(u-.5*k)/(1-k)
}
// The same petal is projected from both camera positions across the cut.
function petalPosition(t){
  const a=s(14.21,15.06,t),b=s(15.12,16.45,t);
  return [.189+.39*(1-a)+.083*sin(a*TAU)+.369*b+.083*sin(b*TAU),
     .205-.08*a-1.079*b,2.55-.316*a-1.749*b+.042*sin(a*TAU)+.063*sin(b*TAU)]
}
function canal(p,card,f){
 card(A.hill4,0,1.85,3.48,.84,-.002,32);
 card(A.bank,-.38,1.72,2.5,.5,-.042,26);
 for(let i of [-1,1]){
  card(A.hill3,i*1.265,1.75,2.53,1.22);
  for(let j=0;j<3;j++)card(A.home,i*(1.08+j*.601),1.164-.39*j,.88,1.67-.43*(j%2)+.13*sin(5.65*j)+.18*i,.14*i)
  card(A.bank,i*2.22,-.51,1.36,.47,.41*i)
 }
 for(let [x,r] of [[-1.42,.446],[0,.791],[1.42,.446]]){
   mesh(A.glass,34,4,(u,v)=>p(x+r*cos(PI*u),.297+v*.184,.014+r*sin(PI*u)),1)
 }
 for(let y of [.49,.29])card(A.bridge,0,y,4.37,1.334,0,44);
 for(let i=0;i<22;i++){
   let u=i/22,v=(i+1)/22,z=k=>1.13-.316*(1+cos(k*TAU));
   quad(A.paper,p(4.37*(u-.5),.49,z(u)),p(4.37*(v-.5),.49,z(v)),p(4.37*(v-.5),.292,z(v)),p(4.37*(u-.5),.292,z(u)),.86)
 }
 drawCat(p,time);pawPetals(p);
 if(time>14.21&&time<16.92){
   const r=.064*s(14.21,14.56,time)*(1-s(16.48,16.92,time)),ang=time*5.32;
   let [tx,ty,tz]=petalPosition(time);
   const pts=p(tx,ty,0);
   mesh(A.petal,3,2,(u,v)=>[pts[0]+r*((u-.5)*cos(ang)-(v-.5)*sin(ang)),ty+.021*(v-.5)*cos(3*ang),tz+r*((v-.5)*cos(ang)+(u-.5)*sin(ang))]);
   if(time>16.38)for(let n=0;n<2;n++){
     let age=s(16.38+.1*n,16.90,time);
     mesh(A.gold,36,1,(u,v)=>p(tx+(.021+age*.20+v*.012*sin(age*PI))*cos(u*TAU),ty+(.021+age*.17+v*.011*sin(PI*age))*sin(u*TAU),.026))
   }
 }
 lightWake(p,-.22+.25*(time-14),-.425-.33*sin((time-14)*.89),1.08,.6);
 const boatX=-.22+.25*(time-14),boatY=-.425-.33*sin((time-14)*.89),rock=.025*sin(time*3.18);
 lanternBoat(p,boatX,boatY,rock,f);
 card(A.bloom,-2.04 ,-.067,2.14,1.98,.14);
 card(A.bloom,2.21,-1.04,1.53,1.04,-.27)
}
function city(p,card,f){
 card(A.river,0,1.942,5.14,1.25);
 card(A.river,0,.72,4.8,.57);
 for(let j=0;j<15;j++){
   let x=(j-7)*.342;card(A['house'+(j%6)],x,1.82-.19*(j%3),.39+.124*cos(j*4.23),1.34+.94*abs(cos(.9+j*4.835))+.39*sin(1.61*j),.24*sin(j))
 }
 for(let j=0;j<8;j++)card(A['house'+(j+1)%6],(j-3.5)*.612,.95,.64,.58+.37*abs(cos(j*2)),.16*sin(j*5));
 mesh(A.grid,88,40,(u,v)=>{
  let a=TAU*u,b=.12+v*2.47;
  return p.globe(a,b)
 },1,[0,0,28,12]);
 for(let j=0;j<4;j++)mesh(A.grad,32,1,(u,v)=>p(-1.11+.751*cos(u*TAU),.18+.65*sin(u*TAU),.24-.048*(v+j)));
 for(let j=0;j<1;j++)card(A.moon,1.16,.1-.32*j,2.06,1.17-.075*j,-.027,12);
 for(let j=0;j<6;j++){
  const x=[-2.19,-1.88,-.32,.12,2.11,2.31][j];
  card(A.bank,x,-.28+.15*sin(j*3.73),.83+.15*sin(j),.37+.144*cos(j*4.36),x*.05);
 }
 for(let j=0;j<2;j++)mesh(A.gold,34,1,(u,v)=>{
    let a=u*TAU;return p(-1.11+.759*cos(a),.18+.656*sin(a),.208-.084*j-.013*v)
 });
 for(let k=0;k<12;k++){
   let X=-2.01+k*.354;
   for(let j=0;j<22;j++){
    let x=X+.041*sin(5*j+3*time+k*2.33),y=-.58-.034*j,w=.11+.042*sin(k+j*94+time*4.1);
    mesh([A.rose,A.gold,A.gold,A.gold,A.ice,A.ice,A.lemon,A.ice,A.turq,A.rose,A.ice,A.gold][k],1,1,(u,v)=>p(x+w*u,y+v*.016,.03))
   }
 }
 for(let i=0;i<110;i++){
   let x=sin(i*37)*2.09,y=-.7-.59*cos(i*7.71),w=.045+.023*sin(i*93+time*6);
   mesh(i%2?A.lemon:A.gold,1,1,(u,v)=>p(x+u*w,y+v*.013,.015))
 }
}


let phase,pt,palette,pull,open,turn,bookZ=.314,stage=0,target;
function hinge(a,r,y,z=0){return [r*cos(a)-z*sin(a),y,bookZ+r*sin(a)+z*cos(a)]}
function block(ang,x0,x1,dy,z0,z1,m,top,under){
 let P=(x,y,z)=>hinge(ang,x,y,z);
 mesh(top,30,2,(u,v)=>P(lerp(x0,x1,u),dy*(1-2*v),z1));
 mesh(under,30,2,(u,v)=>P(lerp(x0,x1,u),dy*(1-2*v),z0));
 for(let y of [dy,-dy])mesh(m,30,4,(u,v)=>P(lerp(x0,x1,u),y,lerp(z1,z0,v)),.91);
 for(let x of [x0,x1])quad(m,P(x,dy,z1),P(x,-dy,z1),P(x,-dy,z0),P(x,dy,z0),.84)
}
function leaf(r,y,f=0){
 let u=r/2.93,v=y/2.03,t=pt,rise=s(6.04+.216*v,9.08+.183*v,t),theta=PI*rise;
 // Varying curvature across the sheet, with the leading corner ahead of the gutter.
 const w=(.56+.44*s(3.03,4.15,t))*(1-s(8.1,9.5,t)),arc=sin(theta)*(.87+.15*sin(5.71*t+v*1.4));
 const mid=theta+arc*(u-.78-.11*v)+.078*sin(theta)*sin(6*t-2*v);
 const falloff=(1-s(6.45,7.32,t))*s(5.43,6.45,t);
 const breeze=(phase?s(2.94,3.67,pt):1)*w*(.12+.067*sin(4.6*t-v*2.8-u*1.8)+.041*sin(6*t+v*3.1))*u**3;
 const corner=.61*falloff*u**4*((1-v)*.5)**1.7;
 const air=(breeze+corner+.114*u*u*exp(-(((t-9.025-.108*v)/.159)**2)))*(1-s(9.16,9.337,t));
 const stretch=arc*u<.0001?1:sin(arc*u)/(arc*u);
 const off=.03+.035*sin(PI*u)+f;
 return [r*stretch*cos(mid)-off*sin(mid)-.36*air*cos(mid),y+.11*sin(theta)*u*u*(.27-v),bookZ+r*stretch*sin(mid)+off*cos(mid)+rise*(.081+.075*sin(PI*u))+air]
}
function leftPaper(x,y,offset=0){
  const u=x/2.93;
  const p=hinge(open,x,y,-.006-.022*sin(PI*u));
  const rest=phase>0?1-s(7.7,8.84,pt):0;
  return [p[0],y,lerp(p[2],bookZ+.055+.04*sin(u*PI),rest)+offset]
}
function board(){
 const t=pt;open=PI-.008*(1+.74*sin(time*1.76));
 turn=PI*s(6.04,9.08,t);
 block(0,.0,3.07,2.14,-.316,-.242,A.navy,A.navy,A.navy);
 block(0,.001,2.93,2.03,-.242,-.04,A.edge,A.paper,A.paper);
 block(open,.0,3.07,2.14,.184,.264,A.navy,A.navy,A.navy);
 block(open,.001,2.93,2.03,.062,.184,A.edge,A.paper,A.paper);
 // A flexible binding and individual air gaps under the two flyleaves.
 mesh(A.navy,26,1,(u,v)=>{let a=PI*(.48+1.03*u);return [.021+(.082+.186*(1-open/PI))*cos(a),2.018-4.036*v,bookZ-.143*open/PI+(.288-.151*open/PI)*sin(a)]});
 for(let layer=0;layer<3;layer++){
  const curve=(u,v)=>underLeaf(u,v,layer);
  if(layer==2)mesh(A.pages[phase+1],21,18,curve,1,[.5,0,1,1]);
  else mesh(A.paper,21,18,curve,.93+layer*.024)
 }
 mesh(A.pages[phase],20,13,(u,v)=>leftPaper((1-u)*2.93,2.03-4.06*v),1,[0,0,.5,1]);
 mesh(A.pages[phase],40,26,(u,v)=>leaf(u*2.93,2.03-4.06*v,.009),1,[.5,0,1,1]);
 mesh(A.pages[phase+1],40,26,(u,v)=>leaf((1-u)*2.93,2.03-4.06*v,-.004),1,[0,0,.5,1]);
 for(let side of [-1,1])mesh(A.paper,32,1,(u,v)=>leaf(u*2.93,side*2.03,.009-.013*v));
 // A stitched spine with a narrow gold fillet at the end.
 mesh(A.edge,18,5,(u,v)=>[(u-.5)*.247,-2.035,bookZ+.009-.22*v-.023*sin(PI*u)]);
 mesh(A.paper,12,2,(u,v)=>[(u-.5)*.24,-2.028+.44*v,bookZ-.007-.023*sin(PI*u)]);
 for(let j of [-1,1]){
   mesh(A.edge,26,2,(u,v)=>[j*2.921*u,-2.031,bookZ+lerp(j===-1?-.062:-.04,j===-1?-.008:.022,v)+.019*sin(PI*u)]);
 }
 mesh(A.navy,24,2,(u,v)=>[(u-.5)*.272,-2.144,bookZ-.205-.069*v-.037*sin(PI*u)]);
 mesh(A.edge,18,6,(u,v)=>[(u-.5)*.176,-2.0355,bookZ+.022-.241*v-.035*sin(PI*u)]);
 // ribbon
 mesh(A.silk,2,35,(u,v)=>[.26+.17*(u-.5)+.18*sin(v*4.5-time*1.5)*v+.32*v+.22*sin(3*time)*v*v*v,-2.02-1.11*v+.08*u*v,.21-.17*s(0,.21,v)+v*(.08+.056*sin(4.3*time-6*v))]);
}
function spread(k){
 if(k?pt<3.025:pt>9.31)return;
 const scene=phase+k,clock=foldState(k);
 const {point,card,pillar,f}=paperStage(k,scene,clock);
 if(scene===2){canal(point,card,f);return}
 if(scene===3){city(point,card,f);return}
 for(let j=0;j<3;j++)for(let sg of [-1,1]){
   let y=1.74-j*.36;
   card(A['hill'+(3*scene+j)],sg*(1.21+.03*j),y,2.44+.05*j,(1.37-.29*j)*(.95+.12*sg+.091*sg*cos(j*3)),-.08*sg,8)
 }
 if(!scene){
   mesh(A.willow,12,16,(u,v)=>point(-1.64+(u-.5)*2.19+.072*(1-v)*sin(3*time+v*4),.28-.03*u+.084*sin(3.66*time+u*3)*(1-v),2.29*(1-v)));
   for(let [x,y,b] of [[-1.27,.29,.81],[1.24,.32,.8],[-.19,-.66,1.07]]){
     templeLantern(point,x,y,b);
     for(let j=0;j<2;j++)mesh(A.lemon,32,1,(u,v)=>{
       let a=u*TAU,rr=.27+.15*((time*.56+j*.5)%1)+.004*v*(.57+.42*sin(3*a+time));return point(x+rr*cos(a),y+rr*sin(a),.014)
     })
   }
   card(A.puntFine,.07+time*.204,.829+.029*sin(time*3),.76,.28);
   west(point,card,f);
   card(A['hill2'],-2.157,-.59,1.04,.42,-.32);card(A['hill2'],2.11,.09,1,.57,.22)
 }else{
   for(let sg of [-1,1]){
     card(A.maple,sg*1.67,.41,1.34,1.48+.16*sg,sg*.19);card(A.maple,sg*2.21,.17,1.01,1.02-.12*sg);
     card(A.hill4,sg*1.76,-.03,1.64,.64,sg*.35);
     card(A.hill5,sg*1.16,-.65,1.82,.57,sg*.24)
   }
   function part(m,z,r,Z,R,tr=0){
     for(let i=0;i<8;i++){
      const p=(u,v)=>{let a=(i+u-.5)*PI/4,rr=lerp(R,r,v);
       return pillar(.08+sin(a)*rr,.06-cos(a)*rr,lerp(Z,z,v)+v*(tr*(2*u-1)**4)*.74-tr*.23*sin(v*PI))};
      mesh(m,tr?13:1,tr?5:1,p,.89+.095*cos(i*PI/4+.78))
     }
   }
   part(A.lintel,.018,.81,.43,.74);
   part(A.gold,.12,.811,.139,.811);part(A.paper,.37,.756,.385,.766);
   for(let i=-2;i<=2;i++){
    let a=i*.088;mesh(i===0?A.wall:A.eave,1,1,(u,v)=>pillar(.09+a+.080*(u-.5),-.667,.055+(1-v)*(.214+.057*cos(i*.84))))
   }
   for(let i=0;i<6;i++)mesh(A.paper,1,1,(u,v)=>pillar(.09+.49*(u-.5),-.899+.045*(i+v),.023+.029*i));part(A.paper,.423,.79,.48,.8);
   for(let j=0;j<5;j++){
    let z=.46+.384*j,r=.563-.047*j;
    part(A.shade,z,r,z+.246,r);
    part(A.rail,z+.003,r+.045,z+.075,r+.046);
    part(A.gold,z-.017,r+.052,z+.004,r+.05);
    for(let i=0;i<8;i++){
     let a=(i+.5)*TAU/8,R=r+.243;
     if(i===6||i===7)eaveBell(pillar,.08+sin(a)*R,.06-cos(a)*R,z+.314,j);else mesh(A.bell,2,4,(u,v)=>pillar(.08+sin(a)*R+.064*(u-.5)+v*.012*sin(4*time+j+i),.06-cos(a)*R,z+.325-.123*v));
     if(i%2===0)mesh(A.fire,2,2,(u,v)=>pillar(.08+sin(a)*(r+.04)+.044*(u-.5),.06-cos(a)*(r+.04),z+.234-.102*v))
    }
    part(A.brick,z+.239,r,z+.26,r+.061);
    part(A.woven,z+.247,r+.246,z+.392,j===4?.045:r-.073,.092)
   }
   part(A.gold,2.37,.061,2.56,.022);part(A.gold,2.55,.044,2.74,.001);
   for(let i=0;i<8;i++){
     let a=(i+.5)*TAU/8;
     mesh(A.gold,1,9,(u,v)=>{
       let r=.044+.564*v,b=a+(u-.5)*.03;
       return pillar(.08+sin(b)*r,.06-cos(b)*r,2.40-.086*v-.019*sin(v*PI))
     })
   }
   for(let i=0;i<4;i++)part(A.gold,2.39+.048*i,.092-.015*i,2.419+.048*i,.088-.016*i);
   card(A.hill4,-.67,-.85,.97,.28);card(A.hill5,.74,-.91,1.09,.34,.1);
   for(let i of [-1,1])card(A.maple,1.38*i,-.34,.67,.74,.03);
 }
}
function crane(t,i){
 let u=(t-2.29-i*.45)/3.19,lead=i===0,xx=-3.58+u*7.47,yy=-.46+.96*cos(5.3*u)+.66*i,zz=2.29+.26*i-.51*sin(5.79*u)-.25*u;
 let size=(lead?1:.68)*(.453+.271*sin(PI*u));
 return {u,xx,yy,zz,size}
}
function birds(){
 if(time>13.28)return;
 for(let i=0;i<3;i++){
   let t=time>6.68?time-5.52:time;
   const {u,xx,yy,zz,size}=crane(t,i);if(u<-.24||u>1.5)continue;
   let k=time>6.68?.64:1,scale=size*k*s(-.17,.07,u)*(1-s(1.08,1.4,u))*(time<6.68?(1-s(6.12,6.64,time)):s(6.68,7.55,time));
   const p=(x,y,z)=>[k*xx+(1-k)*(-2.8)+scale*x,yy+scale*y+(1-k)*4,zz+1.08*(1-k)+scale*z];
   quad(A.bird,p(-.64,0,.19),p(.64,0,.19),p(.64,0,-.19),p(-.64,0,-.19));
   for(let d of [-1,1]){
    let r=sin(t*8.8-.57*i),h=r*.89+.21;
    mesh(A.wing,7,20,(a,b)=>{let v=1-b;let wing=v*(.79+.15*v);return p((a-.65)*(.46+.35*v)-.078-.19*v*v,d*wing*(.9-.39*abs(h)),wing*h+.187*sin(PI*v)*cos(t*8.8-.57*i)-.074+.03*sin(PI*a))})
   }
 }
}
function flecks(){
 if(time>6.43&&time<13.24){
   for(let i=0;i<13;i++){
    let a=time*1.6+i*2.76,r=(.075+.043*sin(i*3.1))*s(6.43,7.3,time)*(1-s(12.14,13.24,time)),t=(time-6.43+i*.62)%5,x=-2.76+1.23*t+.52*cos(i),y=sin(i*4)*1.5-.4,z=3.75-.69*t+.16*sin(a);
    const p=(u,v)=>[x+r*(u*cos(a)-v*sin(a)),y+.7*r*v*sin(a*.8),z+r*(u*sin(a)+v*cos(a))];
    quad(A.leaf,p(-1,1),p(1,1),p(1,-1),p(-1,-1))
   }
 }
 seed=279553;for(let j=0;j<54;j++){
   let x=((rnd(0,8)+time*rnd(.53,1.32)+1.65*s(5.6,7,pt)+palette*1.65)%8)-4,y=rnd(-2,2),z=.42+(rnd(0,2.3)+6-time*rnd(.32,.67)%2.3)%2.3;
   let w=rnd(.03,.088)*s(.42,.79,z)*(1-s(2.43,2.72,z)),a=time*3.36+j;
   if(!w)continue;
   let P=(l,b)=>[x+w*(l*cos(a)+.56*b*sin(a)),y+b*w*cos(a*.77),z+w*(l*sin(a)-b*cos(a))];
   quad(j%3===0?A.blade:palette<.55?A.petal:palette<1.43?A.leaf:palette<2.58?A.petal:A.blade,P(-.5,-.5),P(.5,-.5),P(.5,.5),P(-.5,.5));
 }
}

// Light tied to actual projected positions, so the glints stay on the moving paper.
function haloPass(c,t){
 c.save();c.globalCompositeOperation='screen';
 function shine(x,y,z,r,shade,a){
   let [u,v,d]=project([x,y,z]);if(d>.15)glow(u,v,r*9/max(d,lerp(1,6.7,s(0,.006,micro))),shade,a*lerp(1,.68,s(0,.006,micro)))
 }
 let west=1-s(4.85,5.64,t),dusk=s(6.65,7.71,t)*(1-s(11.64,12.21,t)),
 canalLight=s(13.45,14.18,t)*(1-s(17.51,18.51,t)),blue=s(19.54,20.4,t)*(1-s(21.73,22.87,t));
 if(west>0){
   for(let [x,y,l] of [[-1.27,.29,.81],[1.24,.32,.8],[-.19,-.66,1.07]]){
    shine(x,y,.73+.04*l,.065,'#ffe13a',.22*west);
    shine(x,y-.21,.49,.037,'#f8c541',.4*west);
   }
   shine(.1+t*.204,.83,.61,.08,'#ff9328',.2*west)
 }
 if(dusk>0){
   for(let i=0;i<5;i++)shine(.06,-.5+.043*i,.96+i*.384,.17-i*.012,'#ff7228',.29*dusk);
 }
 if(canalLight>0){
   let x=-.22+.25*(time-14),y=-.425-.33*sin((time-14)*.89);
   shine(x,y-.18,.49,.084,'#ff8033',.44*canalLight);
   shine(x,y-.24,.43,.042,'#ffbd51',.44*canalLight);
   for(let [u,v] of [[-.7,.62],[.7,.62],[1.8,.56],[-1.8,.56]]){
    shine(u,.3,v,.115,'#ff9346',canalLight*.52)
   }
   for(let i of [-1,1])shine(i*1.15,1.13,1.37,.105,'#ff8845',.53*canalLight)
 }
 if(blue>0){
    seed=76654;
    for(let j=0;j<63;j++){
      let xx=rnd(.021,.99)+.009*sin(t+j*.72),yy=rnd(.021,.49),rad=rnd(.0007,.0025),gain=blue*(.59+.41*cos(t*2.23+j));
      glow(xx,yy,rad*6,'#59c5ff',gain*.52);
      c.globalAlpha=gain;
      oval(c,xx,yy,rad,rad,'#fff8ce');
      if(j%5===0)path(c,'M'+(xx-rad*3)+' '+yy+'h'+rad*6+'M'+xx+' '+(yy-rad*4)+'v'+rad*8,null,'#e5fcff',.0009)
    }
    c.globalAlpha=1;
    shine(-1.11,.17,1.19,.258,'#ff8021',.4*blue);
    shine(-1.14,-.3,1.16,.141,'#ffab13',.35*blue);
    shine(1.19,.04,.75,.198,'#ff7e42',.64*blue);
    shine(1.11,-.72,.46,.106,'#ff8523',.54*blue);
    shine(-1.21,-.77,.46,.125,'#ff8421',.46*blue);
    for(let j=0;j<8;j++)shine(-2.23+.642*j,1.36,1.75+.55*cos(2*j),.138,j%2?'#08a8ff':'#685bfd',blue*(.31+.2*sin(time*2.1+j)))
 }
 // A ribbon of gold dust rising off the leading edge of each leaf.
 if(pull>.001){

   let tint=['#fff49a','#ffe1cf','#b6f3ff'][phase];
   let pts=[];
   for(let j=0;j<79;j++){
    let v=j/78;
    let q=leaf(2.915,lerp(-2.015,2.015,v),.022),[x,y]=project(q);
    pts.push([x,y]);if(j%5===0)glow(x,y,.051,tint,.26*pull);
   }
   c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);
   c.lineWidth=.0017;c.strokeStyle=tint;c.globalAlpha=.79*pull;c.stroke();c.globalAlpha=1;
   const B=.5+.427*cos(t*3.92);
   seed=30601;
   for(let j=0;j<155;j++){
     let v=(rnd(0,1)+t*.067)%1,dep=(rnd()+t*.784)%1;
     let loc=pts[floorJS(v*78)],a=dep*TAU+t*2+v*5;
     let x=loc[0]+dep*(.1+.14*cos(a)),y=loc[1]+dep*(.065*sin(a)-.16);
     let r=rnd(.0004,.0023),br=sin(dep*PI)*pull*(.65+.35*cos(a*2));
     glow(x,y,r*7,tint,.49*br);
     c.globalAlpha=br;oval(c,x,y,r,r*1.13,'#fffed1',a);
     if(j%9===0){path(c,'M'+(x-r*3.3)+' '+y+'h'+(r*6.6)+'M'+x+' '+(y-r*4.4)+'v'+(r*8.8),null,tint,.00086)}
   }
   c.globalAlpha=1;
   let [l,b]=pts[floorJS(B*78)];glow(l,b,.081,tint,.62*pull);glow(l,b,.026,'#fffbdf',.65*pull);
 }
 c.restore()
}
function streamers(){
 let active=pull;if(active<.01)return;
 seed=10289;
 for(let i=0;i<28;i++){
   let q=(rnd()+time*.631)%1,r=active*sin(PI*q)*rnd(.032,.096),a=3.14*q+time+i*2;
   let x=3.42-6.89*q, y=rnd(-1.4,1.9)+.81*cos(a),z=.67+2.53*sin(PI*q)+.5*cos(i*3.23+time*2);
   mesh(phase===0?A.leaf:phase===1?A.petal:i%2?A.petal:A.blade,2,2,(u,v)=>{
     let X=(u-.5)*r*2,Y=(v-.5)*r*1.78;return [x+cos(a)*X-sin(a)*Y,y+.56*Y*sin(a+.64),z+.73*sin(a)*X+.94*cos(a)*Y]
   })
 }
}

// Sunset. The sun travels below the far ridge, while its light remains on the clouds.
function sunsetAt(t){
 const u=cl((t-7.32)/4.0),p=u*u*(1.91-.91*u);
 return [.135+.187*s(7.67,11.36,t),.34+.318*p,.082-.007*p];
}
function evening(c,t){
 const on=s(6.83,7.66,t)*(1-s(11.86,12.94,t));
 if(on<=0)return;
 const [x,y,r]=sunsetAt(t),late=s(8.43,11.19,t);
 c.save();
 const horizon=x=>.548-.018*x+.021*sin(16*x-1.92)+.009*cos(48*x)+.005*sin(111*x)+.0011*cos(395*x);
 // Two rows of paper hills seen in the last light, sharing the same occlusion contour.
 for(let j=0;j<2;j++){
   let hill=new Path2D();hill.moveTo(0,.81);
   for(let i=0;i<=480;i++){
     let q=i/480;
     hill.lineTo(q,j?.586+.027*sin(q*18-.6)+.014*sin(q*32)+.004*cos(149*q)+.002*sin(q*282):horizon(q))
   }
   hill.lineTo(1,.81);
   c.globalAlpha=on*(j?.7:.85);
   c.fillStyle=wash(c,.503,.767,...(j?['#693174af','#54275aeb','#3c1b5000']:['#ac4566','#864170cf','#6e427800']));c.fill(hill);
   c.lineWidth=.0012;c.strokeStyle='#ffcb9555';c.stroke(hill)
 }
 c.globalAlpha=on;
 const ridge=new Path2D();ridge.moveTo(-.01,-.04);ridge.lineTo(1.01,-.04);
 for(let i=360;i>=0;i--){let q=i/360;ridge.lineTo(q,horizon(q))}
 ridge.closePath();
 c.save();c.clip(ridge);
 c.globalCompositeOperation='screen';
 haze(c,x,.48,.54,'#ff5116',.43,.44);
 haze(c,x,y,.336,'#ff7b2a',.77,.87);
 haze(c,x,y,.165,'#ffb629',.6);
 c.globalCompositeOperation='source-over';
 oval(c,x,y,r,r,wash(c,y-r,y+r,'#fffde6',rgb('#fffaad','#ffd765',late),rgb('#fff7b1','#ff7c46',late)));
 for(let j=0;j<26;j++){
   let yy=.33+.0055*j+sin(j*68)*.009,xx=.32+.215*sin(j*94)-t*.009;
   const ell=.031+.134*(.5+.5*cos(j*18));
   oval(c,xx,yy,ell,.0008+.0015*(.5+.5*sin(j)),j%3?'#ffbc6c5b':'#fff0ac66',-.024)
 }
 c.restore();
 c.globalCompositeOperation='screen';
 haze(c,x,horizon(x),.312,'#ff6925',.44*(1-s(10.87,11.85,t)),.14);
 haze(c,x,horizon(x)-.008,.12,'#ffad2f',.61*s(8.8,10.34,t)*(1-s(10.76,11.40,t)),.066);
 c.restore()
}
function nightSky(c,t){
 if(t<21.47)return;
 const k=s(21.47,23.08,t),down=1-s(23.44,24.77,t);
 c.save();c.globalAlpha=k;
 box(c,wash(c,0,1.35,'#020619','#081343','#161b54','#1d3e8c'),0,0,1,1.35);
 c.globalCompositeOperation='screen';
 let dy=(rig[3]-5.5)*.114;
 haze(c,.23,.59+dy,.86,'#2446c0',.33);
 haze(c,.9,.23+dy,.63,'#40319c',.34);
 seed=673;for(let i=0;i<745;i++){
  let u=rnd(-.2,1.2),v=rnd(-.69,1.84),f=rnd(.66,1.1);
  let X=u+rig[5]*.0016,Y=v+f*dy,r=rnd(.0003,.00165);
  if(Y<0||Y>1.34)continue;
  c.globalAlpha=k*down*(.36+.26*cos(t*2+i*51));
  if(i%11===0)haze(c,X,Y,r*10,'#628cfe',.86);
  oval(c,X,Y,r,r,i%3?'#fff9de':'#99e7ff')
 }
 c.restore()
}
// All launches, shells and falling embers are drawn in the book's world coordinates.
// [time of burst, centre xyz, radius, lifetime, colour, number of stars]
const shells=[
 [22.054,-1.22,2.55,4.27,1.13,1.45,'#ffbd50',100],
 [22.40,1.18,2.23,4.88,.975,1.48,'#ff89b4',86],
 [22.72,-1.26,2.07,5.86,.69,1.43,'#66ccff',68],
 [22.90,1.26,1.66,6.3,.74,1.42,'#ff8bab',64],
 [23.071,-.014,1.34,6.81,1.93,1.689,'#ffcb66',168]
];
function sparks(){
 const t=time,c=ctx;
 if(t<21.28)return;
 c.save();c.globalCompositeOperation='screen';c.lineCap='round';
 for(let j=0;j<shells.length;j++){
   const [boom,x,y,z,R,life,tint,count]=shells[j],age=t-boom,hero=j===4;
   const launch=hero?.91:.723;
   if(age<-launch||age>life)continue;
   if(age<.11){
     const progress=cl(1+age/launch),f=1-s(.0,.105,age),lead=x*.6+(hero?-.44:.12);
     const at=q=>project([lerp(lead,x,q)+.038*sin(q*PI*2),y+.6*(1-q),lerp(1.76,z,q*(1.51-.51*q))]);
     for(let i=0;i<26;i++){
       let u=i/26,q=progress-u*.214;
       if(q<0)break;
       let [a,b]=at(q),[d,e]=at(max(0,q-.009));
       c.globalAlpha=f*(1-u)**2;
       c.strokeStyle=i<6?'#fff9c7':tint;c.lineWidth=.0028-.002*u;
       c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();
       if(i%2===0)oval(c,a+.012*u*sin(i+t*24),b+.003*cos(i),.00165,.00165,tint)
     }
     const [X,Y]=at(progress);
     glow(X,Y,.041,tint,.65*f);glow(X,Y,.012,'#ffffea',f);
     c.globalAlpha=f;oval(c,X,Y,.004,.004,'#fffde3');c.globalAlpha=1
   }
   if(age<0)continue;
   const u=age/life,[cx,cy,d]=project([x,y,z]),radius=R*.5*cam.mag/d;
   const sprite=['#ffe6b8',tint,hero?'#ffa169':tint,hero?'#ffdc8e':'#fff3c0'];
   let flash=(1-u)**5;
   glow(cx,cy,radius*1.52,tint,.48*flash);
   glow(cx,cy,radius*.37,'#ffedc1',.85*flash);
   glow(cx,cy,radius*.111,'#ffffed',.92*(1-u)**6);
   seed=4977+j*612;
   for(let i=0;i<count;i++){
     const phi=TAU*(i+rnd(-.35,.35))/count,depth=rnd(-.82,.82);
     const rad=R*rnd(.67,1.1)*sqrt(1-depth*depth)*(i%4===0?.62:1);
     let a=rad*cos(phi),b=rad*sin(phi);
     let lifeEnd=rnd(.68,1),phase=rnd(0,TAU),freq=rnd(22,51),size=rnd(.0014,.0036);
     let bright=(1-s(lifeEnd-.27,lifeEnd,u)),drag=rnd(3.3,5.1);
     let tone=sprite[i%4],g=R*rnd(.24,.43);
     if(bright<=0)continue;
     const pos=v=>{
       let p=(1-exp(-v*drag));
       return project([x+a*p+.052*v*v,y+R*depth*p*.36,z+b*p-g*v*v])
     };
     let [px,py]=pos(u),tw=.5+.5*cos(phase+age*freq+sin(age*6));
     const blink=lerp(1,.09+.91*tw**1.34,s(.15,.56,u));
     let light=bright*blink;
     const tail= min(u,.054+.243*(1-u));
     c.strokeStyle=tone;
     let lastX=px,lastY=py;
     for(let m=1;m<=7;m++){
       let k=m/7,[X,Y]=pos(u-tail*k);
       c.globalAlpha=bright*(.46+.49*blink)*(1-k*.94)**1.61*(1-s(.43,.94,u));
       c.lineWidth=(hero?.0024:.00175)*(1-k*.58);
       c.beginPath();c.moveTo(lastX,lastY);c.lineTo(X,Y);c.stroke();
       if(i%3===0&&m%2){
          c.globalAlpha=bright*(1-.8*k)*(.44+.41*sin(phase-m*2.98+age*34));
          oval(c,X+.003*sin(i+m),Y+.007*k,size*.52,size*.52,tint)
       }
       lastX=X;lastY=Y
     }
     if(light>.06)glow(px,py,size*(hero?8:6),tone,light*(.18+.28*s(.03,.28,u)));
     c.globalAlpha=light;oval(c,px,py,size,size,i%3?'#fff9d3':tone);
     if(hero&&i%5===0&&tw>.56){
       let r=.014*(tw-.54)*2.45;
       c.globalAlpha=light*.91;c.strokeStyle='#fff9d4';c.lineWidth=.0011;c.beginPath();c.moveTo(px-r,py);c.lineTo(px+r,py);c.moveTo(px,py-1.5*r);c.lineTo(px,py+1.5*r);c.stroke()
     }
   }
   c.globalAlpha=1
 }
 c.restore()
}
function fadeNight(c,t){
 if(t<=24.11)return;
 c.save();c.globalCompositeOperation='source-over';
 c.globalAlpha=s(24.11,24.91,t);box(c,'#000000',0,0,W,H);c.restore()
}

// Distances along the rail are in book units. The flight is a single parabola.
// The stance eases into the push and out of the landing with matching horizontal speeds.
const liftAt=14.68,landAt=15.24,catSpan=.434;
function bound(t){
 let a=cl((t-liftAt)/(landAt-liftAt)),dx=1.094;
 const depart=-.376,arrive=depart+dx*(landAt-liftAt);
 const before=depart-dx*.055,after=arrive+dx*.071;
 let x=t<14.57?lerp(-1.432,before,bridgeWalk((t-13.25)/1.18))
   :t<liftAt?before+.055*dx*((t-14.57)/.11)**2
   :t<landAt?depart+dx*(t-liftAt)
   :t<15.382?after-.071*dx*((15.382-t)/.142)**2
   :lerp(after,1.56,bridgeWalk((t-15.397)/2.49));
 let z=.398*4*a*(1-a);
 return {a,x,z,before,after}
}
function catTrack(t){
 const {x,z}=bound(t);return [x,.262,1.736-.315*(1-cos(x*TAU/4.37))+z]
}
function makeCatTile(){
 A.catPen=canvasLayer(704,512,()=>{});
 A.inkCat=tile(704,512,()=>{});
}
// Only a single reusable texture. Shoulder, spine, paw and tail curves are evaluated on each frame.
function drawCat(p,t){
 const {x,z,before,after}=bound(t);
 const c=A.catPen.getContext('2d'),step=catSpan*241/512;
 const q=((x-lerp(before,after,s(14.43,15.38,t)))/step+.19)*TAU;
 const glance=s(14.31,14.55,t)*(1-s(14.82,15.11,t));
 const crouch=s(14.36,14.563,t)*(1-s(14.563,14.705,t));
 const push=s(14.557,14.701,t)*(1-s(14.701,14.88,t));
 const tuck=s(14.71,14.90,t)*(1-s(14.967,15.18,t));
 const reach=s(14.59,14.745,t)*(1-s(15.153,15.29,t));
 const descend=s(14.964,15.193,t)*(1-s(15.20,15.31,t));
 const land=s(15.227,15.319,t)*(1-s(15.319,15.481,t));
 const hindLand=s(15.29,15.365,t)*(1-s(15.365,15.5,t));
 const weight=s(14.337,14.474,t)*(1-s(15.353,15.551,t));
 const frontUp=s(14.584,14.76,t)*(1-s(14.97,15.237,t));
 const backUp=s(14.69,14.942,t)*(1-s(15.10,15.305,t));
 const pose={
   chest:crouch*31-34*push-10*tuck+15*descend+44*land,
   hip:crouch*53-10*push-7*tuck-26*descend+31*hindLand,
   tail:48*crouch+85*push+49*reach-34*descend-23*land,
   reach,tuck,weight,nod:.073*crouch+.16*descend+.12*land,
   paws:[
    [-32+33*crouch-98*push+29*tuck-64*descend,294-42*backUp+6*push],
    [10+8*crouch-110*push+46*tuck-57*descend,294-60*backUp+4*push],
    [18+98*frontUp+23*descend-8*land,294-102*frontUp-13*tuck],
    [-17+89*frontUp+64*descend,294-81*frontUp-16*tuck]
   ]
 };
 c.clearRect(0,0,704,512);c.save();c.translate(96,96);catCel(c,q,glance,pose);c.restore();
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A.inkCat.t);
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,A.catPen);gl.generateMipmap(gl.TEXTURE_2D);
 const rail=X=>1.27-.3154*(1-cos(X*TAU/4.37));
 let alpha=-.454*sin(x*TAU/4.37);
 mesh(A.inkCat,20,7,(u,v)=>{
   let offset=((704*u-96)/512-.57)*catSpan,Z=catSpan*(391-v*512)/512;
   let X=x+offset-.67*alpha*Z;
   return p(X,.262,rail(x+offset)+Z*(1-.24*alpha*alpha)+z)
 })
}

// 细节机位。用放映秒数选镜头，物体运动仍由同一条动作曲线驱动。
let micro=0,shift=0;
function reframe(a,t,q){
 micro=0;shift=0;
 // 拉远时连续改变视角和焦平面，画面宽度按倍率插值。
 function mixLens(b,f){
   const r=a.map((v,i)=>lerp(v,b[i],f));
   r[4]=Math.exp(lerp(Math.log(a[4]),Math.log(b[4]),f));
   return r
 }
 if(t<7.31){
   let d=dolly([
     [-.7,-1.435,.17,.829,.81,-24,23,-.024,3.15],
     [.96,-1.301,.197,.731,.97,-11,17,-.016,2.92],
     [1.63,-1.225,.168,.755,1.154,-5,15,-.008,2.68],
     [2.16,-.979,.12,.874,1.96,-1,18,.003,2.27],
     [2.91,-.25,-.12,1.21,4.16,4,25,.002,1.79],
     [3.53,-.081,-.15,1.32,5.25,3,28,-.01,1.71],
     [4.02,-.57,-.12,1.51,4.55,-4,22,-.02,1.84],
     [4.54,-1.362,-.23,1.802,2.54,-13,16,-.025,2.28],
     [4.86,-1.015,-.58,1.834,1.929,-12,12,-.024,2.49],
     [5.27,-.318,-1.034,1.91,1.838,-5,5,-.012,2.52],
     [5.67,.353,-1.262,2.122,2.032,3,1,.009,2.42],
     [5.99,.823,-1.337,2.22,2.47,7,2,.026,2.31],
     [6.4,1.263,-1.03,2.12,3.67,10,7,.015,1.87],
     [6.96,1.589,-.69,1.79,4.716,15,14,-.009,1.55],
     [7.48,1.48,-.52,1.476,4.79,15,19,-.02,1.47]
   ],t);
   micro=.012*(1-s(1.67,3.08,t))+.009*s(3.72,4.77,t)*(1-s(5.86,6.78,t));
   return mixLens(d,1-s(6.46,7.31,t))
 }
 if(t>=10.54&&t<14.53){
   const k=s(10.54,12.17,t)*(1-s(12.82,14.53,t));
   const d=dolly([[10.4,-.404,-.14,1.87,1.08,-21,1,-.014,3],[11.73,-.49,-.184,1.834,.698,-9,-6,-.017,3.65],[12.46,-.552,-.219,1.804,.594,-16,-3,-.01,3.81],[13.5,-.69,-.22,1.84,.731,-28,3,.012,3.46],[14.6,-.76,-.27,1.68,1.21,-21,5,.012,2.68]],t);
   micro=k*.019;
   return mixLens(d,k)
 }
 if(t>=19.25&&t<25.375){
   const k=s(19.25,20.78,t),[x,y,z]=catTrack(q);
   const cat=[t,x+.115,y,1.761+.51*(z-1.71),2.37-.46*s(20.47,22.24,t),-6+18*s(19.25,22.9,t),4+.3*cos(t*3),-.011,2.66];
   const u=s(22.25,24.34,t),bx=-.22+.25*(q-14),by=-.425-.33*sin((q-14)*.89);
   const boat=[t,bx+.138-.066*u,by-.018-.163*u,.765-.147*u,1.59-.378*u,-22+26*u,11+10*u,-.017+.023*u,2.5];
   const drop=s(21.56,22.97,t),pullback=1-s(23.68,25.375,t);
   let d=cat.map((v,i)=>lerp(v,boat[i],drop));
   d[4]+=.249*sin(PI*drop);
   d[1]+=.078*sin(PI*drop);
   d[6]+=4.3*sin(PI*drop);
   micro=lerp(lerp(.00143,.011,k),.0036+.0041*pullback,drop)*s(19.25,19.46,t)*(1-s(25.11,25.375,t));
   return mixLens(d,k*pullback)
 }
 if(t>=27.55&&t<30.75){
   let k=s(27.55,28.98,t)*(1-s(29.24,30.75,t)),v=s(27.93,30.48,t);
   const d=[t,-1.08+.973*v,-.114,1.24-.046*v,2.54-.395*sin(v*PI),-16+28*v,6+9*v,.028-.051*v,2.35];
   micro=.007*k;return a.map((b,i)=>lerp(b,d[i],k))
 }
 return a
}
function detailPrints(){
 const old=seed;seed=73219;
 A.bronze=tile(720,192,(c,w,h)=>{
   let g=c.createLinearGradient(0,0,w,0);
   ['#514457','#e67628','#ffdf80','#dc7540','#6e3730','#572431','#ae503c','#ffd36e','#75222a','#514457'].forEach((x,i)=>g.addColorStop(i/9,x));
   box(c,g,0,0,w,h);
   for(let j=0;j<126;j++)box(c,'#fff9cf23',0,rnd(0,h),w,rnd(.2,1.5));
   for(let j=0;j<16;j++){
     c.save();c.translate(45*j,103);
     path(c,'M-22 32Q-14 3 0 -54Q14 3 22 32Q2 -6 -22 32Z','#8c3f42aa','#ffc66d',3);
     oval(c,0,-8,3,9,'#ffe091');c.restore()
   }
   grainInk(c,w,h,6500)
 });
 A.brass=tile(384,64,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);
  ['#ae6451','#e99535','#fffcba','#ffb444','#eb8339','#7f3336','#fcb43b','#fff6c3','#ae6451'].forEach((x,i)=>g.addColorStop(i/8,x));
  box(c,g,0,0,w,h);box(c,'#ffc04f',0,3,w,6);box(c,'#fff3b7',0,53,w,6);grainInk(c,w,h,900)
 },2);
 A.lacquer=tile(128,98,(c,w,h)=>box(c,wash(c,0,h,'#b53626','#410f26','#84242d'),0,0,w,h));
 A.fringe=tile(210,430,(c,w,h)=>{
   for(let i=0;i<50;i++){
     let x=rnd(-86,86);
     path(c,'M'+(105+x*.38)+' 0Q'+(102+x*.81)+' 150 '+(105+x)+' '+rnd(367,422),null,['#fa6140','#da2842','#e93924','#fe9844','#ac1a35'][i%5],rnd(1.8,7))
   }
   for(let j=0;j<3;j++)box(c,'#ffc056',65,17+j*8,80,5)
 },2);
 A.bellBead=tile(96,96,(c,w,h)=>{oval(c,48,48,44,44,wash(c,0,96,'#fff5ab','#ee8039','#a1232f'),'0','#ffdc7c',4);oval(c,34,28,10,10,'#ffffe7')},2);
 A.relief=tile(1320,156,(c,w,h)=>{
    box(c,wash(c,0,h,'#fee6bc','#d5c6b5','#ba9785','#f4dabc'),0,0,w,h);
    for(let i=0;i<24;i++){
      c.save();c.translate(i*55+27,0);
      path(c,'M0 144Q-49 117 0 11Q49 117 0 144Z',wash(c,0,h,'#fff3d9','#d7c4ac','#b29b98'),'#946e64',4);
      path(c,'M0 139Q-41 110 0 16L0 113',null,'#fff6d5',4);
      path(c,'M1 104Q11 108 13 73',null,'#b98d68',3);c.restore()
    }
    grainInk(c,w,h,16000,.79)
 });
 A.lattice=tile(1440,430,(c,w,h)=>{
    box(c,wash(c,0,h,'#b39b84','#e4dcd2','#ffe7ce','#bf9690'),0,0,w,h);
    for(let j=0;j<5;j++){
     c.save();c.translate(j*288+144,212);
     for(let [r,y,col] of [[133,193,'#f7daa1'],[127,186,'#7c5054'],[119,176,'#edd3b1'],[108,164,'#8a5341'],[93,140,'#612f38'],[84,130,'#f6852f']])oval(c,0,0,r,y,col);
     oval(c,0,4,76,119,wash(c,-122,124,'#ed6220','#ffc930','#fffeaa','#ffb334'));
     for(let k=0;k<12;k++){let r=k*TAU/12;oval(c,115*cos(r),168*sin(r),3.9,6.3,'#ffe2a6')}
     path(c,'M-69 45Q-70 112 0 117 Q82 86 55 -23 Q59 36 22 47 Q-36 -13 -3 -85 Q-65 -42 -69 45Z','#ffef9e');
     oval(c,0,76,27,52,'#fffbc7');c.restore()
    }
    grainInk(c,w,h,22000,.8)
 },2);
 A.sakura=tile(384,384,(c,w,h)=>{
   c.translate(192,192);
   for(let j=0;j<5;j++){
     c.rotate(TAU/5);
     path(c,'M0 6C-127 -112 -58 -201 -4 -155 Q34 -202 62 -146 Q100 -76 0 6Z',wash(c,-180,0,'#fff0f3','#ffb5c2','#d93d6b'),'#fff2dc',4);
     for(let i=-2;i<=2;i++)path(c,'M0 0Q'+i*22+' -44 '+i*22+' -106',null,'#ffdfd991',2.5)
   }
   for(let j=0;j<19;j++){c.rotate(TAU/19);let r=rnd(18,61);box(c,'#ffe795',0,-r,2,r);oval(c,0,-r,4.5,5,'#fffce3')}
 });
 A.tide=tile(200,16,(c,w,h)=>{path(c,'M0 7 Q70 -5 200 7 Q121 16 0 7','#fff6cc')},2);
 A.puntFine=tile(1500,650,(c,w,h)=>{
   c.save();c.scale(2.5,2.5);
   const gold='#ffcc77',amber='#e59049',ink='#37213e';
   const edge='M10 133Q221 217 588 118L514 219 Q329 259 93 222Z';
   path(c,edge,wash(c,145,241,'#b34830','#311c39','#562138','#251e40'),gold,4);
   c.save();c.clip(new Path2D(edge));
   for(let j=0;j<56;j++){
    const v=139+j*1.51;
    path(c,'M6 '+v+' Q276 '+(v+78-29*j/56)+' 589 '+(v-13),null,j%8===0?'#ffb96b':'#f9976773',j%8===0?1.5:rnd(.24,.72))
   }
   for(let j=0;j<48;j++){
    let u=rnd(22,563);
    oval(c,u,190+31*sin(u*.005),rnd(.8,1.7),1.1,amber)
   }
   c.restore();
   path(c,'M6 128Q221 214 593 111',null,ink,8);
   path(c,'M6 125Q221 211 593 108',null,gold,3);
   path(c,'M158 176V63H419V162Q285 186 158 176Z',ink,'#c97147',4);
   for(let j=0;j<6;j++){
     c.save();c.translate(165+j*42,74);
     let h=98-j*1.41;
     box(c,wash(c,3,h,'#f06d23','#ffd177','#fff8b5','#ffbc44'),0,0,36,h);
     for(let x of [4,18,32])box(c,'#863039',x,0,1.7,h);
     for(let y of [12,31,h-24,h-6])box(c,'#81333a',0,y,36,2);
     for(let y of [22,h-14]){
      path(c,'M4 '+y+'l14 -9 14 9 -14 9Z',null,'#83333c',2)
     }
     path(c,'M4 53L18 37L33 53L18 69Z',null,'#cf5e32',1.7);
     if(j%2===0)oval(c,18,53,4.1,4.1,'#fff4b4',0,'#b84130',1);
     c.restore()
   }
   for(let [x,y] of [[103,154],[148,167],[423,156],[472,144]]){
     box(c,'#75202a',x,69,6,y-68);box(c,'#ffba4a',x+.4,69,1.5,y-68)
   }
   let roof='M78 82 Q107 10 202 12 Q305 15 397 4 Q469 4 491 67 Q271 99 78 82Z';
   path(c,roof,wash(c,0,93,'#63cebc','#1d847e','#21435b','#10203d'),gold,3);
   c.save();c.clip(new Path2D(roof));
   for(let j=0;j<26;j++){
     const x=68+j*17,dx=(298-x)*.36;
     path(c,'M'+x+' 94 q'+(.12*dx)+' -63 '+dx+' -90',null,'#102443',6);
     path(c,'M'+(x+1)+' 94 q'+(.12*dx)+' -63 '+dx+' -90',null,j%3===0?gold:'#8ccdc5',2.6)
   }c.restore();
   path(c,'M77 81Q273 101 493 66L487 77Q266 110 79 90Z','#4e2236',gold,2);
   for(let j=0;j<31;j++){
     let x=86+j*13;oval(c,x,86+.088*(x-86)-.00031*(x-86)**2,2.8,2.8,'#fd9453')
   }
   for(let [x,y,dx] of [[104,92,-41],[475,79,52]])path(c,'M'+x+' '+y+'l'+dx+' -9 v12',null,'#70332c',4);
   for(let [x,y,j] of [[22,132,0],[465,144,1]])for(let n=0;n<8;n++){
     let X=x+n*15,Y=y+(j?-3.22:3.81)*n;
     box(c,ink,X,Y-12,3.4,18);oval(c,X+1.2,Y-14,3,3,gold);
     if(n<7)path(c,'M'+X+' '+(Y-10)+' l15 '+(j?-3.22:3.81),null,amber,2)
   }
   c.restore();grainInk(c,w,h,28000,.45)
 },2);
 A.hong=tile(260,420,(c,w,h)=>{
   box(c,'#663139',125,0,10,362);
   oval(c,130,180,114,118,wash(c,58,302,'#aa1736','#ff592c','#ff7129','#b81935'),0,'#ffb957',8);
   for(let r of [93,69,39])oval(c,130,180,r,115,null,0,'#ffc352',4);
   haze(c,128,180,94,'#fff473',.81,1.26);
   for(let y of [53,291]){box(c,'#69203c',70,y,120,16);box(c,'#f5b14b',70,y+3,120,6)}
   oval(c,130,327,13,13,'#ffd862');
   for(let j=0;j<9;j++)path(c,'M130 334L'+(107+6*j)+' 402',null,j%2?'#ffb635':'#fd492f',5);
 },2);
 A.oar=tile(110,640,(c,w,h)=>{
   path(c,'M49 5H61L66 363Q100 488 100 598Q56 665 10 598Q13 450 44 363Z',wash(c,0,h,'#45213b','#702d29','#bc662f','#613036'),'#e9a054',4);
   path(c,'M51 207L49 607M65 449L76 583',null,'#ffbe68',3)
 });
 seed=old
}
// 风铎以檐角为支点，铎身随风向外摆，铃舌与流苏的摆动略有滞后。
function eaveBell(p,x,y,z,id){
 const t=playhead,phi=3.53*t+id*.38;
 const bend=.235*sin(phi)+.109+.085*sin(time*3),swing=.4*sin(phi-.81)+.21;
 const point=(a,b,h)=>p(x+a*cos(bend)+h*sin(bend),y+b+.058*h*cos(phi),z-h*cos(bend)+a*sin(bend));
 const lathe=(m,h,r,H,R)=>mesh(m,24,1,(u,v)=>{
   const a=u*TAU-PI,d=lerp(r,R,v);return point(d*sin(a),-d*cos(a),lerp(h,H,v))
 });
 for(let [h,r,H,R] of [[-.011,.002,.024,.0019],[.023,.004,.031,.012],[.031,.012,.037,.01],[.038,.009,.041,.02],[.048,.033,.052,.034],[.062,.036,.065,.036],[.089,.042,.092,.043],[.097,.05,.101,.05],[.101,.05,.102,.045]])lathe(A.brass,h,r,H,R);
 for(let [h,r,H,R] of [[.04,.019,.048,.033],[.048,.033,.068,.035],[.066,.035,.089,.041],[.089,.041,.097,.05]])lathe(A.bronze,h,r,H,R);
 lathe(A.lacquer,.102,.045,.098,0);
 function clapper(a,b,h){
  let r=point(0,0,.087);
  return V(r,[a*cos(swing)+sin(swing)*h,b,-cos(swing)*h+a*sin(swing)])
 }
 mesh(A.lacquer,1,1,(u,v)=>clapper((u-.5)*.003,0,.064*v));
 for(let [h,r] of [[.029,.010],[.051,.0065],[.063,.009]])mesh(A.bellBead,1,1,(u,v)=>clapper((u-.5)*r*2,.0,h+(v-.5)*r*2));
 mesh(A.fringe,4,12,(u,v)=>clapper((u-.5)*.034+.014*v*v*sin(phi-2.4*v),.007*v*cos(phi),.069+.066*v))
}
// 石塔基座莲瓣，飘落的花和由触水点向外传播的波。
function firstSpring(p){
 if(playhead>5.5)return;
 const T=playhead,k=s(-.09,1.28,T),a=PI*.4+4*k+.47*T;
 const x=-1.19+.227*k+.046*sin(k*7)+.037*(T-1.28),y=.19-.27*k;
 const radius=.062*(1-s(3.6,5.45,T));
 const dx=(u,v)=>(u-.5)*2*radius*cos(a)-(v-.5)*2*radius*sin(a);
 const dy=(u,v)=>(u-.5)*2*radius*sin(a)+(v-.5)*2*radius*cos(a);
 mesh(A.sakura,9,9,(u,v)=>{
   let q=1.07*(1-k)+.54*sin(10*k)*(1-k);
   return p(x+dx(u,v),y+cos(q)*dy(u,v),.021+.607*(1-k)+sin(q)*dy(u,v)+.33*(dx(u,v)**2+dy(u,v)**2)/.09)
 });
 for(let j=0;j<3;j++){
    let f=cl((T-1.28-j*.14)/1.42),amp=.0065*sin(PI*f);
    if(amp<.0001)continue;
    for(let i=0;i<4;i++)mesh(i%2?A.lemon:A.gold,16,1,(u,v)=>{
      let b=i*PI*.5+u*1.52-j*.34+.19*T,r=.057+.248*(1-(1-f)**2)+amp*sin(PI*u)*v;
      return p(x+r*cos(b),y+r*sin(b),.021)
    })
 }
}
function pawPetals(p){
 const t=playhead;
 for(let i=0;i<6;i++){
   const h=cl((t-21.31-i*.019)/(.78+i*.082));
   let r=(.024+.016*cos(i*4))*(1-s(.74,1,h)),a=6*h+i*3.4;
   let x=.329+.027*i+h*(.262+.036*i),Y=.249-.307*h;
   let z=1.27-.3154*(1-cos((.329+.027*i)*TAU/4.37))+.021+(.107+.051*cos(i*7))*sin(h*PI)-.34*h*h;
   mesh(A.petal,2,2,(u,v)=>p(x+r*((u-.5)*cos(a)-(v-.5)*sin(a)),Y+.013*(v-.5),z+r*((u-.5)*sin(a)+(v-.5)*cos(a))))
 }
}
// 灯笼沿船身轻摆。沿视线前方逐行重绘暖色灯影，让水波截断倒像。
function lanternBoat(p,x,y,rock,f){
   const base=p(x,y,.006)[2],bob=.004*sin(5*time);
   function local(X,Y,Z){
     let b=p(x+X,y+Y,.006+Z+X*rock+bob);
     b[2]=lerp(b[2],base+Z+X*rock+bob,s(.75,.99,f));// 船是有硬度的纸片，不能随书脊折弯。抵消顶点着色器对纸面的抬升。
     function paperBow(X,Z){
       let k=cl(abs(X)/2.98);return (sin(PI*k**.79)*.137-.014*k)*s(-.005,.369,Z)*(1-s(.47,1.14,Z))
     }
     const z0=b[2]+s(.76,.985,f)*(paperBow(x,base)-paperBow(b[0],b[2])+.006);
     b[2]=z0+s(.76,.985,f)*(paperBow(b[0],b[2])-paperBow(b[0],z0));
     return b
   }
   mesh(A.puntFine,32,8,(u,v)=>local((u-.5)*.92,-.064*sin(PI*u),.4*(1-v)));
   for(let i of [-1,1]){
     const a=sin(time*4.6+i)*.22;
     mesh(A.hong,4,6,(u,v)=>local((i<0?-.363:.348)+.081*(u-.5)+v*.125*sin(a),-.042+.007*cos(time*3.4),.28+i*.01-.127*v*cos(a)+.081*(u-.5)*sin(a)))
   }
   mesh(A.oar,2,10,(u,v)=>local(-.224-.26*v+.033*(u-.5)+v*.064*sin(3.2*time),-.087-.14*v,.18-.199*v-.034*(u-.5)+v*.016*cos(3.2*time)));
   for(let j=0;j<33;j++){
     let k=j/33,a=.038*sin(time*4.9-j*1.23)+.019*sin(j*13-time*5);
     for(let l of [-1,0,1]){
       let c=l===0?(j%5===0?A.gold:A.tide):(j%3===0?A.lava:A.gold);
       let X=x+(l===0?-.112:l*.341)+a,Y=y-.093-k*.443;
       let r=(l===0?.238:.085)*(1+.45*sin(time*4+j*3+l))*(1-.65*k);
       mesh(c,4,1,(u,v)=>p(X+r*u,Y-.012*v*sin(PI*u),.022+.003*s(0,.4,k)))
     }
   }
   for(let j=0;j<12;j++){
     let age=(j*.48+time*1.97)%1,r=.005*sin(PI*age);
     let X=x-.455+.062*sin(time*3.2-age*1.55)-.055*age,Y=y-.21+.054*sin(j*31)*age;
     mesh(j%3===0?A.tide:A.lemon,2,1,(u,v)=>p(X+(u-.5)*r,Y+.003*v,.017+.058*(1+sin(23*j)*.36)*sin(PI*age)+v*r))
   }
   for(let n=0;n<6;n++){
     const k=(n+2*time)%6/6,rr=.018+k*.104;
     mesh(A.tide,20,1,(u,v)=>p(x-.447+.055*sin(time*3.2)+rr*cos(u*TAU),y-.206+(.64*rr+.005*v*sin(k*PI))*sin(u*TAU),.022))
   }
}

// 两条折痕分别固定在旧跨页和新跨页上。角度从书页得到，余量给纸梁回落。
// pt 是本次翻动的局部时间，a 是活动纸从右向左扫过的角度。
function foldState(k){
 const a=cl(turn/PI);
 const drive=lerp(pt,6.04+3.04*a,.21*s(5.69,6.3,pt));
 const u=k?(drive-6.51)/2.84:(7.97-drive)/2.36;
 return (lead=0)=>s(.065-1.26*lead,.918-lead,u)
}
function underLeaf(u,v,layer){
 const y=2.028-4.056*v;
 const held=s(5.84,6.91,pt)*(1-s(7.08,8.37,pt));
 const lift=(1-s(8.16,9.28,pt))*(.012+.009*sin(pt*4-2*u+5*v+layer*.8)+.046*held*(.7+.3*sin(5*pt-5*v)))*u**3;
 const rise=s(8.17,9.27,pt);
 const bias=layer===2?(.042+.009*sin(PI*u))*rise:0;
 return [u*(2.917+.0065*layer),y,bookZ-.035+layer*.016+bias+(.022+.004*layer)*sin(u*PI)+lift*(layer+1)/3]
}
// 手风琴折线。每两节相向折回，折起后长度仍留在纸面上，立稳时恢复为直线。
function pleat(z,pitch){
 let h=z%(2*pitch);
 return h<pitch?h:2*pitch-h
}
function paperStage(k,scene,clock){
 const f=clock(),normal=k?PI-turn:-turn;
 function seat(x,y){
   if(k){
     if(x<0)return leaf(-x,y,-.008);
     const page=underLeaf(x/2.93,(2.028-y)/4.056,2);
     page[2]+=.003*s(8.9,9.32,pt);
     return page
   }
   return x<0?leftPaper(-x,y,.005):leaf(x,y,.012)
 }
 // 页缝两侧先各自贴着纸，越接近中缝，纸梁越沿两页的角平分线打开。
 function surface(x,y,h){
   let l=seat(x,y);
   let radius=.024+.33*s(.02,.58,h);
   let mix=s(-radius,radius,x);
   let side=k?1-mix:mix;
   let angle=normal*lerp(side,.50,.53*s(.03,.58,h));
   const e=h+.003;
   return [l[0]+sin(angle)*e,l[1],l[2]+cos(angle)*e]
 }
 function crease(x,y,z,lift,step,sg){
   const rad=(.74+.26*lift)*lift*PI*.5;
   const b=sin(rad),c=cos(rad);
   let Y=y+sg*c*pleat(z,step);
   let d=lerp(.005,1,b)*z;
   return surface(x,Y,d)
 }
 function point(x,y,z){
   if(scene===2&&y>.216&&y<.548&&abs(x)<2.193)
      return crease(x,y,z,clock(-.038),.667,-1);
   if(scene===3&&z>.04&&x<-.3&&y<.89){
      return surface(x,y,z*lerp(.009,1,f))
   }
   return crease(x,y,z,f,.56,-1)
 }
 function card(m,x,y,w,h,sl=0,n=6){
   // 跨页桥、中远景、近景分别采用连续折面、双折面和小翻片。
   let bridge=m===A.bridge;
   let delay=bridge?-.038:m===A.moon?-.022:m===A.bloom?-.045:
     m===A.home?.027+.072*sin(3.71*x):y>1.2?.056+.045*sin(x*3.04+y):-.041+.029*cos(x*3.4);
   let q=clock(delay);
   let count=bridge?2:Math.ceil(h/(scene===3?.79:.95));
   let pitch=h/count;
   let dir=y<-.77&&m!==A.moon?1:-1;
   if(bridge){pitch=.667;dir=-1}
   let seg=max(n,Math.ceil(w*6));if(abs(x)<=w*.5&&seg%2)seg++;
   const p=(u,v)=>{
     const X=x+(u-.5)*w,Y=y+sl*(u-.5)*w;
     return crease(X,Y,h*(1-v),q,pitch,dir)
   };

   for(let j=0;j<count;j++){
     let v0=j/count;
     const tone=1-(1-q)*(.055+.21*((count-j)%2));
     mesh(m,seg,3,(u,v)=>p(u,v0+v/count),tone,[0,v0,1,v0+1/count]);
     if(j>0 && q<.984){
       // 纸折处的细高光依附在同一片材上，保留镂空边沿。
       let dh=.005*(1-q)/h;
       mesh(m,seg,1,(u,v)=>{
         let d=p(u,v0+v*dh);d[1]-=.0012;d[2]+=.001;return d
       },2.41,[0,v0,1,v0+dh])
     }
   }
 }
 // 雷峰塔的五层檐口叠放，逐节拉开，同时由倾斜的纸撑托起塔身。
 const tiers=[0,.454,.838,1.222,1.606,1.99,2.374,2.76];
 const joints=tiers.map((_,i)=>clock(.083-.024*i));
 const zz=[0],yy=[0];
 for(let j=0;j<7;j++){
   const len=tiers[j+1]-tiers[j],q=joints[j],a=(1-q)*PI*.5;
   zz.push(zz[j]+len*(.0045+.9955*cos(a)));
   yy.push(yy[j]+len*sin(a)*(j%2===0?.97:-.97))
 }
 function pillar(x,y,z){
   if(joints[6]>=.999999)return [x,y,bookZ+.086+z];
   const h=cl(Math.floor((z-.454)/.384)+1,0,6);
   const u=(z-tiers[h])/(tiers[h+1]-tiers[h]),up=lerp(zz[h],zz[h+1],u);
   const dy=lerp(yy[h],yy[h+1],u);

   let p=surface(x,y*.87-dy,up);
   let settled=s(.26,.955,joints[0]);
   p[0]=lerp(p[0],x,settled);
   p[1]=lerp(p[1],y-dy,settled);
   p[2]=lerp(p[2],bookZ+.086+up,settled);
   return p
 }
 // 日月同辉的金色球体先以一对压扁的折面贴在左页，再沿纬线撑开。
 function globe(a,b){
   const q=clock(-.055),fold=(1-q*(.65+.35*q))*PI*.5;
   const c=cos(fold),d=sin(fold),r=.702*sin(b);
   const h=.805+.7*cos(b),breadth=.024+.976*c;
   let Y=.18+.703*cos(a)*sin(b)*breadth-d*pleat(h,.803);
   return surface(-1.11+r*sin(a),Y,h*(.005+.995*c))
 }
 point.globe=globe;
 return {point,card,pillar,f}
}

// 分页调度。关键帧依次记录秒数、注视点 xyz、横向取景宽、方位角、俯角、横滚和镜距系数。
// 此处给出贯穿全片的主机位，reframe 负责插入特写和动作跟拍。
const cuts=[
 [0,-1.04,-.16,.93,2.87,-16,18,.011,1.98],
 [1.45,-.41,-.4,1.04,3.63,-8,20,.002,1.93],
 [2.77,-.03,-.12,1.28,5.42,1,29,-.012,1.64],
 [3.47,.14,-.25,1.59,5.33,7,20,-.022,1.58],
 [4.42,.95,-.48,1.86,4.95,14,12,-.037,1.51],
 [5.22,1.52,-.56,1.52,4.65,17,18,-.024,1.45],
 [5.83,.98,-.29,1.26,5.26,1,24,.042,1.41],
 [6.54,.30,-.05,1.27,5.72,-21,23,.044,1.47],
 [7.47,.05,.03,1.18,5.3,-36,13,.012,1.65],
 [8.12,0,.03,1.38,5.01,-31,8,0,1.76],
 [9.25,.0,.04,1.87,4.95,-6,11,-.014,1.77],
 [10.27,-.08,.02,1.79,5.08,14,13,-.017,1.72],
 [10.97,-.12,.0,1.55,5.34,22,18,-.011,1.62],
 [11.54,.02,.0,1.46,5.77,31,34,-.014,1.54],
 [12.48,.07,-.04,1.12,6.59,22,61,.025,1.57],
 [13.36,-.13,-.04,1.24,6.1,4,29,.009,1.84],
 [14.04,-.03,.02,1.25,5.23,-2,11,0,2.08],
 [15.75,-.03,.02,1.25,5.23,-2,11,0,2.08]
];
const waterCamera=[
 [15.75,-.012,-.61,.97,2.93,-10,9,-.012,1.72],
 [16.42,.14,-.68,.89,2.95,-11,11,-.012,1.72],
 [17.14,.39,-.74,.85,2.99,-13,16,-.003,1.62],
 [17.80,.78,-.81,.93,3.66,-16,19,.013,1.58],
 [18.40,.86,-.63,1.17,4.87,-5,25,.035,1.52],
 [19.02,.19,-.22,1.49,5.82,18,28,.022,1.55],
 [19.87,-.12,-.1,1.37,5.83,24,17,-.006,1.7],
 [20.54,-.63,-.18,1.26,4.35,6,10,-.016,1.69],
 [21.34,-.46,-.21,1.48,4.83,-5,11,-.007,1.62],
 [21.91,-.25,.06,2.11,5.47,-1,9,-.002,1.70],
 [22.30,-.17,.44,3.16,5.55,2,4,.008,1.78],
 [22.92,.015,1.10,5.995,4.98,3,-5,.008,1.98],
 [23.54,.012,1.35,6.68,4.43,2,-8,0,2.16],
 [24.55,0,1.36,6.40,4.24,1,-8,0,2.19],
 [25,0,1.36,6.39,4.24,1,-8,0,2.19]
];
// Nonuniform Hermite interpolation with stationary endpoints and no overshoot.
function dolly(list,t){
 let n=0;while(n<list.length-2&&list[n+1][0]<t)n++;
 const b=list[n],c=list[n+1],span=c[0]-b[0],u=cl((t-b[0])/span);
 const speed=(i,j)=>{
   if(i===0||i===list.length-1)return 0;
   const a=list[i-1],b=list[i],c=list[i+1];
   let p=(b[j]-a[j])/(b[0]-a[0]),q=(c[j]-b[j])/(c[0]-b[0]);
   return p*q<=0?0:2*p*q/(p+q)
 };
 return b.map((x,j)=>lerp(x,c[j],u*u*(3-2*u))+u*(1-u)*span*((1-u)*speed(n,j)-u*speed(n+1,j)))
}
let rig;
function look(t){
 let A=dolly(t<15.75?cuts:waterCamera,t);
 const w=crane(t,0),k=.32*s(2.7,3.47,t)*(1-s(4.35,5.12,t));
 A[1]=lerp(A[1],w.xx+.44,k);A[2]=lerp(A[2],w.yy,k);A[3]=lerp(A[3],w.zz,k);
 A[7]+=.012*sin(3*pt)*pull;
 A=reframe(A,playhead,t);rig=A;camera(...A.slice(1))
}
function glow(x,y,r,c,st=1){
 const b=ctx.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,c);b.addColorStop(1,c.slice(0,7)+'00');
 ctx.globalAlpha=cl(st);box(ctx,b,x-r,y-r,2*r,2*r);ctx.globalAlpha=1
}
function rgb(c,d,f=fall){
 let a='#';for(let n=1;n<6;n+=2)a+=Math.round(lerp(parseInt(c.slice(n,n+2),16),parseInt(d.slice(n,n+2),16),f)).toString(16).padStart(2,'0');return a
}
function back(){
 let c=ctx,t=time,k=1;
 const L=(x,y,z)=>rgb(rgb(rgb(y,z,cl(palette)),'#7745a2',cl(palette-1)),x,cl(palette-2));
 const mix=(r,a,b,d)=>rgb(rgb(rgb(r,a,cl(palette)),b,cl(palette-1)),d,cl(palette-2));
 box(c,wash(c,0,4/3,mix('#023744','#6566c7','#4c3288','#071039'),mix('#288862','#ff8558','#ed98c7','#184eab'),mix('#073b4a','#99446c','#754492','#173687'),mix('#031c39','#38204f','#392562','#0d1c4b')),0,0,1,1.34);
 stageLight(c,t,palette+.42*s(9.37,11.92,t)*cl(2-palette));
  c.globalCompositeOperation='screen';glow(.16+.084*cos(.95*t),.186,.58,mix('#dff64d','#ffba52','#ffadca','#418cfa'),.16);
 glow(.92,.41,.6,L('#393779','#008eaf','#f180bc'),.21);
 seed=3534;
 for(let j=0;j<83;j++){
 let a=rnd(-.5,1.5),b=rnd(-.32,1.49),w=rnd(.003,.084),ph=rnd(0,20),u=(.31+.25*sin(j+.73*t));
 let x=a+.08*cam.right[1]+.032*cos(.64*t+ph),y=b+.027*sin(t*.73+ph);
 let col=[L('#8eeaff','#e6fc7a','#ffbf65'),L('#ffa2c2','#6bffc6','#fe82af'),L('#f8c499','#fff897','#fff1a5')][j%3];
 glow(x,y,w,col,u*.3);c.globalAlpha=u*.08;oval(c,x,y,w*.54,w*.54,col);c.globalAlpha=1
 }
 // Reflected strands at sunset, stars drifting over the river.
 seed=4986;for(let j=0;j<138;j++){
    let x=rnd(-.2,1)+.032*sin(t*.74+j),y=rnd(.05,.61)-.061*x+.016*cos(t+j*2);
    if(fall>.003){c.globalAlpha=.38*rnd(.13,1)*fall;let r=rnd(.015,.28);path(c,'M'+x+' '+y+' q'+r*.3+' .005 '+r+' '+(-r*.15),null,j%2?'#ffd795':'#ffcece',rnd(.0005,.0025))}
    if(palette>2.36){let b=s(2.36,2.97,palette);c.globalAlpha=b*(.36+.26*sin(t*3.1+j));oval(c,x,y,rnd(.0006,.0021),rnd(.0009,.0023),j%2?'#fff6ad':'#d1f7ff')}
  }
 c.globalAlpha=1;if(t>20&&t<21.3){let q=s(20.04,21.25,t);let x=.91-q*.73,y=.017+q*.2;let z=c.createLinearGradient(x,y,x+.163,y-.046);z.addColorStop(0,'#fffdd9');z.addColorStop(1,'#fffdd900');c.globalAlpha=sin(PI*q);path(c,'M'+x+' '+y+'l.163 -.046',null,z,.0011);glow(x,y,.011,'#ffdaaa',sin(PI*q))}
 c.globalCompositeOperation='source-over';
 const m=project([0,0,-.02]);
 c.save();c.translate(m[0],m[1]);c.scale(.89,.46);
 glow(0,.05,.91,'#02071c',1);glow(0,.05,.7,'#020717',.83);c.restore()
}
let dust;
function lens(){
 let c=ctx,t=time;
 c.save();c.scale(W,W);if(t<22.7){c.save();c.translate(0,s(21.32,22.7,t)*.6);edgeGarden(c,t);c.restore()}c.globalCompositeOperation='screen';
 haloPass(c,t);
 const dusk=fall;
 if(t<6)for(let j=0;j<3;j++){
   let a=crane(t,j);if(a.u>0&&a.u<1){let [x,y]=project([a.xx,a.yy,a.zz]);glow(x,y,j?.082:.156,'#fffade',.32)}
 }
 const shine=.31*pull;
 const p=project([0,.12,.67]);glow(p[0],p[1],.33,'#fffab9',.34*shine);
 if(fall>.0001){
   let [x,y]=sunsetAt(t);glow(x,y,.176,'#ff8932',.46*s(6.93,7.83,t)*(1-s(9.75,10.99,t)));
   const [X,Y]=project([0,-.18,1.71]);glow(X,Y,.2,'#ff6817',.12*fall)
 }
 if(t<5.7){let [X,Y]=project([-1.48,.41,1.87]);glow(X,Y,.213,'#b3ee3c',.34*(1-s(4.9,5.65,t)))}

 if(t>13.49&&t<18.51){
   let x0=-.22+.25*(time-14),y0=-.425-.33*sin((time-14)*.89);
   let [x,y]=project([x0,y0,.52]),k=s(13.49,14.36,t)*(1-s(17.6,18.51,t));
   glow(x,y,.073,'#ff972d',.37*k);glow(x,y,.026,'#ffb02b',.32*k)
 }
 if(t>14.24&&t<16.92){
   let [x,y]=project(petalPosition(t));
   let amount=s(14.24,14.94,t)*(1-s(16.55,16.92,t));
   glow(x,y,.032,'#ff876b',.44*amount);
   glow(x,y,.011,'#ffdc94',.53*amount)
 }
 if(t>13.55&&t<15.75){
   const [x,y]=project(catTrack(t));glow(x,y,.051,'#fff4c2',.18*s(13.55,14.2,t))
 }
 let v=c.createRadialGradient(.5,.65,.31,.5,.65,.89);v.addColorStop(0,'#06052b00');v.addColorStop(1,'#090b2b7a');c.globalCompositeOperation='source-over';box(c,v,0,0,1,1.34);
 seed=12738;c.globalCompositeOperation='screen';
 for(let j=0;j<100;j++){
   let x=(rnd(0,3)+t*.046+.09*cam.right[1])%1,y=(rnd(1,3)-t*.037)%1.34,rad=rnd(.001,.004)*(j%10===0?10:1);
   let k=(.36+.32*sin(j+t*1.8))*(1-s(21.66,23.06,t));let col=j%3?'#fffece':'#acfdfd';
   glow(x,y,rad*4.1,col,k*.32);c.globalAlpha=k*(j%10===0?.23:1);oval(c,x,y,rad,rad,col);c.globalAlpha=1
 }
 c.restore();c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.185;c.fillStyle=dust;c.fillRect(0,0,W,H);c.restore()
}
// Wall seconds → animation cues. The takeoff and landing are separated by 0.612 s.
const score=[[0,0],[2.25,1.5],[3.75,2.5],[6.125,4.25],[7.875,5.5],[9,6.5],[10.5,7.75],[13.5,9.75],[15.625,11],[17.5,12.5],[19.25,13.75],[20.35,14.41],[20.68,14.68],[21.292,15.24],[21.52,15.39],[22.25,15.75],[24,17],[25.375,18],[26.75,19.25],[28.5,20.5],[30.75,21.75],[33.125,23.25],[35.62,24.78],[36,25]];
function cueTime(t){
 let j=0;while(j+2<score.length&&score[j+1][0]<t)j++;
 let [x,a]=score[j],[X,b]=score[j+1],d=X-x,k=cl((t-x)/d);
 const slope=i=>(score[i+1][1]-score[i][1])/(score[i+1][0]-score[i][0]);
 const vel=i=>i===0?slope(0):i===score.length-1?slope(i-1):2/(1/slope(i-1)+1/slope(i));
 return lerp(a,b,k*k*(3-2*k))+d*k*(1-k)*((1-k)*vel(j)-k*vel(j+1))
}
let playhead=0;
function paint(seconds){
 playhead=cl(seconds,0,36);const t=cueTime(playhead);time=t;phase=cl(Math.floor((time-1.6)/6.4),0,2);pt=time-6.4*phase+1.34;
 palette=phase+s(6.27,8.99,pt);fall=s(.09,.92,palette)*(1-s(1.16,1.9,palette));pull=s(5.71,7.3,pt)*(1-s(7.4,9.14,pt));look(t);
 ctx.save();ctx.scale(W,W);back();evening(ctx,t);nightSky(ctx,t);sparks();ctx.restore();
 board();spread(0);spread(1);birds();flecks();streamers();render();lens();fadeNight(ctx,t);window.filmTime=playhead
}
let rate=48,start=0,act=false,dt=36;
function setup(){
 let off=location.search.includes('frames');W=thumb?540:off?1080:Math.min(810,Math.max(540,Math.round(innerHeight*.25)*3));H=W*4/3;pixelDensity(1);
 let v=createCanvas(W,H);v.parent(document.querySelector('main'));ctx=v.elt.getContext('2d');if(initGL()===false)return;textures();paperProps();makeFolds();detailTiles();plant();detailPrints();
 let n=document.createElement('canvas');n.width=n.height=256;let g=n.getContext('2d'),d=g.createImageData(256,256);for(let j=0;j<d.data.length;j+=4){let r=rnd(0,255);d.data.set([r,r,r,255],j)}g.putImageData(d,0,0);dust=ctx.createPattern(n,'repeat');
 frameRate(rate);noLoop();paint(thumb?10.28:0);
 window.shot=paint;window.filmReady=1;
 if(thumb||off)return;
 v.elt.onclick=toggle;
 document.addEventListener('keydown',e=>{
   if(e.target.matches('button,input') || e.ctrlKey || e.metaKey || e.altKey)return;
   if(e.key===' '){e.preventDefault();toggle()}
   if(e.key==='r'||e.key==='R'){seek(0);toggle()}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(playhead+(e.key==='ArrowLeft'?-1:1)/rate)}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&act)toggle()});
}
let reviewEnd=0;
function pause(){act=false;noLoop();BookSounds.stop()}
function play(){
 const pace=reviewEnd ? .5 : 1;
 BookSounds.play(playhead,pace);
 start=performance.now()-playhead*1000/pace;
 act=true;loop()
}
function toggle(){
 if(act){pause();return}
 if(playhead>=dt)seek(0);
 play()
}
function draw(){
 if(!act)return;
 let t=(performance.now()-start)/(reviewEnd?2000:1000),stop=reviewEnd||dt;
 paint(min(stop,t));
 if(t>=stop){reviewEnd=0;pause()}
}
function seek(t){reviewEnd=0;pause();paint(cl(t,0,dt))}
function review(t,b){seek(t);reviewEnd=b;play()}
return {setup,draw,seek,toggle,review,reviewing:()=>reviewEnd>0,active:()=>act}
})();window.setup=Film.setup;window.draw=Film.draw;
