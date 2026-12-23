/* 《悬浮》原声。无采样文件，播放器和导出共用确定性的双声道合成器。 */
const CobaltSound=(()=>{
  const rate=48000,duration=20,N=rate*duration,pi=Math.PI,tau=pi*2;
  function pcm(){
    const l=new Float32Array(N),r=new Float32Array(N);
    let seed=985391;
    const noise=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1};
    function event(at,dur,left,right,voice){
      const first=Math.round(at*rate),count=Math.min(N-first,Math.round(dur*rate));
      for(let j=0;j<count;j++){
        const u=j/(dur*rate),i=j+first,a=(1+left+(right-left)*u)*pi/4;
        const v=voice(j/rate,u);
        l[i]+=Math.cos(a)*v;r[i]+=Math.sin(a)*v;
      }
    }
    // 多层滤波气流。低通差分去掉直流，令移动的声像有远近变化。
    function wind(at,dur,vol,start,end,low,high,shape=1.7,reverse=false){
      let a=0,b=0,c=0,d=0;
      event(at,dur,start,end,(t,u)=>{
        const w=Math.sin(pi*u),hz=low+(high-low)*w*(reverse?.64+.58*u:1.21-.67*u);
        const k=1-Math.exp(-tau*hz/rate);
        a+=k*(noise()-a);b+=k*(a-b);c+=k*.177*(b-c);d+=.005*(c-d);
        return vol*(b-c+.28*(c-d))*Math.pow(w,shape)*Math.sqrt(6.1/k);
      });
    }
    function motor(at,dur,hz,delta,v,pan){
      let p=0,hiss=0;
      event(at,dur,pan-.11,pan+.13,(t,u)=>{
        const w=Math.sin(pi*u),freq=hz+delta*(.5-.5*Math.cos(pi*u))+w*13;
        p+=tau*freq/rate*(1+.008*Math.sin(39*t)+.002*noise());
        hiss+=.137*(noise()-hiss);
        return v*w*w*((.58*Math.sin(p)+.24*Math.sin(2*p+.22*Math.sin(9*p))+.12*Math.sin(4.02*p)+.083*Math.sin(6*p+.61*Math.sin(2*p)))*(1+.096*Math.cos(p*.254))+.38*hiss);
      });
    }
    function click(at,f,v,pan){
      let a=0;
      event(at,.66,pan,pan,(t,u)=>{
        a+=.52*(noise()-a);
        const s=t*tau*f;
        return v*(1-Math.exp(-t*1700))*(Math.exp(-t*16)*Math.sin(s+1.3*(1-Math.exp(-t*98)))+
          .33*Math.exp(-t*23)*Math.sin(s*2.62)+.21*Math.exp(-t*17)*Math.sin(s*6.34)+
          .14*Math.exp(-t*27)*Math.sin(s*8.15)+a*1.23*Math.exp(-t*83));
      });
    }
    function glass(at,f,dur,vol,pan,atk=.075){
      event(at,dur,pan,pan*.42,(t,u)=>{
        const w=t*tau*f,z=.55*Math.sin(w)+.26*Math.sin(w*1.003+.4)+.12*Math.sin(2.005*w)+.044*Math.sin(3.011*w)*Math.exp(-3*t);
        return vol*z*(1-Math.exp(-t/atk))*Math.exp(-u*3.8)*(1-u*u);
      });
    }
    // 纸面底噪和很远的低频共鸣。
    wind(0,13,.017,-.73,.44,230,415,.5);
    wind(0,20,.015,.8,-.59,155,283,.56,true);
    wind(9,11,.014,-.65,.05,270,638,.62);
    glass(.04,146.83,6.5,.052,-.35,.76);
    glass(.12,220,6,.033,.43,1.3);
    motor(1.7,2.97,67,56,.079,-.15);
    wind(1.92,2.73,.039,-.52,.36,226,786);
    click(2.031,210,.063,-.38);click(2.093,319,.03,-.31);
    // 屈指、卡榫归位，以及掌面向上加速的一瞬。
    motor(4.36,.99,131,-73,.079,.18);
    wind(4.36,1.05,.034,.48,-.24,204,541);
    click(5.199,162,.128,.15);click(5.275,308,.058,.45);
    motor(5.39,.94,67,139,.102,-.18);
    wind(5.3,1.32,.087,-.31,.46,254,1880,2.8,true);
    wind(5.47,1.76,.071,.58,-.57,73,343,2.5);
    click(5.812,127,.23,-.35);click(5.864,294,.084,.13);click(5.945,384,.054,.51);
    glass(5.83,73.416,2.83,.192,-.04,.021);
    // 失重后留下逐渐散开的泛音，每一位乘客对应不同声像。
    glass(5.98,440,4.9,.07,-.53,.18);glass(6.14,293.66,5.9,.099,.46,.22);
    glass(6.52,659.25,4.27,.042,.17,.25);glass(7.05,880,3.74,.023,-.68,.3);
    glass(7.44,220,5.37,.062,-.05,.55);
    wind(7.7,3.81,.031,-.81,.81,285,940,2.3,true);
    wind(9.01,3.5,.056,.95,-.87,115,683,2.8);
    wind(10.47,2.96,.029,.98,-.74,190,1410,3.1);
    motor(11.86,1.93,109,-50,.061,.04);
    wind(11.91,2.23,.05,.32,-.28,103,462);
    glass(12.26,110,3.5,.081,-.53,.35);
    click(13.58,184,.053,.37);
    motor(14.24,1.95,58,75,.067,-.11);
    wind(14.19,1.83,.049,-.82,.79,145,1348,2.23,true);
    wind(14.69,2.61,.055,.87,-.85,119,658,2.38);
    click(15.64,212,.064,.38);
    glass(15.39,146.83,4.61,.123,.12,.21);
    glass(15.66,329.63,4.2,.053,-.58,.34);glass(15.99,493.883,3.98,.04,.67,.38);
    wind(16.65,3.29,.038,.93,-.78,125,960,2.65);
    glass(17.21,220,2.78,.047,-.16,.28);
    glass(17.67,73.416,2.33,.11,.24,.29);
    // 极轻的交叉反射声，末端平滑收声。
    const dl=Math.floor(rate*.181),dr=Math.floor(rate*.251);
    let e1=0,e2=0,peak=0;
    for(let i=0;i<N;i++){
      e1+=.148*((i>=dl?r[i-dl]:0)-e1);e2+=.139*((i>=dr?l[i-dr]:0)-e2);
      const fade=Math.min(1,i/(rate*.16),(N-1-i)/(rate*.46));
      l[i]=(l[i]+e1*.213)*fade;r[i]=(r[i]+e2*.192)*fade;
      peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
    }
    const gain=1.59/peak;
    for(let i=0;i<N;i++){l[i]=.86*Math.tanh(gain*l[i]);r[i]=.86*Math.tanh(gain*r[i])}
    return [l,r];
  }
  return {rate,duration,pcm};
})();
if(typeof module!=='undefined')module.exports=CobaltSound;
