# 15초 원형 소리: 끝의 울림이 처음으로 이어진다. 전부 직접 합성(저작권 문제 없음).
import numpy as np,wave
SR=48000;D=18;N=SR*D;R=np.random.default_rng(5);m=np.zeros((N,2))
def put(s,t,g,pan=0):
    i=(int(round(t*SR))+np.arange(len(s)))%N
    np.add.at(m,(i,0),s*g*np.sqrt((1-pan)/2));np.add.at(m,(i,1),s*g*np.sqrt((1+pan)/2))
def pluck(f,d=3.2,br=.5): # 가야금 느낌 뜯는 소리
    n=int(SR*d);t=np.arange(n)/SR;y=np.zeros(n);fv=f*(1+.004*np.sin(2*np.pi*5.2*t)*np.clip((t-.25)*3,0,1)*np.exp(-t/.9));ph=2*np.pi*np.cumsum(fv)/SR
    for k in range(1,11): y+=np.sin(k*ph+R.random()*.3)*abs(np.sin(np.pi*k*.19))/k**(1.5-br*.5)*np.exp(-t*(1.1+.75*k))
    return y*np.minimum(1,t/.003)*np.clip((d-t)/.3,0,1)
def bell(f,d,parts):
    t=np.arange(int(SR*d))/SR;return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/q) for r,a,q in parts)*np.minimum(1,t/.004)*np.clip((d-t)/.5,0,1)
chime=lambda f:bell(f,2.2,((1,1,.5),(2.76,.3,.25),(5.4,.1,.1)))
gong=lambda f:bell(f,7,((1,1,2.6),(1.006,.7,2.4),(2.0,.55,1.5),(2.74,.4,1.0),(3.76,.25,.6),(5.1,.12,.3)))
jing=lambda:bell(2700*(1+.03*R.standard_normal()),.3,((1,1,.06),(1.51,.6,.05),(2.3,.3,.03)))
def noise(d,f0,w):
    n=int(SR*d);X=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);X*=np.exp(-((np.log(f+1)-np.log(f0))/w)**2);y=np.fft.irfft(X,n);return y/abs(y).max()
def whoosh(d,f=900): y=noise(d,f,.7);return y*np.sin(np.pi*np.arange(len(y))/len(y))**2
def puff(): y=noise(.35,420,.8);return y*np.exp(-np.arange(len(y))/SR/.07)
B=18/40;no=dict(G2=98,A2=110,B2=123.47,D3=146.83,E3=164.81,G3=196,A3=220,B3=246.94,D4=293.66,E4=329.63,G4=392,A4=440,B4=493.88,D5=587.33,E5=659.26,G5=783.99,A5=880)
def jang(hi): # 장구 덩/덕
    d=.16 if hi else .42;t=np.arange(int(SR*d))/SR
    return (np.sin(2*np.pi*(430*t))*np.exp(-t/.03)+.5*noise(d,2200,.6)*np.exp(-t/.018)) if hi else np.sin(2*np.pi*(78*t+3.2*(1-np.exp(-t/.03))))*np.exp(-t/.13)
# 계절 4개 x 8박. 화면은 t=0이 겨울 한가운데라 문 통과는 4, 12, 20, 28박
mel=['G4 . B4 A4 G4 . D5 B4','D5 . E5 D5 B4 A4 G4 A4','B4 . D5 B4 A4 . E5 D5','G5 . E5 D5 B4 D5 E5 .','E5 . G5 E5 D5 . B4 D5','E5 D5 B4 A4 G4 A4 B4 D5','G4 . D5 B4 A4 . G4 A4','E5 . G5 E5 D5 B4 A4 B4','D5 . E5 G5 A5 G5 E5 D5','B4 D5 E5 G5 A5 G5 E5 D5']
for bar,l in enumerate(mel):
    for i,n in enumerate(l.split()):
        if n!='.': put(pluck(no[n],2.2,.8),(bar*4+i*.5)*B,.30,.15)
for bar,n in enumerate(['G','D','E','G','E','D','G','E','G','D']):
    put(pluck(no[n+'3'],2.6,.1),bar*4*B,.34,-.2);put(pluck(no[n+'3']*1.5,2,.1),(bar*4+2)*B,.2,-.2)
    for b,h,g in((0,0,.55),(1,1,.13),(1.5,1,.10),(2,0,.38),(2.5,1,.12),(3,1,.15),(3.5,1,.08)): put(jang(h),(bar*4+b)*B,g,.25 if h else 0)
for i in range(80): put(jing(),i*B/2,.02 if i%2 else .035,.3)
for k,(T,big) in enumerate(((2.357,1),(3.721,0),(5.793,1),(10.099,1),(11.463,0),(13.205,1),(16.136,1),(17.5,0))): # 문·길이 바뀌는 시각(render.py info)
    put(whoosh(.9,1000),T-.55,.32 if big else .16)
    if big: put(gong((98,110,123.47,146.83)[k%4]),T,.18)
    for i,f in enumerate((1174.7,1568,1975.5,2349.3)[:4 if big else 2]): put(chime(f),T+.02+i*.07,.09,(-1)**i*.5)
# 원형 잔향
ir=R.standard_normal((int(SR*1.6),2))*np.exp(-np.arange(int(SR*1.6))/SR/.38)[:,None];ir=np.pad(ir,((0,N-len(ir)),(0,0)))
F=np.fft.rfft(ir,axis=0);f=np.fft.rfftfreq(N,1/SR)[:,None];F*=np.exp(-f/3500)*(f>180)
w=np.fft.irfft(np.fft.rfft(m,axis=0)*F,N,axis=0);m=m+w*(.28*np.sqrt((m**2).mean()/(w**2).mean()))
m=np.tanh(m/abs(m).max()*1.9);m*=.84/abs(m).max()
o=wave.open('out/v3/sound.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((m*32767).astype('<i2').tobytes());o.close()
print('이음매 차이',abs(m[0]-m[-1]).max(),'평균 변화',abs(np.diff(m,axis=0)).mean())
