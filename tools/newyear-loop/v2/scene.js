// 사계절 문을 끝없이 통과하는 15초 루프. 계절 4개 = 한 바퀴라 t=DUR 화면이 t=0과 같다.
const W=1080,H=1920,DUR=15,TAU=Math.PI*2,cx=c.getContext('2d',{willReadFrequently:false});
const VX=540,VY=775,FO=1000,D=2600,R=330,GY=258,ZN=222; // 소실점, 초점, 문 간격, 문 반지름, 땅 높이, 통과 지점
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+rnd()*(b-a);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=u=>{u=clamp(u);return u*u*(3-2*u)},mod=(a,n)=>((a%n)+n)%n;
const mk=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return [k,k.getContext('2d')]};
const S=[ // 겨울 봄 여름 가을
 {n:'겨울',sky:['#0B1730','#1F3B6B','#6E9CCB','#DCEBFA'],gr:['#DDE9F7','#7E9CC8','#2A3F6B'],slab:'#8FA6CC',mt:'#7FA3CE',wall:'#E9E2D6',band:'#1F4E8C',haze:'#DCEBFA'},
 {n:'봄',sky:['#4A1747','#A33A74','#F08CA8','#FFE3DC'],gr:['#FFD9D2','#C9798C','#5A2348'],slab:'#F3B9B6',mt:'#E58FA8',wall:'#FBEFE2',band:'#C2386B',haze:'#FFE3DC'},
 {n:'여름',sky:['#062B33','#0B5A5C','#2FA58A','#D9F7B8'],gr:['#B9E79A','#2E8B62','#0A3B3A'],slab:'#DDE8B8',mt:'#3FA587',wall:'#F2F0DA',band:'#0E7A5F',haze:'#D9F7B8'},
 {n:'가을',sky:['#3A0F14','#9E2B1C','#F0802B','#FFE39A'],gr:['#FFD27A','#C4622A','#4A1A1A'],slab:'#F6C27A',mt:'#D2602C',wall:'#F8E9CC',band:'#A31E1E',haze:'#FFE39A'}];

/* ---- 하늘·땅 판 ---- */
for(const s of S){const [k,x]=mk(W,H);let g=x.createLinearGradient(0,0,0,VY);[0,.45,.82,1].forEach((p,i)=>g.addColorStop(p,s.sky[i]));x.fillStyle=g;x.fillRect(0,0,W,VY+2);
 g=x.createRadialGradient(VX,VY,0,VX,VY,620);g.addColorStop(0,s.haze);g.addColorStop(.3,s.haze+'99');g.addColorStop(1,s.haze+'00');x.fillStyle=g;x.fillRect(0,0,W,VY);
 for(let L=0;L<2;L++){x.globalAlpha=.45+.35*L;x.fillStyle=s.mt;x.beginPath();x.moveTo(0,VY);const a=rnd()*9;for(let i=0;i<=W;i+=6)x.lineTo(i,VY-62+L*26-(34-L*12)*Math.sin(i/150*(1+L*.4)+a)-16*Math.sin(i/61+a*2));x.lineTo(W,VY);x.fill()}x.globalAlpha=1;
 g=x.createLinearGradient(0,VY,0,H);g.addColorStop(0,s.gr[0]);g.addColorStop(.32,s.gr[1]);g.addColorStop(1,s.gr[2]);x.fillStyle=g;x.fillRect(0,VY,W,H-VY);s.bg=k}

/* ---- 그림 조각(바닥 중심이 기준) ---- */
const SP=520;const sprite=(fn,w=SP,h=SP*1.3)=>{const q=2,[k,x]=mk(w*q,h*q);x.scale(q,q);x.translate(w/2,h-14);fn(x);return {k,w,h}};
const blob=(x,X,Y,r,a,b)=>{const g=x.createRadialGradient(X-r*.3,Y-r*.4,r*.1,X,Y,r);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const trunk=(x,col,h)=>{x.strokeStyle=col;x.lineCap='round';x.lineJoin='round';const l=(w,...p)=>{x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);x.quadraticCurveTo(...p.slice(2));x.stroke()};
 l(34,0,0,-14,-h*.3,6,-h*.55);l(20,2,-h*.45,-60,-h*.62,-110,-h*.86);l(18,6,-h*.52,56,-h*.66,104,-h*.92);l(15,4,-h*.5,4,-h*.8,-8,-h*1.08);l(10,-70,-h*.68,-130,-h*.68,-170,-h*.62);l(10,60,-h*.7,130,-h*.72,170,-h*.66)};
