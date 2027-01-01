# 15초 원형 소리: 끝의 울림이 처음으로 이어진다. 전부 직접 합성(저작권 문제 없음).
import numpy as np,wave
SR=48000;D=15;N=SR*D;R=np.random.default_rng(5);m=np.zeros((N,2))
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
B=.75;no=dict(D3=146.83,G3=196,A3=220,B3=246.94,D4=293.66,E4=329.63,G4=392,A4=440,B4=493.88,D5=587.33,E5=659.26,G5=783.99)
mel=[(0,'G4'),(1,'B4'),(1.5,'A4'),(2,'D5'),(3.5,'B4'),(4,'A4'),(5,'G4'),(5.5,'A4'),(6,'E4'),(7,'D4'),(7.5,'G4'),(8,'A4'),(9,'B4'),(9.5,'D5'),(10,'E5'),(11,'D5'),(11.5,'E5'),(12,'G5'),(13,'E5'),(13.5,'D5'),(14,'B4'),(14.5,'A4'),(15,'D5'),(16,'G5'),(17,'E5'),(17.5,'D5'),(18,'B4'),(19,'A4'),(19.5,'B4')]
for b,n in mel: put(pluck(no[n]),b*B,.34,.15)
for b,n in [(0,'G3'),(2,'D4'),(4,'A3'),(6,'E4'),(7,'G3'),(9,'D4'),(11,'A3'),(13,'D4'),(14,'D3'),(16,'G3'),(18,'D4')]: put(pluck(no[n],3.6,.2),b*B,.3,-.2)
for i,h in enumerate((5.25,6.75,8.25)):
    put(whoosh(.55,700+150*i),h-.05,.10)
    for j,f in enumerate((1174.7,1318.5,1568)[:i+1]): put(chime(f),h+.08+j*.08,.13,.3)
    put(puff(),h+.72,.16)
put(whoosh(.6),11.3,.14);put(puff(),12.0,.2);put(gong(98),12.0,.5)
for i,f in enumerate((1174.7,1568,1975.5,2349.3,3136)): put(chime(f),12.05+i*.09,.10,(-1)**i*.5)
for i in range(32): put(jing(),i*D/32+.02,.018 if i%2 else .03,.05)
# 원형 잔향
ir=R.standard_normal((int(SR*1.6),2))*np.exp(-np.arange(int(SR*1.6))/SR/.38)[:,None];ir=np.pad(ir,((0,N-len(ir)),(0,0)))
F=np.fft.rfft(ir,axis=0);f=np.fft.rfftfreq(N,1/SR)[:,None];F*=np.exp(-f/3500)*(f>180)
w=np.fft.irfft(np.fft.rfft(m,axis=0)*F,N,axis=0);m=m+w*(.28*np.sqrt((m**2).mean()/(w**2).mean()))
m=np.tanh(m/abs(m).max()*1.5);m*=.84/abs(m).max()
o=wave.open('out/sound.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((m*32767).astype('<i2').tobytes());o.close()
print('이음매 차이',abs(m[0]-m[-1]).max(),'평균 변화',abs(np.diff(m,axis=0)).mean())
