# 실제 사진 7장을 입체로 세워 카메라가 끝없이 전진하는 18초 루프
import cv2,numpy as np,sys,os,subprocess
_rm=cv2.remap
cv2_remap=lambda i,a,b,*r,**k:_rm(i,a.astype("f"),b.astype("f"),*r,**k)
cv2.setNumThreads(1)
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out','v3','');P=O+'photos/'
W,H,FPS,DUR=1080,1920,30,18;AX,AY=540,690;N=FPS*DUR;TAU=2*np.pi
arch=lambda x0,x1,top,bot:[(( x0+x1)/2+(x1-x0)/2*np.cos(a),top+(x1-x0)/2-(x1-x0)/2*np.sin(a)) for a in np.linspace(np.pi,0,24)]+[(x1,bot),(x0,bot)]
rect=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
# id, 자를 높이, 시작 중심x, 시작 위쪽y, 문 구멍(없으면 목표점), 깊이 감마, 계절, 밝기
SH=[dict(i='15376847',h=3750,x=1470,y=0,hole=rect(1176,1592,1765,2135),gm=.75,se=0,ex=1.0),
 dict(i='11019494',h=2000,x=1560,y=0,T=(1690,1300),S=2.6,gm=.8,se=1,ex=1.15),
 dict(i='23369193',h=1992,x=1500,y=0,hole=arch(1441,1722,996,1633),gm=.9,se=1,ex=1.08),
 dict(i='28988835',h=4000,x=1480,y=0,hole=rect(1427,2628,1668,2838),gm=.5,se=2,ex=1.05,door=1),
 dict(i='19271527',h=2000,x=1500,y=0,T=(1530,1120),S=2.6,gm=.8,se=3,ex=1.12),
 dict(i='1663381',h=4285,x=1450,y=0,hole=rect(535,2336,2352,3690),gm=.9,se=3,ex=1.12),
 dict(i='6178648',h=2000,x=1497,y=0,hole=rect(1361,1257,1632,1532),gm=.75,se=3,ex=1.05),
 dict(i='15675189',h=2250,x=1450,y=0,T=(1440,1640),S=2.6,gm=.8,se=0,ex=1.05)]
def load():
    for s in SH:
        im=cv2.imread(f"{P}{s['i']}.jpg").astype('f')*s['ex'];im=255*(1-np.exp(-im/255*1.25))/(1-np.exp(-1.25)) if s['ex']>1 else im
        if s['i']=='15376847': # 계단의 사람 지우기: 옆 계단으로 덮기
            m=np.zeros(im.shape[:2],'f');m[2590:3290,1300:1690]=1;m=cv2.GaussianBlur(m,(0,0),18)[...,None];im=im*(1-m)+np.roll(im,430,1)*m
        im=im.clip(0,255);h,w=im.shape[:2];s['k']=H/s['h'];f=min(1,s['k']*1.9)
        s['f']=f;im=cv2.resize(im,None,fx=f,fy=f,interpolation=cv2.INTER_AREA) if f<1 else im;s['im']=im.astype('u1')
        d=np.load(f"{P}{s['i']}_d.npy")**s['gm']
        if s['i']=='15376847':q=d.shape[0]/h;a,b=int(2570*q),int(3310*q);c0,c1,sf=int(1280*q),int(1710*q),int(430*q);d[a:b,c0:c1]=d[a:b,c0-sf:c1-sf]
        d=cv2.erode(cv2.dilate(d,np.ones((3,3))),np.ones((3,3)));s['dk']=d.shape[1]/w;s['dh']=d.shape[0]/h
        s['D']=cv2.GaussianBlur(d*.96+.04,(0,0),1.6 if 'hole' in s else 9).astype('f');s['Z']=1/s['D'];s['A0']=np.array([s['x'],s['y']+AY/s['k']])
        if 'hole' in s:
            q=np.array(s['hole'],'f');x0,y0=q.min(0);x1,y1=q.max(0);s['T']=np.array([(x0+x1)/2,y0+(y1-y0)*AY/H*.98]);s['S']=max(H/((y1-y0)*s['k']),W/((x1-x0)*s['k']))*1.07;s['q']=q
            m=np.zeros(d.shape,'u1');cv2.fillPoly(m,[(q*[s['dk'],s['dh']]).astype('i4')],1);rg=cv2.dilate(m,np.ones((13,13)))-cv2.dilate(m,np.ones((5,5)));s['g']=float(np.median(s['Z'][rg>0]))
            # 구멍 안은 문 평면 뒤
        else:s['T']=np.array(s['T'],'f');s['g']=float(1/(.13*.96+.04))
        s['L']=np.log(s['S'])
    tot=sum(s['L'] for s in SH);p=0
    for s in SH:s['p0']=p;p+=s['L']
    return tot
