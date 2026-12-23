import numpy as np, json, wave, os
from pathlib import Path
D=Path(__file__).absolute().parent
events=json.loads((D/'cues.json').read_text())
rng=np.random.default_rng(638927)
unif=rng.uniform
sr=48000
count=sr*20
pi=np.pi
tau=pi*2
sin=np.sin
exp=np.exp
s=np.zeros((count,2)); send=s.copy()
t=np.arange(count)/sr
def secs(d):
    return np.arange(max(1,int(d*sr)))/sr
def step(t,a,b):
    u=np.clip((t-a)/(b-a),0,1)
    return u*u*(3-2*u)
def envelope(t,attack,release):
    return (1-exp(-t/attack))*exp(-t/release)
def place(start,mono,pan=0,room=.24):
    start=max(0,round(start*sr))
    stop=min(count,start+len(mono))
    if stop<=start:return
    pose=(np.clip(pan,-1,1)+1)*pi/4
    stereo=mono[:stop-start,None]*np.array([np.cos(pose),np.sin(pose)])[None,:]
    s[start:stop]+=stereo
    send[start:stop]+=room*stereo
def fuzz(length,bot=15,top=16000,exponent=4):
    f=np.fft.rfftfreq(length,1/sr)
    amp=1/np.sqrt((1+(bot/np.maximum(f,.1))**exponent)*(1+(f/top)**exponent))
    v=np.fft.irfft(np.fft.rfft(rng.normal(size=length))*amp,n=length)
    return v/(1e-7+np.std(v))
def tonehit(start,freq,strength,decay,pan=0,room=.22,at=.00073,detune=0):
    a=secs(min(5*decay,20-start))
    x=sin(tau*freq*(a+detune*(1-exp(-a*63))/63))
    place(start,x*strength*envelope(a,at,decay),pan,room)
def broad(start,length,strength,l,h,pan=0,decay=.04,attack=.00035,room=.21):
    a=secs(length)
    place(start,strength*fuzz(len(a),l,h)*envelope(a,attack,decay)*step(a,length,length*.8),pan,room)
def low(start,gain,end=48,drop=124,decay=.19):
    a=secs(decay*6.3)
    x=sin(tau*(end*a+drop*(1-exp(-a*47))/47))*.74+sin(tau*(end*1.95*a+drop*.04*(1-exp(-a*27))))*.24
    place(start,x*gain*envelope(a,.002,decay),0,.13)
def whoosh(center,length,amp,pan=0,high=1800):
    a=secs(length)
    v=(a/length-.5)
    air=np.exp(-v*v*30)
    body=air*(fuzz(len(a),52,417)*.72+.29*fuzz(len(a),420,high))
    top=air**2*fuzz(len(a),1300,high*2.42)*.16
    place(center-length*.5,(body+top)*amp,pan,.34)
def edge(t0,base,amp,pan,decay):
    # Inharmonic glass modes. Frequencies and decay vary with fragment size.
    for ratio,amount,d in [(1,.8,1),(1.513,.44,.77),(2.665,.28,.44),(3.892,.14,.31),(5.81,.13,.25)]:
        if base*ratio>14800:continue
        tonehit(t0,base*ratio*unif(.996,1.004),amp*amount,decay*d,pan,.44,.00026,.0016)
    broad(t0,.025,amp*.56,2200,12300,pan,.002,.00011,.32)
def plate(t0,base,amp,pan,decay):
    for ratio,weight,d in [(1,1,.9),(1.18,.38,.86),(2.34,.42,1.1),(3.97,.52,.68),(5.43,.38,.48),(7.21,.19,.3),(8.6,.23,.19),(11.4,.09,.23)]:
        tonehit(t0,base*ratio*unif(.991,1.009),amp*weight,decay*d,pan,.51,.00091,.019)
    broad(t0,.14,amp*.75,180,3500,pan,.019,.00034,.29)

