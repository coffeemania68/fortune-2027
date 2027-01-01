# 사진(out/v3/photos/번호.jpg) → 입체 지도, 붉은 양, 글자판
import cv2,numpy as np,sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');O=R+'/out/v3/';P=O+'photos/'
GS=O+'gs.ttf';PT=lambda w:f'{R}/node_modules/pretendard/dist/public/static/Pretendard-{w}.otf'
RED=[0,.2,.42,.64,.85,1],[(40,4,8),(104,10,16),(172,22,26),(214,46,40),(240,98,78),(253,170,148)]
def dye(im,g0,g1,clahe=2.2):
    """밝기 결은 남기고 붉은 털로 물들임 (눈·눈송이 같은 흰 점은 눌러 둠)"""
    g=cv2.cvtColor(im.clip(0,255).astype('u1'),cv2.COLOR_BGR2GRAY).astype('f');g=np.minimum(g,cv2.GaussianBlur(g,(0,0),14)*1.22+4)
    g=((g-g0)/(g1-g0)).clip(0,1);g=cv2.createCLAHE(clahe,(8,8)).apply((g*255).astype('u1')).astype('f')/255
    return np.stack([np.interp(g,RED[0],[c[k] for c in RED[1]]) for k in(2,1,0)],-1).astype('f')
