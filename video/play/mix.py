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
lines=[('play-01',.50,5.0),('play-02',6.40,4.0),('play-03',11.40,6.0),('play-04',18.40,4.6),('play-05',23.40,2.4),('play-06',26.30,3.55)]
voice=np.zeros(N);end=0
for f,a,mx in lines:
    p=f'../voce/{f}.wav';af='silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.3:stop_threshold=-45dB,'
    if not os.path.exists(p): print(f'{f}: skipped (missing)'); continue
    x=load(p,af.rstrip(',') or None); tp=min(1.12,max(1.0,len(x)/SR/mx))
    x=load(p,f'{af}atempo={tp:.3f}'); b=a+len(x)/SR
    if b-a>mx+.02: print(f'{f}: skipped ({b-a:.2f}s > {mx})'); continue
    assert a>=end and b<END,(f,a,b,end); end=b
    print(f'{f}: {a:.2f}-{b:.2f}')
    put(voice,x,a)
if np.abs(voice).max()>0: voice*=0.9/np.abs(voice).max()

# --- music: D major, calm: pad and light arpeggio ---
mus=np.zeros(N)
def pad(a,b,root,r=.3):
    for m in (1,1.26,1.498): put(mus,env(tone(root*m,b-a,(1,.4,.2)),.3,r),a,.06)
D,G,A=146.83,196.0,220.0
CH=(D,G,A,D)
for k,t in enumerate(np.arange(0,26,4.0)): pad(t,min(t+4,26),CH[k%4])
pad(26,END,D,2.0)
def arp(a,b,g,root=D):
    for k,t in enumerate(np.arange(a,b-.01,.5)): put(mus,pluck(root*2*(1,1.26,1.498,2)[k%4],1.0),t,g)
arp(1.0,25.0,.07)

# --- effects ---
fx=np.zeros(N)
def sfx(n,t,g): put(fx,load(f'sfx/{n}.mp3'),t,g)
for t in (6.0,11.0,18.0): sfx('whoosh-short',t,.15)
for t in (10.2,14.8): sfx('click-soft',t,.3)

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