yy,xx=np.mgrid[0:H:2,0:W:2].astype('f')
def rot(t):
    a=np.deg2rad(2.6)*np.sin(TAU*3*t/DUR);return np.cos(a),np.sin(a)
def soft(y,h):
    b=h*.07;t=h*.03;y=np.where(y>h-b,h-b+b*(1-np.exp(-(y-h+b)/b)),y);return np.where(y<t,t-t*(1-np.exp(-(t-y)/t)),y)
def sample(s,sx,sy):
    sy=soft(sy,s['im'].shape[0]/s['f']);return cv2_remap(s['im'],cv2.resize(sx,(W,H))*s['f'],cv2.resize(sy,(W,H))*s['f'],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def scene(n,lp,t,off=(0,0)):
    """n번째 사진을, 시작한 뒤 로그배율 lp만큼 전진한 모습. lp<0이면 아직 구멍 속에 작게"""
    s=SH[n];ca,sa=rot(t);px,py=xx-AX-off[0],yy-AY-off[1];X=(px*ca+py*sa)/s['k'];Y=(-px*sa+py*ca)/s['k']
    if lp<=0:
        e=np.exp(-lp);return sample(s,s['A0'][0]+X*e,s['A0'][1]+Y*e),None
    Sc=np.exp(lp);g=s['g'];u=lp/s['L'];LD=min(.55*s['L'],np.log(2.1) if 'hole' in s else np.log(1.55));Sd=np.exp(LD*u);Su=Sc/Sd;c=g*(1-1/Sd) # 전진(입체) x 확대
    w=(1-1/Sc)/(1-1/s['S']);w=w*w*(3-2*w) if w<1 else 1
    A=s['A0']+(s['T']-s['A0'])*w;sw=np.sin(np.pi*u)**2*(.16 if 'hole' not in s else .05)*W/s['k']*(1 if n%2 else -1)
    X=X/Su;Y=Y/Su;K=48;I0=min(1.02,1/(c+.07));inv=np.linspace(I0,.036,K);st=inv[0]-inv[1]
    res=np.full(X.shape,.036,'f');done=np.zeros(X.shape,bool);pv=np.full(X.shape,-1.,'f')
    for iv in inv:
        r=1-c*iv;D=cv2_remap(s['D'],(A[0]+X*r+sw*(iv-1/g))*s['dk'],(A[1]+Y*r)*s['dh'],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);df=D-iv
        hit=(df>=0)&(df<st*2+.05)&~done
        if hit.any():
            pp=np.minimum(pv,-1e-5);fr=np.clip(df/(df-pp),0,1);res[hit]=(iv+st*fr)[hit];done|=hit
            if done.all():break
        pv=df
    res=np.minimum(cv2.GaussianBlur(cv2.medianBlur(res,5),(0,0),1.0),I0);z=1/res;r=1-c*res
    bx=A[0]+X*r+sw*(res-1/g);by=A[1]+Y*r
    im=sample(s,bx.astype('f'),by.astype('f'))
    def proj(q):
        dx=(q[:,0]-A[0])*Sc*s['k'];dy=(q[:,1]-A[1])*Sc*s['k'];return np.stack([AX+dx*ca-dy*sa,AY+dx*sa+dy*ca],-1)
    return im,(proj,z)
def back(t,tot):
    p=(t/DUR*tot+OFF)%tot
    n=max(i for i,s in enumerate(SH) if s['p0']<=p+1e-9);s=SH[n];lp=p-s['p0'];im,ex=scene(n,max(lp,1e-4),t);u=lp/s['L'];m=(n+1)%len(SH);left=lp-s['L']
    if 'hole' in s:
        q=s['q'].copy()
        if s.get('door'):
            o=np.clip((u-.12)/.42,0,1);o=o*o*(3-2*o);cx=q[:,0].mean();q[:,0]=cx+(q[:,0]-cx)*max(o,1e-3)
        else:o=1
        if o>0:
            pt=ex[0](q);a=np.zeros((H,W),'u1');cv2.fillPoly(a,[np.round(pt*8).astype('i4')],255,cv2.LINE_AA,3);a=cv2.GaussianBlur(a,(0,0),1.1).astype('f')/255
            occ=cv2.resize((ex[1]>s['g']*.72).astype('f'),(W,H));a*=occ
            tp=ex[0](s['T'][None])[0];b=scene(m,left,t,tp-[AX,AY])[0].astype('f');wd=max(2,np.ptp(pt[:,0])*.05);sh=.55+.45*cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//4,H//4)),(0,0),min(wd,90)/4+.5),(W,H)) # 문틀 그늘
            sh=sh+(1-sh)*np.clip((u-.8)/.2,0,1)
            im=im*(1-a[...,None])+b*(a*sh)[...,None]
    else:
        o=np.clip((u-.45)/.55,0,1)
        if o>0:
            b=scene(m,left,t)[0].astype('f');e=np.exp(left);ca,sa=rot(t);fx,fy=xx-AX,yy-AY
            r=np.sqrt((fx/(W*.5*e))**2+(fy/(H*.42*e))**2);a=np.clip((1.05+.9*o**3*3-r)/.55,0,1);a=a*a*(3-2*a)*np.clip(o*1.9,0,1);a=cv2.resize(a.astype('f'),(W,H))[...,None];im=im*(1-a)+b*a
    return im.astype('f'),n,u
# 계절 알갱이(사진처럼 초점이 흐린 것 섞기)
rg=np.random.default_rng(4);PT=[(rg.uniform(0,TAU),rg.uniform(.03,1),rg.random(),rg.integers(2,5),rg.uniform(5,15),rg.uniform(0,TAU)) for _ in range(110)]
def bits(im,t,wt):
    ov=np.zeros((H,W,3),'f');al=np.zeros((H,W),'f')
    COL=[[(255,255,255)],[(224,214,250),(236,228,255)],[(150,235,240)],[(40,110,225),(40,160,245),(30,60,190)]]
    for j,(a,r0,ph,n,sz,tw) in enumerate(PT):
        f=(ph+n*t/DUR)%1;z=1.05-f;k=1/z;R=r0*330*k;x=AX+np.cos(a)*R;y=AY+np.sin(a)*R*1.3+60*f
        if not(-80<x<W+80 and -80<y<H+80):continue
        se=j%4 if False else int(np.argmax(wt+rg2[j]*.0)) if wt.max()>.98 else (int(np.argsort(-wt)[0]) if rg2[j]<wt.max() else int(np.argsort(-wt)[1]))
        if se==2 and j%3:continue
        s=min(sz*k*.42,34);c=COL[se][j%len(COL[se])];A=min(1,f*5)*min(1,(1-f)*6)*(.85 if s<14 else .55)
        q=int(s*3+4);x0,y0=int(x)-q,int(y)-q;X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+2*q),min(H,y0+2*q)
        if X1<=X0 or Y1<=Y0:continue
        gy,gx=np.mgrid[Y0:Y1,X0:X1].astype('f');gx-=x;gy-=y
        if se in(1,3):
            th=tw+TAU*n*2*t/DUR;ux=gx*np.cos(th)+gy*np.sin(th);uy=(-gx*np.sin(th)+gy*np.cos(th))/(.35+.5*abs(np.sin(tw+TAU*n*3*t/DUR)));d=np.sqrt(ux**2+uy**2+.5*ux*abs(uy))/s
        else:d=np.sqrt(gx**2+gy**2)/(s*(.6 if se==0 else .35))
        blur=.18+max(0,(s-9)/30);m=np.clip((1+blur-d)/(2*blur),0,1)*A
        v=al[Y0:Y1,X0:X1];ov[Y0:Y1,X0:X1]=ov[Y0:Y1,X0:X1]*(1-m[...,None])+np.array(c,'f')*(m*(1-.18*np.clip(d,0,1)))[...,None];al[Y0:Y1,X0:X1]=v+m-v*m
    return im*(1-al[...,None])+ov
