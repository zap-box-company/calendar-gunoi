import json,re,subprocess,wave,numpy as np
SR=48000
C=json.loads(re.search(r'=\s*(\{.*\});',open('cues.js').read()).group(1));S,END=C['S'],C['END'];N=int(END*SR)
rng=np.random.default_rng(7)
def load(p,af=None):
    a=subprocess.run(['ffmpeg','-v','error','-i',p]+(['-af',af] if af else [])+['-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(a,np.float32).copy()
def put(bus,x,t,g=1.0):
    i=int(t*SR); n=min(len(x),N-i)
    if n>0: bus[i:i+n]+=x[:n]*g
def tt(d): return np.arange(int(d*SR))/SR
def env(x,a=.01,r=.05):
    n=len(x);e=np.ones(n);na=min(n,int(a*SR));nr=min(n,int(r*SR));e[:na]*=np.linspace(0,1,na);e[n-nr:]*=np.linspace(1,0,nr);return x*e
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
def noise(d,k=1): x=lp(rng.standard_normal(int(d*SR)),k); return x/np.abs(x).max()
def tone(f,d,h=(1,)):
    t=tt(d); return sum(a*np.sin(2*np.pi*f*(i+1)*t) for i,a in enumerate(h))/sum(h)
def pluck(f,d=1.5):
    n=int(SR/f);b=rng.uniform(-1,1,n);o=np.empty(int(d*SR))
    for i in range(len(o)):
        o[i]=b[i%n];b[i%n]=.997*.5*(b[i%n]+b[(i+1)%n])
    return o
def kick(): t=tt(.3); return np.sin(2*np.pi*(45*t+60*(1-np.exp(-t*30))/30))*np.exp(-t*12)

# --- voice (must never overlap) ---
n1=('f1b-01',None,None,4.50,1.0) if C['new1'] else ('f1-05',0,2.52,4.50,1.15)
n2=[('f1-10',0,3.34,19.40,1.0),('f1b-02',None,None,23.00,1.0)] if C['new2'] else [('f1-10',0,2.25,19.40,1.0),('f1-10',2.25,3.34,23.00,1.0)]
lines=[('f1-03',2.90,3.98,.45,1.0),('f1-04',0,1.80,2.10,1.15),n1,('f1-06',0,5.02,7.00,1.15),('f1-07',0,2.66,11.45,1.1),
       ('f1-08',0,2.55,14.00,1.15),('f1-08',3.25,6.02,16.50,1.15)]+n2
voice=np.zeros(N);end=0
for f,i,o,a,tp in lines:
    af=('' if i is None else f'atrim={i}:{o},asetpts=PTS-STARTPTS,')+f'atempo={tp}'
    x=env(load(f'../voce/{f}.wav',af),.01,.01); b=a+len(x)/SR
    assert a>=end and b<26.0,(f,a,b,end); end=b
    if f.startswith('f1b'): assert b-a<={'f1b-01':2.20,'f1b-02':2.60}[f]+.01,(f,b-a)
    print(f'{f}: {a:.2f}-{b:.2f}')
    put(voice,x,a)
voice*=0.9/np.abs(voice).max()

# --- music ---
mus=np.zeros(N)
def drone(a,b,f,g): put(mus,env(tone(f,b-a,(1,.4,.2))+.6*tone(f*1.498,b-a)+.3*tone(f*1.189,b-a),.6,.6),a,g)
D=73.42
def beat(a,b,root,g=1.0):
    for k,t in enumerate(np.arange(a,b-.05,.5)):
        put(mus,kick(),t,.45*g); put(mus,env(noise(.06,2),.002,.05),t+.25,.07*g)
        put(mus,env(tone(root*[1,1,1.189,1.335][k//2%4],.45,(1,.5,.3)),.01,.2),t,.14*g)
beat(0,2.0,D)
drone(2.0,4.4,D,.05)
for t0,f in zip((2.3,3.0,3.7),(220,207.65,174.61)): put(mus,pluck(f,1.8),t0,.22)
drone(4.4,5.6,D,.11); drone(5.6,6.8,D*1.189,.11)
drone(9.0,11.0,D,.06)
beat(11.0,13.8,D)
drone(13.8,16.4,D,.12)
beat(16.4,19.2,D*2,.5)
for f in (146.83,185,220,293.66,440): put(mus,env(tone(f,3.5,(1,.4,.2)),.02,2.5),19.3,.07)
beat(19.2,24,D*2,.6); drone(19.2,END,D,.10)

# --- effects ---
fx=np.zeros(N)
def sfx(n,t,g): put(fx,load(f'sfx/{n}.mp3'),t,g)
def engine(d,rate=1.0):
    t=tt(d); x=.6*tone(45*rate,d,(1,.7,.5,.3))+.5*noise(d,90)
    return x*(.7+.3*np.sin(2*np.pi*11*rate*t))
def ramp(x,a,b): return x*np.linspace(a,b,len(x))
def splat(): return env(noise(.11,14),.003,.09)
def cutsfx(n,t,g,d): put(fx,env(load(f'sfx/{n}.mp3')[:int(d*SR)],.005,.3),t,g)
sfx('impact-bass-1',0,.6); put(fx,env(ramp(engine(2.0),.6,.05),.02,.1),0,1.0)
for t0 in np.arange(0,1.8,.3): put(fx,splat(),t0,.4)
cutsfx('whoosh-cinematic',.9,.5,1.1)
t=tt(2.0); fly=np.sign(np.sin(2*np.pi*np.cumsum(210+25*np.sin(2*np.pi*3*t))/SR))
put(fx,env(lp(fly,8)*(.6+.4*np.sin(2*np.pi*1.3*t)),.3,.3),2.3,.04)
cutsfx('glitch-1',4.4,.35,2.0)
for t0 in (4.6,4.95,5.3,5.65,6.0): sfx('click-soft',t0,.5)
sfx('impact-bass-2',6.2,.6); sfx('notification',6.95,.7)
for t0 in (11.0,11.35,11.7,12.05): sfx('whoosh-short',t0,.5)
for t0 in (12.7,12.8): put(fx,kick(),t0,.7)
sfx('sparkle',12.5,.5); sfx('click',13.15,.6)
put(fx,env(ramp(engine(1.0,1.2),.6,.2),.05,.1),13.8,.5)
put(fx,env(noise(.8,3),.02,.7),14.65,.25)
put(fx,env(engine(2.8,.55)*(.6+.4*np.sin(2*np.pi*.9*tt(2.8))),.6,.6),16.4,.13)
sfx('pop',16.4,.5)
put(fx,env(noise(.14,10),.002,.12),22.3,.7); put(fx,kick(),22.3,.4)

# --- duck under voice ---
act=np.zeros(N); hop=480
for i in range(0,N,hop):
    if np.abs(voice[i:i+hop]).max(initial=0)>.03: act[max(0,i-int(.12*SR)):i+int(.3*SR)]=1
act=lp(act,int(.12*SR))
mix=voice*1.0+mus*(1-.6*act)*0.8+fx*(1-.35*act)*0.8
mix[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))
mix=np.tanh(mix)
with wave.open('mix.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32000).astype(np.int16).tobytes())