const crown=(n,cols,y0,R0)=>x=>{for(let i=0;i<n;i++){const a=rnd()*TAU,d=Math.sqrt(rnd()),X=Math.cos(a)*d*205,Y=y0+Math.sin(a)*d*150,k=cols[Math.floor(rnd()*cols.length)];blob(x,X,Y,rr(.6,1.2)*R0,k[0],k[1])}};
const flower=(x,X,Y,r,p,cn)=>{x.fillStyle=p;for(let i=0;i<5;i++){const a=i*TAU/5+X;x.beginPath();x.arc(X+Math.cos(a)*r*.62,Y+Math.sin(a)*r*.62,r*.52,0,TAU);x.fill()}x.fillStyle=cn;x.beginPath();x.arc(X,Y,r*.28,0,TAU);x.fill()};
const pine=sprite(x=>{x.fillStyle='#33243a';x.fillRect(-16,-90,32,92);for(let i=0;i<5;i++){const w=205-i*36,y=-60-i*100;const g=x.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#173a5a');g.addColorStop(1,'#2c6a86');x.fillStyle=g;x.beginPath();x.moveTo(-w,y);x.quadraticCurveTo(0,y+40,w,y);x.quadraticCurveTo(w*.3,y-60,0,y-170);x.quadraticCurveTo(-w*.3,y-60,-w,y);x.fill();x.fillStyle='#F4FAFF';x.beginPath();x.moveTo(-w*.72,y-38);x.quadraticCurveTo(-w*.2,y-90,0,y-172);x.quadraticCurveTo(w*.2,y-90,w*.72,y-38);x.quadraticCurveTo(w*.42,y-70,w*.2,y-34);x.quadraticCurveTo(-w*.05,y-74,-w*.3,y-36);x.quadraticCurveTo(-w*.5,y-66,-w*.72,y-38);x.fill()}});
const plum=sprite(x=>{trunk(x,'#4b2233',430);crown(46,[['#FFF1F3','#F7A8BE'],['#FFD3DE','#EE7FA2'],['#FFFFFF','#F9BCCB']],-440,52)(x);for(let i=0;i<70;i++){const a=rnd()*TAU,d=Math.sqrt(rnd());flower(x,Math.cos(a)*d*220,-440+Math.sin(a)*d*165,rr(9,17),'#FFF6F7','#E2557F')}});
const green=sprite(x=>{trunk(x,'#2e3a22',400);crown(52,[['#B8EE8C','#2F9B5E'],['#8ADF86','#1B7A55'],['#E0FBA6','#57B563']],-430,62)(x)});
const maple=sprite(x=>{trunk(x,'#3b1a14',430);crown(56,[['#FFC04A','#E2571E'],['#FF8A3C','#C42A1C'],['#FFE07A','#F08A1F']],-440,56)(x)});
const persim=sprite(x=>{trunk(x,'#3b1a14',470);crown(16,[['#F7B23E','#C7631E']],-460,40)(x);for(let i=0;i<30;i++){const a=rnd()*TAU,d=Math.sqrt(rnd()),X=Math.cos(a)*d*205,Y=-440+Math.sin(a)*d*150;blob(x,X,Y,20,'#FFC46B','#EE5A12');x.fillStyle='#4d6b22';x.fillRect(X-7,Y-21,14,5)}});
const lotus=sprite(x=>{x.strokeStyle='#1d6b4c';x.lineWidth=12;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(-16,-90,0,-190);x.stroke();for(const[X,Y,w]of[[-95,-44,110],[100,-60,120]]){const g=x.createLinearGradient(0,Y-30,0,Y+30);g.addColorStop(0,'#9BE58B');g.addColorStop(1,'#1C7C57');x.fillStyle=g;x.beginPath();x.ellipse(X,Y,w,32,0,0,TAU);x.fill()}
 for(const[a,l]of[[-1.15,118],[1.15,118],[-.75,142],[.75,142],[-.36,158],[.36,158],[0,166]]){x.save();x.translate(0,-180);x.rotate(a);const g=x.createLinearGradient(0,0,0,-l);g.addColorStop(0,'#FFF3DA');g.addColorStop(.5,'#FFC2D6');g.addColorStop(1,'#EE5C94');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(-44,-l*.55,0,-l);x.quadraticCurveTo(44,-l*.55,0,0);x.fill();x.restore()}});
const hanok=sn=>sprite(x=>{x.fillStyle='#4a2622';x.fillRect(-190,-150,380,152);for(const a of[-165,-50,65]){x.fillStyle='#FFD987';x.fillRect(a,-125,100,112);x.strokeStyle='#6b3a22';x.lineWidth=5;x.strokeRect(a,-125,100,112);for(let i=1;i<4;i++){x.beginPath();x.moveTo(a+i*25,-125);x.lineTo(a+i*25,-13);x.moveTo(a,-125+i*28);x.lineTo(a+100,-125+i*28);x.stroke()}}
 x.fillStyle='#2a2433';x.beginPath();x.moveTo(-255,-178);x.quadraticCurveTo(0,-128,255,-178);x.quadraticCurveTo(190,-218,160,-280);x.quadraticCurveTo(0,-262,-160,-280);x.quadraticCurveTo(-190,-218,-255,-178);x.fill();
 x.strokeStyle=sn?'#F4FAFF':'#4d4560';x.lineWidth=sn?17:8;for(let i=-6;i<=6;i++){x.beginPath();x.moveTo(i*25,-270);x.quadraticCurveTo(i*29,-215,i*38,-158-Math.abs(i)*2.6);x.stroke()}});
const hanW=hanok(1),hanN=hanok(0);
const lamp=sprite(x=>{x.strokeStyle='#3a2018';x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(0,-330);x.quadraticCurveTo(0,-372,52,-372);x.stroke();
 const g=x.createRadialGradient(56,-270,10,56,-270,150);g.addColorStop(0,'rgba(255,224,140,.75)');g.addColorStop(1,'rgba(255,200,100,0)');x.fillStyle=g;x.fillRect(-100,-430,320,320);
 x.beginPath();x.roundRect(14,-345,84,130,30);x.save();x.clip();x.fillStyle='#E23B34';x.fillRect(0,-350,110,72);x.fillStyle='#2D62B8';x.fillRect(0,-278,110,70);const q=x.createRadialGradient(56,-280,5,56,-280,62);q.addColorStop(0,'rgba(255,244,190,.95)');q.addColorStop(1,'rgba(255,220,130,.05)');x.fillStyle=q;x.fillRect(0,-350,110,150);x.restore();x.fillStyle='#F4B41A';x.fillRect(30,-352,52,10);x.fillRect(30,-218,52,10);x.strokeStyle='#F4B41A';x.lineWidth=4;x.beginPath();x.moveTo(56,-208);x.lineTo(56,-165);x.stroke()});
const SETS=[[pine,pine,hanW],[plum,plum,hanN],[green,lotus,green],[maple,persim,maple]];
S.forEach((s,i)=>{s.ob=[];for(const sd of[-1,1]){for(let j=0;j<8;j++){const k=SETS[i][(j+(sd>0?1:0))%3];const low=k===lotus;s.ob.push({z:120+j*300+rr(0,150),x:sd*(low?rr(330,400):rr(500,860)),k,s:low?rr(.55,.75):k===hanW||k===hanN?1.05:rr(.9,1.3),f:rnd()<.5?-1:1})}
  for(let j=0;j<5;j++)s.ob.push({z:200+j*500,x:sd*300,k:lamp,s:.78,f:sd>0?-1:1})}
 s.pt=[...Array(130)].map(()=>({x:rr(-900,900),y:rr(-720,230),z:rr(60,D-40),r:rr(4,10),p:rnd()*TAU,n:1+Math.floor(rnd()*3)}));
 const gc=[['#FFFFFF','#F2F8FF','#B9CDEB'],['#FFF0F3','#FF9DBB','#F7C2CF'],['#E9F7A0','#FFFFFF','#8FD98A'],['#FFB52E','#E4421C','#FFE08A']][i];s.sp=[...Array(190)].map(()=>{const e=rnd()<.25;return {x:e?rr(-118,118):(rnd()<.5?-1:1)*rr(135,760),z:rr(0,D-20),r:rr(4,13),a:rr(.55,.95),c:gc[Math.floor(rnd()*3)]}});
 s.ob.sort((a,b)=>b.z-a.z)});
const spark=(si,X,Y,r,a,tw)=>{cx.save();cx.translate(X,Y);if(si==0){cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,r*.8,0,TAU);cx.fill()}
 else if(si==2){const g=cx.createRadialGradient(0,0,0,0,0,r*2.4);g.addColorStop(0,`rgba(255,255,190,${.55+.45*Math.sin(tw)})`);g.addColorStop(.3,'rgba(240,255,130,.45)');g.addColorStop(1,'rgba(220,255,120,0)');cx.fillStyle=g;cx.fillRect(-r*3,-r*3,r*6,r*6)}
 else{cx.rotate(a);cx.scale(1,.45+.5*Math.abs(Math.sin(tw)));cx.fillStyle=si==1?'#FFE4EA':(r*10|0)%2?'#FFC83D':'#F0501E';cx.beginPath();cx.moveTo(-r*1.5,0);cx.quadraticCurveTo(0,-r*1.5,r*1.5,0);cx.quadraticCurveTo(0,r*1.5,-r*1.5,0);cx.fill()}cx.restore()};

/* ---- 문 ---- */
function gate(si,z){const s=S[si],nx=S[(si+1)%4],k=FO/z;cx.save();cx.translate(VX,VY);cx.scale(k,k);
 const TOP=-520,hw=1500;const hole=()=>{const a=Math.asin(GY/R);cx.moveTo(Math.cos(a)*R,GY);cx.arc(0,0,R,a,Math.PI-a,true);cx.closePath()};
 const g=cx.createLinearGradient(0,TOP,0,GY);g.addColorStop(0,'#cdbfae');g.addColorStop(.25,s.wall);g.addColorStop(1,s.wall);cx.fillStyle=g;cx.beginPath();cx.rect(-hw,TOP,hw*2,GY-TOP);hole();cx.fill('evenodd');
 // 담 아래 돌
 cx.fillStyle='rgba(90,80,90,.55)';for(let i=-9;i<=9;i++){if(Math.abs(i)<3)continue;cx.beginPath();cx.roundRect(i*150-70,GY-92,138,42,14);cx.roundRect(i*150-10,GY-46,138,44,14);cx.fill()}
 // 단청 띠
 cx.save();cx.beginPath();cx.rect(-hw,-900,hw*2,900+GY);cx.clip();const ring=(r,w,c)=>{cx.strokeStyle=c;cx.lineWidth=w;const a=Math.asin(Math.min(1,GY/r));cx.beginPath();cx.arc(0,0,r,a,Math.PI-a,true);cx.stroke()};
 ring(R+34,70,nx.band);ring(R+3,10,'#F4B41A');ring(R+68,8,'#F4B41A');
 for(let i=0;i<30;i++){const a=i*TAU/30;const X=Math.cos(a)*(R+35),Y=Math.sin(a)*(R+35);if(Y>GY-14)continue;cx.fillStyle=i%2?'#FFF6E4':'#F7C64A';cx.beginPath();cx.arc(X,Y,i%2?15:11,0,TAU);cx.fill();cx.fillStyle=i%2?'#D9352B':nx.band;cx.beginPath();cx.arc(X,Y,i%2?8:5,0,TAU);cx.fill()}
 cx.restore();
 // 기와
 cx.fillStyle='#2b2635';cx.beginPath();cx.moveTo(-hw-60,TOP+34);cx.lineTo(hw+60,TOP+34);cx.lineTo(hw,TOP-110);cx.lineTo(-hw,TOP-110);cx.fill();
 for(let i=-26;i<=26;i++){const X=i*56;cx.fillStyle=si==0?'#EAF3FC':'#4b4459';cx.beginPath();cx.roundRect(X-15,TOP-106,30,128,15);cx.fill();cx.fillStyle='#F0DDB8';cx.beginPath();cx.arc(X,TOP+30,17,0,TAU);cx.fill();cx.fillStyle='#8a5a2a';cx.beginPath();cx.arc(X,TOP+30,8,0,TAU);cx.fill()}
 cx.fillStyle=si==0?'#fff':'#1d1926';cx.fillRect(-hw,TOP-128,hw*2,30);
 // 현판
 cx.fillStyle='#F4B41A';cx.beginPath();cx.roundRect(-112,-498,224,104,10);cx.fill();cx.fillStyle='#1c2230';cx.beginPath();cx.roundRect(-103,-489,206,86,6);cx.fill();cx.fillStyle='#FFE9A8';cx.font='72px Gs';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(nx.n,0,-444);
 cx.restore()}

/* ---- 계절 한 칸(문 너머는 다시 다음 계절) ---- */
function season(si,zg,dep,t,u){const s=S[si],z0=zg-D;cx.drawImage(s.bg,0,0);
 const slab=(a,b)=>{a=Math.max(a,110);if(b<=a)return;const y1=VY+GY*FO/a,y2=VY+GY*FO/b,w1=118*FO/a,w2=118*FO/b;cx.beginPath();cx.moveTo(VX-w1,y1);cx.lineTo(VX+w1,y1);cx.lineTo(VX+w2,y2);cx.lineTo(VX-w2,y2);cx.fill()};
 cx.fillStyle=s.slab;for(let j=0;j<13;j++){const a=z0+j*200;cx.globalAlpha=.6;slab(a+14,Math.min(zg,a+186))}for(const q of s.sp){const z=z0+q.z;if(z<130||z>zg-20||dep>1)continue;const k=FO/z,Y=VY+GY*k;if(Y>H+80)continue;cx.globalAlpha=q.a;cx.fillStyle=q.c;cx.beginPath();cx.ellipse(VX+q.x*k,Y,q.r*k,q.r*k*k*.16+q.r*k*.1,0,0,TAU);cx.fill()}cx.globalAlpha=1;
 const r=R*FO/zg;
 if(zg<9000){cx.save();cx.beginPath();cx.arc(VX,VY,r,0,TAU);cx.clip();cx.beginPath();cx.rect(0,0,W,VY+GY*FO/zg);cx.clip();
  if(dep<3)season((si+1)%4,zg+D,dep+1,t,u);else{cx.fillStyle=S[(si+1)%4].haze;cx.fillRect(0,0,W,H)}cx.restore();gate(si,zg)}
 const items=[];for(const o of s.ob){const z=z0+o.z;if(z>130&&z<zg-10)items.push([z,o,0])}
 if(dep<2)for(const o of s.pt){const z=z0+o.z;if(z>90&&z<zg-5)items.push([z,o,1])}
 items.sort((a,b)=>b[0]-a[0]);
 for(const[z,o,p]of items){const k=FO/z;if(p){const sw=Math.sin(TAU*o.n*2*u+o.p),X=VX+(o.x+46*sw)*k,Y=VY+(o.y+30*Math.cos(TAU*o.n*u+o.p))*k,q=o.r*k;if(X<-60||X>W+60||Y<-60||Y>H+60)continue;cx.globalAlpha=.9*clamp((z-90)/140);spark(si,X,Y,Math.min(q,44),o.p+TAU*o.n*u,TAU*o.n*3*u+o.p)}
  else{const X=VX+o.x*k,Y=VY+GY*k,w=o.k.w*o.s*k,h=o.k.h*o.s*k;if(X+w/2<0||X-w/2>W)continue;cx.globalAlpha=clamp((z-130)/110);cx.save();cx.translate(X,Y);cx.scale(o.f,1);cx.drawImage(o.k.k,-w/2,-h+14*o.s*k,w,h);cx.restore()}}
 cx.globalAlpha=1}

/* ---- 구름 탄 붉은 양과 복 글자판 ---- */
const BOK=[['재물복','지갑이 두둑해져요'],['건강복','몸이 가뿐해져요'],['가족복','집안이 화목해져요'],['사람복','귀인을 만나요'],['사업복','하는 일이 술술 풀려요'],['웃음복','웃을 일이 많아져요'],['먹을복','맛난 것이 따라와요'],['문서복','좋은 계약이 들어와요'],['횡재복','뜻밖의 돈이 들어와요'],['소원복','바라던 일이 이뤄져요']];
const SLOT=.1,ORD=[];{const n=DUR/SLOT;for(let b=0;b<n/10;b++){let p;do{p=[...BOK.keys()];for(let i=9;i>0;i--){const j=Math.floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]]}}while((ORD.length&&p[0]==ORD[ORD.length-1])||(b==n/10-1&&p[9]==ORD[0]));ORD.push(...p)}}
window.ORD=ORD;
function cloud(y,u){const P=[[-316,22,58],[-236,2,80],[-120,14,92],[0,20,98],[120,14,92],[236,2,80],[316,22,58]];
 for(const[c1,dy,g]of[['#E79A1E',16,0],['#FFE7A6',0,0],['#FFF8E2',-12,-14]]){cx.fillStyle=c1;cx.beginPath();P.forEach(([a,b,r],i)=>{const q=r+g+5*Math.sin(TAU*12*u+i*1.7);cx.moveTo(a+q,y+b+dy);cx.arc(a,y+b+dy,q,0,TAU)});cx.fill()}
 cx.fillStyle='#7A2A12';cx.font='800 45px Pt';cx.textAlign='center';cx.textBaseline='alphabetic';cx.fillText('가족·친구에게 보내 복 나눠주세요',0,y+48)}
