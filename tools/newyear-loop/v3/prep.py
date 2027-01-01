# 사진(out/v3/photos/번호.jpg) → 입체 지도, 붉은 양, 글자판
import cv2,numpy as np,sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');O=R+'/out/v3/';P=O+'photos/'
GS=O+'gs.ttf';PT=lambda w:f'{R}/node_modules/pretendard/dist/public/static/Pretendard-{w}.otf'
def sheep():
    im=cv2.imread(P+'32367319.jpg');a=cv2.imread(P+'32367319_a.png',0)
    im=cv2.resize(im,(1200,1800),interpolation=cv2.INTER_AREA);a=cv2.resize(a,(1200,1800),interpolation=cv2.INTER_AREA).astype('f')/255;im=cv2.copyMakeBorder(im,0,0,0,260,cv2.BORDER_REPLICATE);a=cv2.copyMakeBorder(a,0,0,0,260,cv2.BORDER_CONSTANT)
    D=lambda p:np.array([(200+.9*(x-1000),150+.9*y) for x,y in p],'f').astype('i4')
    head=D([(1470,235),(1420,262),(1370,300),(1320,312),(1240,312),(1160,322),(1100,355),(1080,390),(1095,420),(1140,437),(1240,440),(1300,425),(1318,440),(1325,500),(1345,640),(1400,700),(1420,740),(1470,785),(1510,790),(1560,775),(1600,710),(1640,640),(1660,520),(1670,430),(1690,418),(1740,440),(1830,434),(1900,405),(1925,385),(1905,340),(1850,310),(1790,302),(1690,320),(1630,280),(1560,245),(1510,232)])
    # 귀표 지우기
    t=np.zeros(a.shape,'u1')
    for q in([(1195,375),(1260,370),(1262,436),(1195,438)],[(1722,352),(1765,352),(1842,436),(1838,458),(1738,462)],[(1128,428),(1162,428),(1162,455),(1128,455)]):cv2.fillPoly(t,[D(q)],255)
    im=cv2.inpaint(im,cv2.dilate(t,np.ones((5,5))),9,cv2.INPAINT_TELEA)
    hm=np.zeros(a.shape,'u1');cv2.fillPoly(hm,[head],255);hm=cv2.GaussianBlur(hm,(0,0),3.2).astype('f')/255
    cx=654;im=im.astype('f');yy,xx=np.mgrid[:1800,:1460].astype('f')
    mir=cv2.remap(im,2*cx-xx,yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);ma=cv2.remap(a,2*cx-xx,yy,cv2.INTER_LINEAR)
    w=((xx>cx)&~((yy<455)&(xx<905))).astype('f');w=cv2.GaussianBlur(w,(0,0),7)*(1-hm)
    im=im*(1-w[...,None])+mir*w[...,None];a=a*(1-w)+ma*w;a=np.maximum(a,hm*.0+a)
    g=cv2.cvtColor(im.clip(0,255).astype('u1'),cv2.COLOR_BGR2GRAY);g=cv2.createCLAHE(2.6,(10,14)).apply(g).astype('f')/255
    lum=(g*1.06).clip(0,1)
    xs=[0,.22,.45,.68,.88,1];C=[(14,3,4),(70,8,12),(142,20,24),(190,44,38),(226,104,84),(250,198,176)]
    red=np.stack([np.interp(lum,xs,[c[k] for c in C]) for k in(2,1,0)],-1)
    hd=im*np.array([.97,1.0,1.05]);hd=(hd-128)*1.04+142
    for X,Y,r in((1393,432,26),(1385,520,30),(1632,440,26),(1636,500,26)):
        x,y=D([(X,Y)])[0];q=np.exp(-((xx-x)**2+(yy-y)**2)/(2*(r*.62)**2))[...,None]*.62;hd=hd*(1-q)+np.array([196,200,210])*q
    leg=(((yy-1600)/40).clip(0,1)*(abs(xx-cx)<150))[...,None]
    red=red*(1-leg)+im*np.array([.8,.85,.95])*leg;out=red*(1-hm[...,None])+hd*hm[...,None]
    a=((a-.12)/.8).clip(0,1);s=.5
    o=np.dstack([out.clip(0,255),a*255]).astype('u1');o=cv2.resize(o,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+'sheep.png',o);print('sheep',o.shape)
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
