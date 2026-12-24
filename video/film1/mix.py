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
voice=np.zeros(N);end=0
for i,(s,tp) in enumerate(zip(S,C['tempo'])):
    x=load(f'../voce/f1-{i+1:02d}.wav',f'atempo={tp}'); a=s+.1; b=a+len(x)/SR
    assert a>=end and b<=(S+[END])[i+1]+.05,(i+1,a,b,end); end=b
    print(f'line {i+1}: {a:.2f}-{b:.2f}')
    put(voice,x,a)
voice*=0.9/np.abs(voice).max()

# --- music: D minor drone, drums at 120 bpm from scene 5, pause for the joke ---
mus=np.zeros(N)
def drone(a,b,f,g): put(mus,env(tone(f,b-a,(1,.4,.2))+.6*tone(f*1.498,b-a)+.3*tone(f*1.189,b-a),.6,.6),a,g)
D=73.42
drone(0,S[3],D,.11); drone(S[3],S[4],D,.05); drone(S[4],S[5],D,.12)
drone(S[6],S[7],D,.11); drone(S[7],S[8],D*2,.07); drone(S[9],END,D,.14)
def beat(a,b,root,g=1.0):
    for k,t in enumerate(np.arange(a,b-.05,.5)):
        put(mus,kick(),t,.45*g); put(mus,env(noise(.06,2),.002,.05),t+.25,.07*g)
        put(mus,env(tone(root*[1,1,1.189,1.335][k//2%4],.45,(1,.5,.3)),.01,.2),t,.14*g)
beat(S[4],S[5],D); beat(S[6],S[7],D); beat(S[7]+2,S[8],D,.5)
# scene 9: one tone up per rank
for i in range(6):
    a=S[8]+i*.85; f=D*2**(2*i/12); d=.85 if i<5 else 1.6
    beat(a,min(a+d,S[9]),f,.8)
    for j,iv in enumerate((0,3,7)): put(mus,env(tone(f*4*2**(iv/12),.4,(1,.3)),.01,.3),a+j*.08,.09)
beat(S[9],END-2,D*2,.6)
for f in (146.83,185,220,293.66,440): put(mus,env(tone(f,3.5,(1,.4,.2)),.02,2.5),S[9]+.1,.07)   # D major final chord

# --- effects ---
fx=np.zeros(N)
def sfx(n,t,g): put(fx,load(f'sfx/{n}.mp3'),t,g)
def engine(d,rate=1.0):
    t=tt(d); x=.6*tone(45*rate,d,(1,.7,.5,.3))+.5*noise(d,90)
    return x*(.7+.3*np.sin(2*np.pi*11*rate*t))
def ramp(x,a,b): return x*np.linspace(a,b,len(x))
A=S[1]
put(fx,env(engine(A,1),.3,.1),0,.10)
put(fx,env(ramp(engine(4.2,1.1),.1,.55),.1,.3),A,1.0)
sfx('impact-bass-1',.3,.6); sfx('riser',A+.8,.35)
t=tt(1.0); roar=(noise(1.0,25)+.7*np.sin(2*np.pi*np.cumsum(70+60*np.exp(-3*t))/SR*1))*(.6+.4*np.sin(2*np.pi*28*t))
put(fx,env(np.tanh(2*roar),.05,.45),A+3.1,.55)
def splat(): return env(noise(.11,14),.003,.09)
for k,t0 in enumerate(np.arange(0,2.3,.3)): put(fx,splat(),S[2]+t0,.45 if k%2 else .35)
put(fx,env(engine(2.6,1.3),.1,.5),S[2],.12)
sfx('whoosh-cinematic',S[2]+2.2,.6)
t=tt(3.0); fly=np.sign(np.sin(2*np.pi*np.cumsum(210+25*np.sin(2*np.pi*3*t))/SR))
put(fx,env(lp(fly,8)*(.6+.4*np.sin(2*np.pi*1.3*t)),.3,.3),S[3]+.3,.04)
for j,f in enumerate((220,207.65,174.61)): put(fx,pluck(f,1.8),S[3]+.4+j*.9,.22)   # sad guitar
sfx('impact-bass-2',S[4]+.1,.65)
sfx('notification',S[5]+.2,.7)
F=S[6]
for i in range(4): sfx('whoosh-short',F+i*.5,.5)
for d in (2.3,2.42): put(fx,kick(),F+d-.0,.7)
sfx('impact-bass-1',F+2.1,.4); sfx('sparkle',F+2.15,.5); sfx('click',F+2.65,.6)
H=S[7]
put(fx,env(ramp(engine(1.0,1.2),.6,.2),.05,.1),H,.5)
put(fx,env(noise(.8,3),.02,.7),H+.85,.25)   # air brake
put(fx,env(engine(S[8]-H-1.8,.55)*(.6+.4*np.sin(2*np.pi*.9*tt(S[8]-H-1.8))),.6,.6),H+1.8,.13)   # purr
sfx('pop',H+1.9,.5)
for i in range(6): sfx('pop',S[8]+i*.85,.35)
sfx('chime',S[8]+4.25,.6)
put(fx,env(noise(.14,10),.002,.12),S[9]+3.2,.7); put(fx,kick(),S[9]+3.2,.4)   # slipper lands

mus[int((S[2]+3.7)*SR):int(S[3]*SR)]=0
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