def load_cut(i,s):
    im=cv2.imread(f'{P}{i}.jpg');a=cv2.imread(f'{P}{i}_a.png',0);f=lambda x:cv2.resize(x,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    return f(im),((f(a).astype('f')/255-.12)/.8).clip(0,1)
def fillp(sh,pts,blur):
    m=np.zeros(sh[:2],'u1');cv2.fillPoly(m,[np.array(pts,'i4')],255);return cv2.GaussianBlur(m,(0,0),blur).astype('f')/255 if blur else m
def patch(im,m,dx,dy):
    """가려진 곳을 옆 털로 덮음"""
    src=cv2.warpAffine(im,np.float32([[1,0,-dx],[0,1,-dy]]),(im.shape[1],im.shape[0]),borderMode=cv2.BORDER_REFLECT)
    y,x=np.where(m);return cv2.seamlessClone(src,im,m,(int((x.min()+x.max())//2),int((y.min()+y.max())//2)),cv2.NORMAL_CLONE)
def head():
    k=.5;im,a=load_cut(6738257,k);H,W=a.shape;yy,xx=np.mgrid[:H,:W].astype('f');S=lambda q:[(x*k,y*k) for x,y in q];cx=1370*k
    # 머리에 걸린 나뭇가지 지우기
    w=fillp(a.shape,S([(715,1000),(790,985),(890,960),(925,1000),(990,1060),(1170,1090),(1310,1120),(1340,1200),(1310,1290),(1230,1320),(1130,1240),(1010,1170),(930,1110),(800,1110)]),0)
    f=fillp(a.shape,S([(1210,1180),(1330,1160),(1400,1230),(1500,1260),(1590,1330),(1600,1440),(1690,1570),(1660,1660),(1530,1660),(1540,1520),(1450,1450),(1400,1350),(1220,1330)]),0)
    im=patch(im,w,0,-95);im=patch(im,f,-135,70)
    # 눈을 조금 키워 또렷하게
    mx,my=xx.copy(),yy.copy();E=[(940*k,1440*k),(1785*k,1400*k)]
    for x,y in E:
        r=np.hypot(xx-x,yy-y)/(150*k);q=(1-.26*(1-r.clip(0,1)**2)**2);mx+=(xx-x)*(q-1);my+=(yy-y)*(q-1)
    im=cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    fm=fillp(a.shape,S([(800,1370),(850,1275),(1000,1235),(1180,1262),(1370,1235),(1560,1262),(1720,1215),(1850,1235),(1915,1330),(1920,1450),(1890,1600),(1840,1750),(1805,1900),(1785,2050),(1715,2170),(1600,2280),(1450,2335),(1370,2342),(1200,2330),(1060,2280),(970,2170),(915,2050),(880,1900),(835,1720),(800,1550),(782,1450)]),9)
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    # 경계를 털 결대로 들쭉날쭉하게
    n=cv2.GaussianBlur(np.random.default_rng(4).normal(0,1,a.shape).astype('f'),(0,0),2.5)*9;n2=cv2.GaussianBlur(np.random.default_rng(9).normal(0,1,a.shape).astype('f'),(0,0),9)*32;gw=(g.astype('f')-cv2.GaussianBlur(g.astype('f'),(0,0),7))/14;fm=cv2.GaussianBlur(fm,(0,0),13);core=(fm>.97).astype('f');core=cv2.GaussianBlur(cv2.erode(core,np.ones((31,31))),(0,0),7);fm=((fm-.52+.11*n+.13*n2+.10*gw.clip(-2,2))*2.1+.5).clip(0,1);fm=np.maximum(cv2.GaussianBlur(fm,(0,0),1.6),core);ed=cv2.GaussianBlur(fm,(0,0),26)
    # 얼굴의 작은 티 지우기
    keep=np.zeros(a.shape,'u1')
    for x,y in E:cv2.circle(keep,(int(x),int(y)),int(125*k),255,-1)
    keep|=fillp(a.shape,S([(1130,1780),(1640,1780),(1640,2200),(1130,2200)]),0)
    sp=((cv2.medianBlur(g,41).astype('f')-g>13)&(fm>.6)&(keep==0)).astype('u1')*255;im=cv2.inpaint(im,cv2.dilate(sp,np.ones((5,5))),5,cv2.INPAINT_TELEA)
    red=dye(im,26,178)
    f=im.astype('f')/255;f=f+1.1*(f-cv2.GaussianBlur(f,(0,0),3))+.35*(f-cv2.GaussianBlur(f,(0,0),40));f=f.clip(0,1)**1.02*1.42*np.array([.90,.97,1.05]);f=np.where(f>.7,.7+.3*np.tanh((f-.7)/.3),f);f*=(1-(1-ed[...,None]).clip(0,1)*np.array([.75,.68,.25]));f*=255
    for x,y in E:
        d=np.exp(-((xx-x)**2+(yy-y)**2)/(2*(46*k)**2))[...,None];f*=1-.42*d
        q=np.exp(-(((xx-x+13*k)**2+(yy-y+17*k)**2)/(2*(9*k)**2))**2)[...,None];f=f*(1-q)+250*q
    for x,y in((960*k,1800*k),(1760*k,1780*k)):
        q=np.exp(-((xx-x)**2+(yy-y)**2)/(2*(85*k)**2))[...,None]*.26;f=f*(1-q)+f*np.array([.74,.72,1.06])*q*1.0
    ear=np.maximum(fillp(a.shape,S([(215,1350),(420,1235),(600,1215),(640,1330),(590,1480),(500,1520),(330,1455)]),8),fillp(a.shape,S([(2060,1290),(2160,1190),(2350,1160),(2500,1240),(2420,1350),(2260,1440),(2130,1460)]),8))[...,None]*.6
    red=red*(1-ear)+(im.astype('f')*np.array([1.15,1.2,1.9])).clip(0,255)*ear
    o=red*(1-fm[...,None])+f*fm[...,None]
    t=((yy-1560*k)/(90*k)).clip(0,1);ma=cv2.remap(a,2*cx-xx,yy,cv2.INTER_LINEAR);a=a*(1-t)+np.minimum(a,ma)*t;a*=1-((yy-2480*k)/(260*k)).clip(0,1)
    return o.clip(0,255),a
def sheep():
    """둥근 몸(37281708) 위에 머리털 복슬한 얼굴(6738257)을 얹음. 1000x900, 몸 중심 x=500"""
    W,H=1000,900
    b,ba=load_cut(37281708,.5)
    # 몸 사진의 원래 얼굴은 가슴털로 덮음
    b=patch(b,fillp(ba.shape,[(610,420),(930,420),(930,600),(890,730),(830,775),(740,780),(660,740),(620,600)],0),0,345)
    for q in([(462,280),(560,270),(650,320),(640,400),(560,412),(470,350)],[(900,345),(960,310),(1070,345),(1060,390),(980,435),(900,415)]):b=patch(b,fillp(ba.shape,q,0),30 if q[0][0]<500 else -20,125)
    bc=dye(b,18,205);h,ha=head()
    def put(im,a,s,x,y,ox,oy):
        M=np.float32([[s,0,x-ox*s],[0,s,y-oy*s]]);p=cv2.GaussianBlur(im.astype('f'),(0,0),max(.01,.4/s));q=cv2.GaussianBlur(a.astype('f'),(0,0),max(.01,.35/s))
        return cv2.warpAffine(p,M,(W,H),borderMode=cv2.BORDER_REPLICATE),cv2.warpAffine(q,M,(W,H))
    B,A=put(bc,ba,.70,500,232,810,195);F,G=put(h,ha,.46,500,40,685,310)
    yy,xx=np.mgrid[:H,:W].astype('f')
    sh=cv2.GaussianBlur(G,(0,0),16);sh=np.roll(sh,20,0)*.55;B=B*(1-sh[...,None])
    o=B*(1-G[...,None])+F*G[...,None];a=1-(1-A)*(1-G)
    rag=cv2.GaussianBlur(np.random.default_rng(2).normal(0,1,(H,W)).astype('f'),(0,0),4)*60;a*=((872-150*(abs(xx-500)/300)**3+rag-yy)/16).clip(0,1)
    o*=(1-.35*((yy-650)/220).clip(0,1))[...,None]
    cv2.imwrite(O+'sheep.png',np.dstack([o.clip(0,255),a*255]).astype('u1'))
def rr(d,b,r,**k):d.rounded_rectangle(b,r,**k)
def shadow(img,blur=16,off=(0,10),op=150):
    w,h=img.size;c=Image.new('RGBA',(w+80,h+80));s=Image.new('RGBA',c.size);s.paste((20,4,4,op),(40+off[0],40+off[1]),img.split()[3]);s=s.filter(ImageFilter.GaussianBlur(blur));s.alpha_composite(img,(40,40));return s
def tx(d,xy,s,f,fill,sw=0,sf=None):d.text(xy,s,font=f,fill=fill,anchor='mm',stroke_width=sw,stroke_fill=sf)
def tex(w,h,c,n,seed=1):
    r=np.random.default_rng(seed);x=cv2.GaussianBlur(r.normal(0,1,(h,w)).astype('f'),(0,0),.8)*n+cv2.GaussianBlur(r.normal(0,1,(h,w)).astype('f'),(0,0),14)*n*14
    return Image.fromarray((np.array(c)[None,None]+x[...,None]).clip(0,255).astype('u1')).convert('RGBA')
def panel():
    W,H=980,330;im=Image.new('RGBA',(W,H));m=Image.new('L',(W,H));rr(ImageDraw.Draw(m),(0,0,W-1,H-1),30,fill=255);im.paste(tex(W,H,(92,10,18),3),(0,0),m);d=ImageDraw.Draw(im)
    rr(d,(4,4,W-5,H-5),27,outline=(214,160,58),width=7);rr(d,(17,17,W-18,H-18),18,outline=(246,212,128),width=2)
    tx(d,(W/2,64),'2027 새해 복 많이 받으세요',ImageFont.truetype(GS,58),(255,232,178))
    tx(d,(W/2,152),'화면을 눌러 멈춰보세요',ImageFont.truetype(PT('Black'),86),(255,255,255),0)
    tx(d,(W/2,256),'멈춘 복이 올해 내 복!',ImageFont.truetype(PT('Black'),96),(255,216,61),0)
    shadow(im).save(O+'panel.png')
BOK=[['재물복','지갑이 두둑해져요'],['건강복','몸이 가뿐해져요'],['가족복','집안이 화목해져요'],['사람복','귀인을 만나요'],['사업복','하는 일이 술술 풀려요'],['웃음복','웃을 일이 많아져요'],['먹을복','맛난 것이 따라와요'],['문서복','좋은 계약이 들어와요'],['횡재복','뜻밖의 돈이 들어와요'],['소원복','바라던 일이 이뤄져요']]
def plaques():
    W,H=590,290
    for i,(a,b) in enumerate(BOK):
        im=Image.new('RGBA',(W,H));m=Image.new('L',(W,H));rr(ImageDraw.Draw(m),(0,0,W-1,H-1),22,fill=255);im.paste(tex(W,H,(112,48,22),5,3),(0,0),m);d=ImageDraw.Draw(im)
        rr(d,(3,3,W-4,H-4),20,outline=(226,172,70),width=6);m=Image.new('L',(W,H));rr(ImageDraw.Draw(m),(18,18,W-19,222),10,fill=255);im.paste(tex(W,H,(252,244,224),2.4,7),(0,0),m);d=ImageDraw.Draw(im)
        tx(d,(W/2,92),a,ImageFont.truetype(PT('Black'),138),(178,16,24));tx(d,(W/2,188),b,ImageFont.truetype(PT('Bold'),50),(50,22,20))
        tx(d,(W/2,252),'가족·친구에게 보내 복 나눠주세요',ImageFont.truetype(PT('Bold'),38),(255,240,205))
        shadow(im.resize((522,257),Image.LANCZOS),12,(0,8),190).save(f'{O}bok{i}.png')
if __name__=='__main__':sheep();panel();plaques()