# Diffuse low air and slow beating partials behind the mirror array.
env=step(t,0,.33)*(1-step(t,3.42,3.52))
rise=step(t,4.1,5.95)*(1-step(t,6.06,6.177))
tail=step(t,6.2,6.48)*(1-step(t,14.62,15.57))
shimmer=step(t,16.16,17)*(1-step(t,18.52,19.47))
bed=env+.88*rise+.48*tail+.28*shimmer
for side in [-1,1]:
    pan=side*.64
    slow=sin(t*3.14+side*.49)
    phase=tau*(54.9+.013*side)*t+.08*slow
    x=.051*sin(phase)+.036*sin(phase*1.501+.2)+.019*sin(phase*2.002)+.008*sin(phase*3.004+.28*slow)
    x+=.011*fuzz(count,44,189)+.0018*fuzz(count,600,5300)
    place(0,x*bed*(.91+.09*slow),pan,.29)
    y=np.zeros(count)
    for f,amp in [(219.8,.013),(329.61,.0085),(523.25,.0054),(659.25,.0044),(987.76,.0031)]:
        y+=amp*sin(tau*(f+side*unif(.12,.35))*t+.37*slow+unif(0,pi))
    place(0,y*(env*.75+rise+tail*.28),side*.76,.65)
for i,tm in enumerate([.49,1.44,2.40,3.35]):
    whoosh(tm,.86,.041,(-1)**i*.44,1150)
    edge(tm+.037,[877,1315,1174,986][i],.025 if i!=3 else .014,(-1)**i*.67,.23 if i!=3 else .05)
low(3.473,.188,47,96,.082)
broad(3.492,.058,.082,255,1570,0,.011,.00014)
tonehit(3.772,1319,.017,.33,0,.68,.032)
# Elastic rise into the pupil, then a breath before the first impact.
a=secs(1.97);u=a/1.97;attack=step(u,0,.88)*step(u,.99,.91)
x=.029*sin(tau*(158*a+102*a*u*u))+.009*sin(tau*(531*a+188*a*u*u))+.019*fuzz(len(a),220,1310)
place(4.188,x*attack,0,.37)
whoosh(5.69,1.1,.050,.04,1280)
for tm,pan in [(7.228,-.63),(7.611,.69),(8.043,-.7),(8.433,.3),(8.94,-.04)]:
    whoosh(tm,.47 if tm<8.9 else .77,.090 if tm<8.9 else .072,pan,2140)
for e in sorted(events,key=lambda v:v["t"]):
    t0=e['t'];hero=e['id']==5
    pos=(e['x']/543-1)*.77
    if hero:pos=0
    vol=(1 if hero else (.66 if t0<8.88 else .47 if t0<10.7 else .423))*unif(.94,1.12)
    base=unif(720,1390)
    if hero:base=614
    # The attack combines a short pressure pulse, a sharp break and branching microcracks.
    low(t0,(.43 if hero else .29)*vol,49 if hero else unif(61,104),151,.21 if hero else .082)
    broad(t0,.13,.225*vol,125,1840,pos,.018,.00018,.24)
    broad(t0+.0005,.22,.15*vol,890,9900,pos,.009,.00015,.43)
    broad(t0+.002,.36,.065*vol,2100,10700,pos,.039,.00044,.38)
    for j in range(24 if hero else 12):
        dt=.003+unif(0,1)**1.58*(.195 if hero else .116)
        g=vol*unif(.076,.201)*exp(-dt*3.81)
        broad(t0+dt,.039,g,unif(400,1750),unif(3760,12100),pos+unif(-.32,.32),unif(.001,.008),.00013,.33)
    edge(t0+.002,base,.047*vol,pos,.081 if hero else .053)
    for j in range(13 if hero else 6):
        dt=.011+unif(0,1)**1.4*.255
        edge(t0+dt,unif(1210,4600),vol*unif(.026,.061),pos+unif(-.44,.44),unif(.016,.127))
    if hero:
        tonehit(t0,878,.014,.223,0,.55,.003)
        tonehit(t0+.0008,220.7,.034,.176,-.16,.44,.002)
        tonehit(t0+.002,113,.076,.24,.15,.28,.004)
low(11.33,.195,46,93,.14)
# The glass loosens in groups. Impacts spread across the stereo field.
for e in events:
    x=e['x']/543-1
    pos=.77*x
    start=e['first'];end=e['last']
    edge(start,unif(988,2317),.057 if e['id']==5 else .03,pos,.146)
    for i in range(24):
        f=unif(0,1)
        tm=start+f*(end-start)
        fall=.08+np.sqrt(max(0,(1450-e['y'])/920))*unif(.4,1)
        ht=unif(1230,5900)*(1.3-.5*f)
        mag=unif(.009,.038)
        edge(tm,ht,mag,pos+unif(-.14,.14),unif(.023,.122))
        tm=min(15.43,tm+fall)
        edge(tm,ht*unif(.7,1.1),mag*unif(.44,.96),pos+unif(-.23,.23),unif(.017,.091))
        if i%4==0:broad(tm,.128,.027,1460,9700,pos,.022,.00036,.29)
    whoosh(start+.65,1.16,.009,pos,3655)
