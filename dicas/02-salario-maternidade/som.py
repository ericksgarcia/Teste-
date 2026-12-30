import numpy as np,json,subprocess,wave
sr=48000;rng=np.random.default_rng(4)
def rd(f):
    w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
import json
TM=json.load(open('tempo.json'));I=TM['ini'];T=TM['T'];TR=json.load(open('trem.json'));CE=TR['c']
N=[rd(f'n{i}.wav') for i in range(10)]
n=int(T*sr)+sr;voz=np.zeros(n);mus=np.zeros((n,2));fx=np.zeros((n,2))
for i,x in zip(I,N): k=int(i*sr);voz[k:k+len(x)]+=x
def pl(f,d=1.6,v=1,br=.5):
    m=int(d*sr);P=int(sr/f);b=rng.uniform(-1,1,P);b=np.convolve(np.r_[b,b],np.ones(7)/7,'same')[:P];o=np.zeros(m);o[:P]=b
    # Karplus-Strong em blocos
    for s in range(P,m,P):
        a=o[s-P:s];e=min(P,m-s);p=np.r_[o[s-P-1] if s>P else 0,a[:-1]];o[s:s+P][:e]=((a*br+p*(1-br))*.9955)[:e]
    return o*np.exp(-np.arange(m)/sr*1.3)*v
def add(dst,x,t,pan=0,g=1):
    k=int(t*sr)
    if k<0 or k>=len(dst):return
    e=min(len(x),len(dst)-k);dst[k:k+e,0]+=x[:e]*g*np.cos((pan+1)*np.pi/4);dst[k:k+e,1]+=x[:e]*g*np.sin((pan+1)*np.pi/4)
mid=lambda m:440*2**((m-69)/12)
AC=[[45,57,61,64,69],[50,57,62,66,69],[40,56,59,64,68],[45,57,61,64,69],[42,57,61,66,69],[50,57,62,66,69],[40,56,59,62,68],[45,57,61,64,69]]
bpm=122;b=60/bpm;pad=[(0,0),(.5,2),(.75,3),(1,1),(1.5,4),(1.75,3),(2,0),(2.5,2),(2.75,4),(3,3),(3.5,2),(3.75,1)]
c=0;tt=0
def sino(f,d,v): x=np.arange(int(d*sr))/sr;return (np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*2.41*x)+.35*np.sin(2*np.pi*f*3.9*x))*np.exp(-x*7)*v
def chq(d,v): x=np.arange(int(d*sr))/sr;r=rng.normal(0,1,len(x));r=np.diff(np.r_[0,np.diff(np.r_[0,r])]);return r*np.exp(-x/d*5)*v
def zab(v): x=np.arange(int(.35*sr))/sr;return np.sin(2*np.pi*(62*x+7*(1-np.exp(-x*30))/3))*np.exp(-x*10)*v
while tt<T:
    a=AC[c%8]
    for p,k in pad: add(mus,pl(mid(a[k]+(12 if k==0 and 0 else 0)),1.5,.5 if k else .75,.5),tt+p*b+rng.normal(0,.004),[-.1,-.35,.2,.35,.45][k],.5)
    if tt>1.5:
        for p in(0,1.5,2,3.5): add(mus,zab(.42 if p in(0,2) else .28),tt+p*b,0,1)
        for s in range(16): add(mus,chq(.045,.03 if s%4==2 else .014),tt+s*b/4,.4,1)
        if tt>9:
            for s in(0,.5,.75,1,1.5,2,2.5,2.75,3,3.5): add(mus,sino(2350,.22,.028 if s%1 else .04),tt+s*b,-.5,1)
    tt+=4*b;c+=1

def tick(f=1500,v=.12): x=np.arange(int(.05*sr))/sr;return np.sin(2*np.pi*f*x)*np.exp(-x*110)*v
def lapis(d,v=.05):
    r=rng.normal(0,1,int(d*sr));r=np.diff(np.r_[0,r]);x=np.arange(len(r))/sr;return r*(.5+.5*np.sin(2*np.pi*9*x))*np.hanning(len(r))*v
def batida(v): # carimbo de madeira na mesa
    x=np.arange(int(.22*sr))/sr;r=rng.normal(0,1,len(x));r=np.convolve(r,np.ones(12)/12,'same');return (np.sin(2*np.pi*(95*x+4*(1-np.exp(-x*60))))*np.exp(-x*24)+r*np.exp(-x*75)*1.6+.35*np.sin(2*np.pi*410*x)*np.exp(-x*60))*v
def rolo(v=.10):
    m=int(.34*sr);x=np.arange(m)/m;r=rng.normal(0,1,m);a=np.convolve(r,np.ones(18)/18,'same');b=r-np.convolve(r,np.ones(5)/5,'same');return (a*2.2*(1-x)+b*.55*x)*np.sin(np.pi*x)**1.5*v
for j,c in enumerate(CE):
    L=sorted(TR['t'][str(j)]);d=len(L)
    for q in L: add(fx,batida(.34 if d<8 else .20 if d<16 else .13),c+q,rng.uniform(-.25,.25))
    if j: add(fx,rolo(.16),c-.05,0)
for a,d in [(CE[1]+.55,.2),(CE[1]+.72,.2),(CE[6]+1.6,.32),(CE[18]+1.9,.35),(CE[18]+2.7,.25),(CE[8]+1.55,.35),(CE[12]+1.5,.35),(CE[13]+.24,.15),(CE[13]+.36,.15),(CE[13]+.48,.15),(CE[16]+.95,.16),(CE[16]+1.09,.16),(CE[18]+.75,.17),(CE[18]+.95,.17),(CE[18]+1.15,.17)]: add(fx,lapis(d,.09),a,0)
for i in range(27): add(fx,tick(1500+rng.uniform(-250,250),.13),CE[14]+1.77+i*2.6/27,.1)
x=np.arange(int(.62*sr))/sr
for k in range(1): add(fx,(np.sin(2*np.pi*1180*x)+np.sin(2*np.pi*1420*x)*.8)*(np.sin(2*np.pi*23*x)>0)*np.minimum(1,x*200)*np.exp(-np.maximum(0,x-.5)*30)*.055,CE[15]+.05)
# mixagem com abaixamento sob a voz
env=np.convolve(np.abs(voz),np.ones(4800)/4800,'same');gan=1-.62*np.clip(env/.03,0,1);gan=np.convolve(gan,np.ones(7200)/7200,'same')
mus/=np.abs(mus).max();fade=np.clip((T-np.arange(n)/sr)/1.4,0,1);m=mus*.62*(gan*fade)[:,None]+fx*fade[:,None]+voz[:,None]*.95
m=np.tanh(m*1.05)[:int(T*sr)];w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((m/np.abs(m).max()*31000).astype(np.int16).tobytes())
def db(x): return round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1)
