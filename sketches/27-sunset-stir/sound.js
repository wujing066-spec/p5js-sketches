/* 一勺晚霞 · 立体声拟音。气泡、瓷器共振、风声和绕杯流动的水声。 */
const CupSounds=(()=>{
  const rate=48000,duration=18;
  function render(){
    const len=duration*rate,L=new Float32Array(len),R=new Float32Array(len);
    const {cos,sin,PI,min,max,exp,sqrt}=Math,TAU=PI*2;
    let state=8493;
    function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
    const rand=(a,b)=>a+(b-a)*random();
    function add(at,span,pan,fn){
      const start=Math.round(at*rate),end=min(len,start+Math.floor(span*rate));
      const a=sqrt(1-pan),b=sqrt(1+pan);
      for(let i=start;i<end;i++){
        const t=(i-start)/rate,v=fn(t,i-start);
        L[i]+=v*a;R[i]+=v*b
      }
    }
    function mode(at,f,amp,tau,pan,attack=.002,sweep=0){
      add(at,min(6.3*tau,duration-at),pan,t=>{
        const p=f*(t+sweep*.028*(1-exp(-t/.028)));
        return amp*(1-exp(-t/attack))*exp(-t/tau)*sin(TAU*p)
      })
    }
    function band(f,q){
      const a=f*TAU/rate,c=sin(a)/(2*q),d=2*cos(a)/(1+c),e=(c-1)/(1+c),b=c/(1+c);
      let x=0,x2=0,y=0,z=0;
      return v=>{let u=b*(v-x2)+d*y+e*z;x2=x;x=v;z=y;y=u;return u}
    }
    function wash(at,span,f,q,amp,pan,power=1){
      const b=band(f,q);
      add(at,span,pan,t=>amp*(f>1800?.48:.68)*Math.pow(sin(t*PI/span),power)*b(rand(-1,1)))
    }
    function ping(at,f,gain,pan,tail){
      mode(at,f,gain,tail,pan,.004);mode(at,f*1.0051,.34*gain,tail*.92,pan,.009);
      mode(at,f*2.69,.14*gain,tail*.38,pan,.002);
    }
    function china(at,gain,pan,pitch){
      gain*=.68;
      wash(at,.023,4704,.59,gain*.84,pan,.63);
      for(const [f,a,d] of [[681,.42,.072],[1358,1,.268],[2163,.68,.19],[3237,.32,.135],[4261,.21,.083],[7341,.12,.05]]){
        mode(at,pitch*f,a*gain,d*.86,pan,.00065,.0016)
      }
      mode(at+.002,158,gain*.63,.034,pan,.001,.19);
    }
    function drop(at,f,v,pan,tail=1){
      const q=rand(.15,.51),s=.024*tail;
      add(at,.33*tail,pan,t=>{
        const a=t/s,w=f*((1+q)*t-q*s*(1-exp(-a)));
        return v*(1-exp(-t/.0015))*exp(-a*.87)*(sin(TAU*w)+.12*sin(TAU*2*w))
      })
    }
    function froth(at,span,count,f,gain,pan){
      for(let j=0;j<count;j++){
        const d=random(),q=sin(d*PI)**1.3;
        drop(at+span*d,f*rand(.59,3.6),q*gain*rand(.11,1),pan+rand(-.23,.23),rand(.3,1.1))
      }
    }
    // 杯上方的空气与微光。
    wash(.012,4.52,539,.78,.112,-.26);wash(.24,4.49,1226,1.13,.056,.27);
    ping(.26,1046.5,.035,.11,.79);ping(.52,1568,.023,.32,.65);ping(.811,2093,.018,.25,.53);
    // 飞机触水，细糖粒在液面下散开，最后几颗气泡依次破裂。
    drop(1.382,397,.141,.04,1.56);drop(1.49,858,.049,.08,.83);
    wash(1.27,.39,461,.83,.37,.05,.68);wash(1.33,.64,2015,.89,.152,.04);
    drop(1.95,272,.123,-.04,2.12);drop(2.032,610,.079,-.15,1.28);
    froth(1.46,2.39,148,641,.034,.05);
    wash(1.44,2.67,3587,.66,.088,-.15);wash(1.58,2.17,556,.84,.134,.14);
    drop(2.63,203,.159,.07,2.38);drop(2.714,425,.086,.09,1.16);
    drop(3.14,448,.098,-.11,1.4);drop(3.41,749,.067,.05,.84);
    drop(3.89,552,.077,-.04,1.25);drop(4.05,1271,.023,.12,.74);
    // 银勺离盘，反光沿柄滑过。
    wash(4.39,.296,1921,.51,.111,-.52);
    china(4.545,.101,-.56,1.151);china(4.634,.043,-.41,1.23);
    wash(4.43,2.21,427,.87,.177,-.57);wash(4.99,1.81,817,.83,.138,.36);
    ping(4.93,1318.51,.034,-.25,.61);ping(5.54,1568,.042,.21,.62);ping(6.18,2093,.03,.33,.51);
    wash(6.17,1.04,1129,.92,.105,.17);
    // 勺尖入水时的低音与散开的细小水滴。
    drop(7.062,275,.21,.11,1.73);drop(7.122,629,.091,.18,.96);
    wash(7.03,.61,623,.58,.42,.08,.95);wash(7.033,.49,2563,.75,.155,.03,.63);
    mode(7.081,118,.092,.17,.06,.006,.36);
    froth(7.07,.85,56,513,.059,.1);drop(7.43,358,.112,.08,1.75);
    // 勺子转动时，声源在左右声道间移动。
    const bass=band(241,1.76),splash=band(973,2.61),silt=band(2003,1.66),foam=band(491,4.7),depth=band(159,2.27);
    let amp=.7,amp2=.62;
    const timeAngle=t=>{
      const h=1.52,f=1.9,tar=8.97,x=max(0,min(tar,t-7.7)),y=tar-x;
      const a=tar-.5*(h+f);
      let k=x<h?h*(x/h)**3*(1-.5*x/h):x-.5*h;
      if(y<f)k=a-f*(y/f)**3*(1-.5*y/f);
      return PI-.026+TAU*2.52*k/a
    };
    for(let i=Math.round(7.4*rate);i<len;i++){
      const t=i/rate,a=timeAngle(t),pan=.53*cos(a),level=min(1,(t-7.4)/1.55,max(0,(17.8-t)/2.09));
      const v=rand(-1,1);
      amp+=.0017*(v-amp);amp2+=.00028*(v-amp2);
      const chord=.8+.19*cos(a*2+.7)+.133*sin(a*3)-.17*sin(a);
      const low=bass(v)*.142+foam(v)*.168+depth(v)*.165;
      const high=splash(v)*.038+silt(v)*.018;
      const vol=level*chord*min(2,max(.24,1+amp*3.7+amp2*13));
      const val=(low+high*(.88+sin(7.6*a)*.17))*vol;
      L[i]+=val*sqrt(1-pan);R[i]+=val*sqrt(1+pan);
    }
    for(let j=0;j<404;j++){
      const t=rand(7.47,17.41),a=timeAngle(t),vol=min(1,(17.41-t)/1.75)*(.45+.55*cos(a+.14)**2);
      drop(t,rand(244,1927),vol*rand(.004,.022),.46*cos(a)+rand(-.2,.2),rand(.38,1.32))
    }
    for(let [t,v,p] of [[8.53,.048,.86],[10.01,.06,.846],[11.58,.053,.871],[12.97,.073,.837],[14.37,.045,.83],[16.48,.078,.899]]){
      const pan=.49*cos(timeAngle(t));china(t,v,pan,p);wash(t-.17,.4,628,.68,.125,pan)
    }
    // 连续的小涡声由短促的低频气泡叠加。
    for(let j=0;j<800;j++){
      const t=rand(7.16,17.28),a=timeAngle(t);
      const w=Math.min(1,(17.28-t)/1.83)*(.41+.59*sin(1.32*a)**2);
      drop(t,rand(173,551),w*rand(.002,.027),.34*cos(a)+rand(-.21,.21),rand(.4,1.58))
    }
    ping(16.49,1046.5,.041,.28,.68);ping(16.81,1568,.027,.13,.52);
    drop(17.29,649,.055,.21,1.46);
    // 杯腔延续的低音。
    for(const [start,f,pan] of [[.07,261.63,-.25],[.26,392,.4],[3.93,329.63,-.25],[5.21,523.25,.31],[8.4,329.63,.32],[11.24,392,-.25],[14.91,261.63,.15]]){
      add(start,3.9,pan,t=>.014*sin(PI*t/3.9)**2*(sin(TAU*f*t)+.62*sin(TAU*(f+.69)*t)))
    }
    // 近距离早期反射与淡出。
    for(const a of [L,R]){
      for(const [lag,k] of [[.0237,.094],[.0481,.082],[.0719,.048],[.101,.037],[.17,.025],[.261,.018]]){
        const dt=Math.floor(rate*lag*(a===R?.954:1.01));
        for(let i=len-1;i>=dt;i--)a[i]+=k*a[i-dt]
      }
      for(let i=0;i<len;i++)a[i]=.855*Math.tanh(2.67*a[i])*min(1,i/(.21*rate),(len-1-i)/(.53*rate))
    }
    return [L,R]
  }
  return {rate,duration,render}
})();
if(typeof module!=='undefined')module.exports=CupSounds;