for side in [-1,1]:
    a=secs(3.92);er=step(a,0,1.27)*step(a,3.77,2.1)
    place(11.77,er*(.009*fuzz(len(a),2100,8900)+.02*fuzz(len(a),122,374)),.7*side,.29)
# The heavier frames and the last solitary chime.
for e in events:
    if e['id']==5:continue
    t0=e['drop'];pan=(e['x']/543-1)*.83
    g=unif(.032,.064)
    plate(t0-.062,unif(247,635),g*.61,pan,.099)
    whoosh((t0+e['exit'])/2+.035,.552,.046,pan,1097)
    plate(e['exit'],unif(120,323),g,pan,unif(.144,.275))
    broad(e['exit'],.175,g*1.34,62,590,pan,.047,.0006,.31)
    low(e['exit'],g*1.08,unif(54,104),152,.106)
edge(18.712,1320,.049,0,.218)
tonehit(18.716,660,.023,.221,0,.33,.005)
whoosh(19.176,.616,.101,0,1720)
plate(19.395,176,.109,0,.148)
low(19.39,.409,50,123,.151)
# Short cascading splits radiating from the impact point.
for e in events:
    st=e['t']
    pan=(e['x']/543-1)*.68
    main=e['id']==5
    amp=1 if main else .54 if st<8.8 else .36
    if main:
        broad(st+.015,.33,.073,363,3613,0,.081,.005,.33)
        broad(st+.042,.59,.039,1730,8850,0,.131,.017,.35)
    times=[.0,.011,.034,.089,.104,.147,.201,.307,.354,.42,.498,.69] if main else [0,.017,.052,.09,.143,.203,.24,.304]
    for j,dt in enumerate(times):
        size=amp*exp(-4*dt)*unif(.63,1.12)
        p=pan+unif(-.32,.32)
        start=st+dt*unif(.81,1.14)
        burst=unif(500,1660)
        broad(start,.041,size*.21,burst,unif(3400,10100),p,.0036,.00009,.29)
        broad(start+.003,.053,size*.118,burst*.59,7410,p,.0091,.00025,.32)
        for v in range(9 if main else 5):
            tm=start+.041*unif(0,1)**2
            f=unif(990,5000)
            tonehit(tm,f,size*unif(.027,.083),unif(.004,.022),p,.37,.00008,unif(-.044,.032))
            tonehit(tm+.00034,f*unif(1.27,2.09),size*unif(.017,.041),unif(.007,.032),p,.34,.00021)
            broad(tm,.024,size*.12,unif(1300,3600),9700,p,.00185,.00007,.17)
# Early reflections and independent, damped stereo reverb tails.
left=send[:,0];right=send[:,1]
for dt,g in [(.017,.23),(.038,.175),(.059,.12),(.081,.092),(.12,.07),(.153,.057)]:
    lag=round(sr*dt)
    s[lag:]+=send[:-lag,::-1]*g
for i in range(2):
    a=secs(1.66)
    ir=(fuzz(len(a),63,8790)*exp(-a*6.25)+fuzz(len(a),61,1620)*exp(-a*4.38)) * step(a,.009,.043)
    ir=ir/np.sqrt(np.sum(ir**2))
    m=2**21
    s[:,i]+=.61*np.fft.irfft(np.fft.rfft(.87*send[:,i]+.23*send[:,1-i],m)*np.fft.rfft(ir,m),m)[:count]
s*=step(t,19.985,19.66)[:,None]
s=np.tanh(s*2.09)*.926
with wave.open(str(D/'prism.wav'),'wb') as au:
    au.setnchannels(2);au.setsampwidth(2);au.setframerate(sr)
    au.writeframes(np.round(s*32767).astype('<i2').tobytes())
print('RMS',20*np.log10(np.sqrt(np.mean(s*s))),'max',np.max(np.abs(s)))
print('1s RMS',np.round(20*np.log10(np.sqrt(np.mean(s.reshape(20,sr,2)**2,axis=(1,2)))),1))
