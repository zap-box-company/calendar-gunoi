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
_pl={}
_pluck=pluck
def pluck(f,d=1.5):
    if (f,d) not in _pl: _pl[f,d]=_pluck(f,d)
    return _pl[f,d]
def kick(): t=tt(.3); return np.sin(2*np.pi*(45*t+60*(1-np.exp(-t*30))/30))*np.exp(-t*12)

# --- voice (must never overlap; missing lines are skipped) ---
import os
lines=[('f3-01',.30,3.45),('f3-02',3.80,4.0),('f3-03',8.30,4.4),('f3-04',15.40,3.35),('f3-05',18.80,4.4),('f3-06',25.70,3.05),('f3-07',28.80,5.6),('f3-08',35.40,4.8)]
voice=np.zeros(N);end=0
for f,a,mx in lines:
    p=f'../voce/{f}.wav';af='silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.3:stop_threshold=-45dB,'
    if not os.path.exists(p):
        if f!='f3-08' or not os.path.exists('../voce/f1-10.wav'): print(f'{f}: skipped (missing)'); continue
        f,p,af='f1-10','../voce/f1-10.wav','atrim=0:3.34,asetpts=PTS-STARTPTS,'
    x=load(p,af.rstrip(',') or None); tp=min(1.25,max(1.0,len(x)/SR/mx))
    x=load(p,f'{af}atempo={tp:.3f}'); b=a+len(x)/SR
    if b-a>mx+.02: print(f'{f}: skipped ({b-a:.2f}s > {mx})'); continue
    assert a>=end and b<END,(f,a,b,end); end=b
    print(f'{f}: {a:.2f}-{b:.2f}')
    put(voice,x,a)
if np.abs(voice).max()>0: voice*=0.9/np.abs(voice).max()

# --- music: D major, 120 BPM ---
mus=np.zeros(N)
def drone(a,b,f,g): put(mus,env(tone(f,b-a,(1,.4,.2))+.6*tone(f*1.498,b-a),.6,.6),a,g)
def beat(a,b,root,g=1.0,r=(1,1,1.189,1.335)):
    for k,t in enumerate(np.arange(a,b-.05,.5)):
        put(mus,kick(),t,.45*g); put(mus,env(noise(.06,2),.002,.05),t+.25,.07*g)
        put(mus,env(tone(root*r[k//2%4],.45,(1,.5,.3)),.01,.2),t,.14*g)
def pad(a,b,root):
    for m in (1,1.26,1.498): put(mus,env(tone(root*m,b-a,(1,.4,.2)),.3,.3),a,.06)
D,G,A=146.83,196.0,220.0
CH=(D,G,A,D)
def section(a,b,g):
    for k,t in enumerate(np.arange(a,b-.01,2.0)):
        e=min(t+2,b); beat(t,e,CH[k%4],g,(1,1,1,1)); pad(t,e,CH[k%4])
def arp(a,b,g,root=D):
    for k,t in enumerate(np.arange(a,b-.01,.5)): put(mus,pluck(root*2*(1,1.26,1.498,2)[k%4],1.0),t,g)
drone(0,3.0,73.42,.10)
section(3.5,13.0,.45)
section(13.0,17.0,.45); arp(13.0,17.0,.10)
pad(17.0,18.5,D); put(mus,pluck(D*8,1.4),17.0,.14)
section(18.5,24.0,.55)
arp(25.5,28.5,.16)
section(28.5,35.0,.6)
for f in (293.66,369.99,440,587.33): put(mus,env(tone(f,2.0,(1,.4,.2)),.02,1.5),32.4,.08)
for f in (146.83,185,220,293.66,440): put(mus,env(tone(f,3.5,(1,.4,.2)),.02,2.5),35.0,.07)
beat(35.0,39.0,D,.3,(1,1,1,1)); pad(35.0,END,D)
# silence after „Da"
i,j=int(24.0*SR),int(25.5*SR); n=int(.08*SR); mus[i-n:i]*=np.linspace(1,0,n); mus[i:j]=0

# --- effects ---
fx=np.zeros(N)
def sfx(n,t,g): put(fx,load(f'sfx/{n}.mp3'),t,g)
def cutsfx(n,t,g,d): put(fx,env(load(f'sfx/{n}.mp3')[:int(d*SR)],.005,min(.25,d/2)),t,g)
r=load('sfx/riser.mp3')[-int(2.0*SR):]; put(fx,env(r,.3,.02),3.5-len(r)/SR,.25)
sfx('impact-bass-1',3.5,.5)
for t in (4.0,8.5,18.8,25.8,29.1): sfx('whoosh-short',t,.35)
for t in (6.4,15.3,23.7): sfx('click',t,.6)
sfx('sparkle',17.0,.5)
for t in (19.2,19.5,19.8,20.1): sfx('click-soft',t,.4)
for t,g in ((20.6,.45),(21.2,.5),(21.8,.55),(22.4,.6)): cutsfx('notification',t,g,.5)
sfx('whoosh',23.9,.5); sfx('pop',27.0,.5)
for t in (31.2,31.5,31.8,32.1): cutsfx('ping',t,.3,.3)
sfx('chime',32.4,.5); sfx('pop',38.0,.4)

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
