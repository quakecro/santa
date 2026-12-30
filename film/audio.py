"""Original little tune plus sound effects for one chapter. usage: audio.py out.wav seconds cues.json seed [finale]"""
import sys,json,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,lfilter
out,dur,cues,seed=sys.argv[1],float(sys.argv[2]),json.loads(sys.argv[3]),int(sys.argv[4]);fin=len(sys.argv)>5
S=44100;N=int(dur*S);R=np.zeros(N+S*3);L=np.zeros(N+S*3);rg=np.random.default_rng(seed)
def put(x,at,v=1,pan=0):
    i=int(at*S)
    if i<0 or i>=N:return
    x=x[:len(L)-i];L[i:i+len(x)]+=x*v*(1-pan*.5);R[i:i+len(x)]+=x*v*(1+pan*.5)
hz=lambda m:440*2**((m-69)/12);T=lambda d:np.arange(int(d*S))/S
def pluck(m,d=.5):  # marimba
    t=T(d);f=hz(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*22))*np.minimum(1,t/.003)
def bell(m,d=1.2):
    t=T(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q)for k,a,q in((1,1,4),(2.76,.4,7),(5.4,.18,12)))*np.minimum(1,t/.002)
def bass(m,d=.4):
    t=T(d);f=hz(m);return(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t))*np.exp(-t*6)*np.minimum(1,t/.005)
def noise(d,lo,hi):
    b,a=butter(2,[lo/(S/2),hi/(S/2)],'band');return lfilter(b,a,rg.standard_normal(int(d*S)))
beat=60/126;bars=int(np.ceil(dur/beat/4));prog=[[55,59,62],[52,55,59],[48,52,55],[50,54,57]];sc=[67,69,71,74,76,79,81]
motifs=[[int(k)for k in rg.integers(0,5,8)]for _ in range(3)];quiet=[(a,a+float(k[5:]))for a,k in cues if k.startswith('hush:')]  # hush:seconds = bass only
for b in range(bars):
    c=prog[b%4] if b<bars-1 else prog[0];t0=b*4*beat;motif=motifs[(0,0,1,0,2,1)[b//4%6]];sh=any(x-.6<=t0<y-.8 for x,y in quiet)
    for q in range(4):
        put(bass(c[0]-12 if q%2==0 else c[2]-12),t0+q*beat,.34)
        if sh:continue
        if q%2:[put(pluck(n+12,.25),t0+q*beat,.13,.4)for n in c]
        for h in(0,.5):put(noise(.05,6000,12000)*np.exp(-T(.05)*70),t0+(q+h)*beat,.16 if h else .26,-.4)
    for k in range(0 if sh else 8):
        if rg.random()<(.85 if k%2==0 else .5):
            n=sc[(motif[k]+(b%4)%3)%7]
            tones=[x+12 for x in c]
            if k%4==0:n=min((x+o for x in tones for o in(0,12)),key=lambda v:abs(v-n))
            put(pluck(n),t0+k*beat/2,.36,-.15);
            if k%4==0:put(bell(n+12),t0+k*beat/2,.09,.3)
def fx(kind,at):
    if kind=='whoosh':
        x=noise(1.1,500,3500);t=T(1.1)[:len(x)];put(x*np.sin(np.pi*t/1.1)**2,at,.55);[put(bell(84+i*3,.6),at+.25+i*.07,.07,.3)for i in range(5)]
    elif kind=='pop':t=T(.09);put(np.sin(2*np.pi*(380+5200*t)*t)*np.exp(-t*30),at,.4)
    elif kind=='hit':t=T(.5);put(np.sin(2*np.pi*(150*np.exp(-t*9)+45)*t)*np.exp(-t*7),at,.75);put(noise(.12,1500,7000)*np.exp(-T(.12)*30),at,.4)
    elif kind=='boing':t=T(.6);put(np.sin(2*np.pi*(190*t+22*np.sin(2*np.pi*9*t)/9+130*t*t))*np.exp(-t*5),at,.4)
    elif kind=='snore':
        for j in(0,1.5):t=T(.9);put(np.sign(np.sin(2*np.pi*62*t))*np.sin(np.pi*t/.9)**2*(.5+.5*np.sin(2*np.pi*24*t)),at+j,.13)
    elif kind=='chew':[put(noise(.07,900,4500)*np.exp(-T(.07)*35),at+j*.26,.45)for j in range(6)]
    elif kind=='honk':t=T(.55);f=np.array([233,294]);put(sum(np.tanh(3*np.sin(2*np.pi*q*t))for q in f)*np.minimum(1,t/.02)*np.minimum(1,(.55-t)/.06),at,.22)
    elif kind=='beep':t=T(.28);put(np.sign(np.sin(2*np.pi*1320*t))*np.minimum(1,(.28-t)/.02),at,.16)
    elif kind=='nope':t=T(.4);put(np.tanh(3*np.sin(2*np.pi*115*t))*np.minimum(1,(.4-t)/.04),at,.26)
    elif kind=='tick':put(bell(88,.25),at,.2)
    elif kind=='burp':t=T(.5);put(np.tanh(4*np.sin(2*np.pi*(88*t-28*t*t)))*(.6+.4*np.sin(2*np.pi*31*t))*np.sin(np.pi*t/.5)**.5,at,.34)
    elif kind=='poof':put(noise(.9,120,1500)*np.exp(-T(.9)*5),at,.9)
    elif kind=='rattle':[put(noise(.05,900,3500)*np.exp(-T(.05)*50),at+j*.09,.28)for j in range(12)]
    elif kind=='sad':[put(pluck(m,.8),at+i*.28,.4)for i,m in enumerate((74,73,72,71))]
    elif kind=='chime':[put(bell(m,2),at+i*.09,.2,i*.1-.2)for i,m in enumerate((67,71,74,79,83,86))]
for at,k in cues:fx(k,at)
x=np.stack([L,R],1)[:N]
# match the loudness of the original film (about -20 dB RMS), then keep peaks safe
x*=10**(-20/20)/(np.sqrt((x**2).mean())+1e-9);x=np.tanh(x*1.1)/1.1
f=int((1.6 if fin else .5)*S);x[-f:]*=np.linspace(1,0,f)[:,None]**1.3;x[:900]*=np.linspace(0,1,900)[:,None]
wavfile.write(out,S,(x*32000).astype(np.int16))