rg2=np.random.default_rng(9).random(110)
# 안개: 가로로 이어지는 무늬
def fogtex():
    r=np.random.default_rng(2);f=np.zeros((700,2160),'f')
    for sc,a in((150,1),(70,.55),(32,.3),(14,.15)):
        n=r.normal(0,1,(700,2160)).astype('f');n=np.hstack([n]*3);n=cv2.GaussianBlur(n,(0,0),sc,sigmaY=sc*.55)[:,2160:4320];f+=a*n/n.std()
    return f/f.std()
def paste(im,l,x,y):
    h,w=l.shape[:2];X0,Y0,X1,Y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h);p=l[Y0-y:Y1-y,X0-x:X1-x];a=p[...,3:]/255.;im[Y0:Y1,X0:X1]=im[Y0:Y1,X0:X1]*(1-a)+p[...,:3]*a
def order():
    r=np.random.default_rng(21);o=[];M=DUR
    for b in range(M):
        while 1:
            p=list(r.permutation(10))
            if o and p[0]==o[-1]:continue
            if b==M-1 and p[-1]==o[0]:continue
            break
        o+=p
    return o
ORD=order()
def frame(k,tot,G):
    t=k/FPS;im,n,u=back(t,tot)
    wt=np.zeros(4);f=np.clip((u-.55)/.45,0,1);wt[SH[n]['se']]+=1-f;wt[SH[(n+1)%len(SH)]['se']]+=f
    yv=(np.arange(H)/H-.42);vg=1-.55*np.clip(abs(yv)-.18,0,1)**1.3;im=im*vg[:,None,None]
    m=im[500:1500].mean((0,1));im=bits(im,t,wt)
    # 양: 총총 걷는 흔들림 + 숨쉬기 + 고개 살짝
    st=TAU*24*t/DUR;bob=-abs(np.sin(st))*15;an=1.1*np.sin(st);kx=1+.006*np.sin(st*2);S=G['sheep'];cx,cy=500,600
    M=cv2.getRotationMatrix2D((cx,cy),an,1);M[0]*=kx;M[0,2]+=540-cx;M[1,2]+=640+bob
    L=cv2.warpAffine(S,M,(W,H),flags=cv2.INTER_LINEAR);tint=(m/max(m.mean(),1)*.16+.84)*np.clip(.86+m.mean()/900,.86,1.08);a=L[...,3:]/255.
    # 바닥 그림자와 안개
    sh=np.exp(-(((np.mgrid[0:60,0:60][1]-30)/14.)**2+((np.mgrid[0:60,0:60][0]-30)/8.)**2));sh=cv2.resize(sh.astype('f'),(900,420))*.5;im[1400:1820,90:990]*=(1-sh[...,None])
    im=im*(1-a)+L[...,:3]*tint*a
    fog=np.roll(G['fog'],-int(2160*t/DUR),1)[:,:W]*.5+np.roll(G['fog'][:,::-1],int(2160*t/DUR),1)[:,300:300+W]*.5
    y=np.linspace(0,1,700)[:,None];den=np.clip((y-.17)*1.75+fog*.16+.62*np.exp(-((y-.425)/.085)**2)*np.exp(-((np.arange(W)[None]-540)/290.)**2),0,1);den=den*den*(3-2*den)*.93;c=np.array([246,244,246])*.82+m*.18;lum=(1+.05*fog)[...,None]
    im[H-700:]=im[H-700:]*(1-den[...,None])+np.clip(c*lum,0,255)*den[...,None]
    # 목에 건 글자판(끈 + 살짝 늦게 흔들림)
    w=ORD[(k//3)%len(ORD)];B=G['bok'][w];px=540+6*np.sin(st-.5);py=1092+bob*.8
    for d in(-1,1):
        p=np.array([(px+d*(190-i*3.2),py+14-i*9-.0*i*i) for i in range(13)]).astype('i4');
        for cw,cc in((15,(20,40,96)),(11,(50,150,214)),(4,(150,216,250))):cv2.polylines(im,[p],False,cc,cw,cv2.LINE_AA)
    Mr=cv2.getRotationMatrix2D((B.shape[1]/2,30),1.5*np.sin(st-.7),1);B=cv2.warpAffine(B,Mr,(B.shape[1],B.shape[0]),flags=cv2.INTER_CUBIC);paste(im,B,int(px-B.shape[1]/2),int(py-40))
    paste(im,G['panel'],10,100);return im.clip(0,255).astype('u1')
OFF=.35
if __name__=='__main__':
    tot=load();G=dict(sheep=pm(cv2.imread(O+'sheep.png',-1)) if 0 else cv2.imread(O+'sheep.png',-1),panel=cv2.imread(O+'panel.png',-1),bok=[cv2.imread(f'{O}bok{i}.png',-1) for i in range(10)],fog=fogtex())
    if sys.argv[1]=='info':print([(s['i'],round(s['S'],1),round(s['g'],1),round(((s['p0']-OFF)%tot)/tot*DUR,3)) for s in SH]);sys.exit()
    if sys.argv[1]=='t':
        import time
        for k in sys.argv[2].split(','):
            a=time.time();cv2.imwrite(f'{O}t_{k}.jpg',frame(int(k),tot,G));print(k,round(time.time()-a,2))
        sys.exit()
    j,J=int(sys.argv[1]),int(sys.argv[2]);f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','1','-crf','18','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f'{O}p{j}.mp4'],stdin=subprocess.PIPE)
    for k in range(N*j//J,N*(j+1)//J):f.stdin.write(frame(k,tot,G).tobytes())
    f.stdin.close();f.wait()