function sheep(t,u,kick){const bob=Math.sin(TAU*16*u)*9-kick*26,tilt=Math.sin(TAU*8*u)*.022;
 cx.save();cx.translate(540,1120+bob);cx.rotate(tilt);
 cx.fillStyle='rgba(20,10,30,.22)';cx.beginPath();cx.ellipse(0,205-bob*.6,300,26,0,0,TAU);cx.fill();
 // 몸 털
 const PF=[[-205,10,70],[-180,-70,72],[-110,-120,74],[0,-130,80],[110,-120,74],[180,-70,72],[205,10,70],[170,70,70],[-170,70,70],[0,40,150]];
 const g=cx.createLinearGradient(0,-210,0,130);g.addColorStop(0,'#F25A44');g.addColorStop(.5,'#CF2A22');g.addColorStop(1,'#8C121C');cx.fillStyle=g;cx.beginPath();PF.forEach(([a,b,r],i)=>{const q=r+3*Math.sin(TAU*16*u+i);cx.moveTo(a+q,b);cx.arc(a,b,q,0,TAU)});cx.fill();
 cx.strokeStyle='rgba(255,196,150,.5)';cx.lineWidth=7;cx.lineCap='round';for(const[a,b]of[[-196,-62],[-208,6],[196,-62],[208,6],[-140,-126],[140,-126]]){cx.beginPath();cx.arc(a,b,20,.3,Math.PI+1);cx.stroke()}
 cloud(150,u);
 // 머리
 const hy=-178-kick*10+4*Math.sin(TAU*16*u+.8),ear=.16*Math.sin(TAU*16*u+1)-kick*.35;cx.save();cx.translate(0,hy);
 for(const d of[-1,1]){cx.save();cx.scale(d,1);cx.translate(68,-8);cx.rotate(.22+ear);cx.fillStyle='#F3CDAE';cx.beginPath();cx.ellipse(44,0,52,24,0,0,TAU);cx.fill();cx.fillStyle='#EE9C93';cx.beginPath();cx.ellipse(48,2,34,12,0,0,TAU);cx.fill();cx.restore()}
 cx.fillStyle='#FDEBD6';cx.beginPath();cx.ellipse(0,14,86,84,0,0,TAU);cx.fill();
 cx.fillStyle='#E5453A';cx.beginPath();for(const[a,b,r]of[[-62,-46,32],[-32,-70,36],[8,-78,38],[44,-64,34],[66,-40,28],[0,-46,36]]){cx.moveTo(a+r,b);cx.arc(a,b,r,0,TAU)}cx.fill();cx.strokeStyle='rgba(255,200,160,.6)';cx.lineWidth=6;for(const[a,b]of[[-30,-68],[14,-76],[50,-54]]){cx.beginPath();cx.arc(a,b,15,.3,Math.PI+1);cx.stroke()}
 const bl=kick>.55||[1.1,6.9,10.2].some(b=>Math.abs(t-b)<.08);for(const d of[-1,1]){if(bl){cx.strokeStyle='#3a1218';cx.lineWidth=8;cx.beginPath();cx.arc(d*36,20,14,Math.PI*1.1,Math.PI*1.9);cx.stroke()}else{cx.fillStyle='#3a1218';cx.beginPath();cx.ellipse(d*36,14,11.5,15,0,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(d*36+4,8,4.8,0,TAU);cx.fill()}cx.fillStyle='rgba(240,110,95,.5)';cx.beginPath();cx.ellipse(d*56,42,17,11,0,0,TAU);cx.fill()}
 cx.fillStyle='#C4504A';cx.beginPath();cx.ellipse(0,38,10,7,0,0,TAU);cx.fill();cx.strokeStyle='#7a2a2a';cx.lineWidth=5;cx.beginPath();cx.arc(-11,50,11,.15,Math.PI-.15);cx.stroke();cx.beginPath();cx.arc(11,50,11,.15,Math.PI-.15);cx.stroke();cx.restore();
 // 글자판
 cx.shadowColor='rgba(60,10,10,.45)';cx.shadowBlur=24;cx.shadowOffsetY=10;cx.fillStyle='#F4B41A';cx.beginPath();cx.roundRect(-268,-96,536,222,30);cx.fill();cx.shadowColor='transparent';
 cx.fillStyle='#FFFaf0';cx.beginPath();cx.roundRect(-256,-84,512,198,22);cx.fill();
 const w=BOK[ORD[Math.floor(t/SLOT+1e-6)%ORD.length]];cx.textAlign='center';cx.textBaseline='alphabetic';cx.fillStyle='#B3141B';cx.font='900 128px Pt';cx.fillText(w[0],0,36);cx.fillStyle='#3a1b1b';cx.font='700 46px Pt';cx.fillText(w[1],0,92);
 // 앞발
 for(const d of[-1,1]){cx.fillStyle='#FDEBD6';cx.beginPath();cx.ellipse(d*196,-92,34,26,0,0,TAU);cx.fill();cx.fillStyle='#6B1620';cx.beginPath();cx.ellipse(d*196,-76,30,17,0,0,TAU);cx.fill()}
 cx.restore()}

/* ---- 고정 글 ---- */
function outl(s,y,size,font,fill,lw){cx.font=`${font=='Pt'?'900 ':''}${size}px ${font}`;cx.textAlign='center';cx.textBaseline='alphabetic';cx.lineJoin='round';cx.strokeStyle='rgba(24,8,20,.92)';cx.lineWidth=lw;cx.shadowColor='rgba(0,0,0,.5)';cx.shadowBlur=20;cx.shadowOffsetY=6;cx.strokeText(s,540,y);cx.shadowColor='transparent';cx.fillStyle=fill;cx.fillText(s,540,y)}
function text(u){cx.save();cx.font='66px Gs';const s='2027 새해 복 많이 받으세요',w=Math.min(770,cx.measureText(s).width+64);cx.shadowColor='rgba(0,0,0,.4)';cx.shadowBlur=18;cx.fillStyle='#B3201F';cx.beginPath();cx.roundRect(540-w/2,290,w,98,12);cx.fill();cx.shadowColor='transparent';cx.strokeStyle='#F7CF74';cx.lineWidth=3;cx.beginPath();cx.roundRect(540-w/2+7,297,w-14,84,8);cx.stroke();cx.fillStyle='#FFF6E4';cx.textAlign='center';cx.textBaseline='alphabetic';cx.fillText(s,540,362,w-50);
 const p=1+.022*Math.sin(TAU*16*u);cx.translate(540,520);cx.scale(p,p);cx.translate(-540,-520);outl('화면을 눌러 멈춰보세요',490,76,'Pt','#FFFFFF',18);outl('멈춘 복이 올해 내 복!',590,84,'Pt','#FFD83D',20);cx.restore()}

window.frame=t=>{t=mod(t,DUR);const u=t/DUR,w=u*4+.5;const i=Math.floor(w),p=w-i,e=p-.055*Math.sin(TAU*p)*-1; // 문을 지날 때 빨라짐
 cx.globalAlpha=1;cx.shadowColor='transparent';const zg=ZN+D*(1-(p+.05*Math.sin(TAU*p)));
 season(i%4,zg,0,t,u);
 const near=Math.min(p,1-p),kick=p<.5?Math.pow(1-clamp(p/.2),2):sm((p-.86)/.14);
 // 통과 순간 속도선
 const f=Math.pow(clamp(1-near/.13),1.5);if(f>0){cx.save();cx.translate(VX,VY);cx.globalAlpha=f*.55;cx.fillStyle='#FFF6D8';for(let k=0;k<44;k++){const a=k*TAU/44+Math.sin(k*7.3)*.06,r0=430+150*Math.sin(k*3.1);cx.beginPath();cx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);cx.lineTo(Math.cos(a-.008)*1500,Math.sin(a-.008)*1500);cx.lineTo(Math.cos(a+.008)*1500,Math.sin(a+.008)*1500);cx.fill()}cx.restore();cx.globalAlpha=1}
 sheep(t,u,kick);text(u);
};
(async()=>{for(const[n,u]of[['Gs','/node_modules/@noonnu/chosun-gs/fonts/chosungs-normal.woff'],['Pt','/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2']]){const f=new FontFace(n,`url(${u})`,n=='Pt'?{weight:'45 920'}:{});await f.load();document.fonts.add(f)}frame(0);window.ready=1})();
