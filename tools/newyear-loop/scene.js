// 모든 움직임은 한 바퀴(DUR초) 안에 정수 번 반복된다 → t=DUR 화면이 t=0 화면과 정확히 같다.
const W=1080,H=1920,DUR=15,TAU=Math.PI*2,cx=c.getContext('2d');
const GS='Gs',PT='Pt';
const C={cream:'#FAF6EC',gold:'#F4B41A',red:'#B3201F',navy:'#0E1A2B'};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=u=>{u=clamp(u);return u*u*(3-2*u)},out=u=>1-Math.pow(1-clamp(u),3);
const mk=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return [k,k.getContext('2d')]};
// 주기 P인 능선
const ridge=(P,terms)=>x=>terms.reduce((s,[n,a,p])=>s+a*Math.sin(TAU*n*x/P+p),0);
const SUN={x:540,y:1030,r:262};

/* ---------- 정지 하늘 ---------- */
const [sky,sx]=mk(W,H);
{const g=sx.createLinearGradient(0,0,0,1330);
 [[0,'#0E1A2B'],[.28,'#1B2340'],[.48,'#46294C'],[.64,'#8E3A45'],[.78,'#D4683F'],[.9,'#F2A54A'],[1,'#F9D48A']].forEach(a=>g.addColorStop(...a));
 sx.fillStyle=g;sx.fillRect(0,0,W,H);
 const h=sx.createRadialGradient(SUN.x,SUN.y,SUN.r*.8,SUN.x,SUN.y,760);h.addColorStop(0,'rgba(255,196,96,.62)');h.addColorStop(.4,'rgba(255,140,70,.22)');h.addColorStop(1,'rgba(255,120,60,0)');sx.fillStyle=h;sx.fillRect(0,0,W,H);}
const stars=[...Array(70)].map(()=>({x:rnd()*W,y:rnd()*560,r:.8+rnd()*1.7,n:2+Math.floor(rnd()*4),p:rnd()*TAU}));

/* ---------- 산·언덕 층 (주기 P짜리 그림을 이어 붙임) ---------- */
function layer(P,base,terms,top,bot,deco){const f=ridge(P,terms),[k,x]=mk(P,H);
 const draw=()=>{const g=x.createLinearGradient(0,base-90,0,base+330);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.beginPath();x.moveTo(0,H);for(let i=0;i<=P;i+=3)x.lineTo(i,base+f(i));x.lineTo(P,H);x.fill()};
 if(deco)for(const o of[-P,0,P]){x.save();x.translate(o,0);deco(x,u=>base+f(u));x.restore()}
 draw();return {k,P,f,base}}
const blit=(L,off)=>{let x=-(((off%L.P)+L.P)%L.P);for(;x<W;x+=L.P)cx.drawImage(L.k,x,0)};
function pine(x,X,Y,s,col,snow){x.save();x.translate(X,Y+6);x.scale(s,s);x.fillStyle='#1a1422';x.fillRect(-4,-22,8,26);
 for(let i=0;i<4;i++){const w=46-i*9,y=-16-i*27;x.fillStyle=col;x.beginPath();x.moveTo(-w,y);x.quadraticCurveTo(0,y+9,w,y);x.quadraticCurveTo(w*.3,y-18,0,y-48);x.quadraticCurveTo(-w*.3,y-18,-w,y);x.fill();
  x.fillStyle=snow;x.beginPath();x.moveTo(-w*.62,y-13);x.quadraticCurveTo(-w*.2,y-26,0,y-48);x.quadraticCurveTo(w*.2,y-26,w*.62,y-13);x.quadraticCurveTo(w*.3,y-19,w*.1,y-12);x.quadraticCurveTo(-w*.2,y-20,-w*.62,y-13);x.fill()}x.restore()}
function hanok(x,X,Y,s){x.save();x.translate(X,Y+12);x.scale(s,s);
 x.fillStyle='#2b1a26';x.fillRect(-78,-52,156,60);
 x.fillStyle='#FFD27A';for(const a of[-58,-18,22]){x.fillRect(a,-42,34,34)}
 x.strokeStyle='#5b3324';x.lineWidth=2.4;for(const a of[-58,-18,22]){x.strokeRect(a,-42,34,34);x.beginPath();x.moveTo(a+11,-42);x.lineTo(a+11,-8);x.moveTo(a+23,-42);x.lineTo(a+23,-8);x.moveTo(a,-25);x.lineTo(a+34,-25);x.stroke()}
 x.fillStyle='#1f1624';x.beginPath();x.moveTo(-112,-58);x.quadraticCurveTo(-60,-46,0,-46);x.quadraticCurveTo(60,-46,112,-58);x.quadraticCurveTo(82,-78,66,-104);x.lineTo(-66,-104);x.quadraticCurveTo(-82,-78,-112,-58);x.fill();
 x.fillStyle='#F3DCCB';x.beginPath();x.moveTo(-104,-63);x.quadraticCurveTo(-82,-82,-68,-108);x.quadraticCurveTo(0,-99,68,-108);x.quadraticCurveTo(82,-82,104,-63);x.quadraticCurveTo(50,-73,0,-71);x.quadraticCurveTo(-50,-73,-104,-63);x.fill();x.restore()}
const L1=layer(1080,1120,[[1,34,.4],[2,40,2.1],[5,13,1],[9,5,3]],'#A94A4C','#F0A860');
const L2=layer(1080,1195,[[1,26,3.4],[3,26,.3],[7,7,2]],'#7C3347','#D9784F');
const L3=layer(1200,1255,[[1,16,1],[2,14,4]],'#F0B98F','#8d4450',(x,y)=>{
 for(const[a,s]of[[90,.62],[140,.8],[196,.56],[700,.7],[748,.9],[805,.6],[1090,.66]])pine(x,a,y(a),s*1.15,'#4a2438','#F6CFA9');
 for(const[a,s]of[[395,.92],[545,.72],[940,.78]])hanok(x,a,y(a),s)});
const G=layer(2160,1400,[[1,20,0],[2,13,1.3],[5,3,2]],'#FFF3DF','#8A93B4');
{ // 눈 언덕에 결과 반짝임
 const x=G.k.getContext('2d');x.globalCompositeOperation='source-atop';
 for(let i=0;i<46;i++){const a=rnd()*2160,y=1440+rnd()*400,w=120+rnd()*260;for(const o of[-2160,0,2160]){const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(90,105,150,.16)');g.addColorStop(1,'rgba(90,105,150,0)');x.save();x.translate(a+o,y);x.scale(w,13);x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()}}
 x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<420;i++){const a=rnd()*2160,y=G.base+G.f(a)+12+rnd()*400;x.beginPath();x.arc(a,y,.8+rnd()*1.3,0,TAU);x.fill()}
 x.globalCompositeOperation='source-over'}
const F=layer(3240,1700,[[1,30,2],[3,22,.5],[7,5,1]],'#56618A','#0E1A2B',(x,y)=>{
 for(const[a,s]of[[140,2.1],[260,1.6],[1180,1.8],[1320,2.5],[1450,1.5],[2280,2.2],[2410,1.6],[2900,1.9]])pine(x,a,y(a)+10,s,'#16223a','#8C9AC0')});

/* ---------- 양 ---------- */
const CYC=18,V=2160/DUR; // 걸음 수, 땅 속도
function leg(hx,hy,ph,dir,col,tuck){ // ph 0..1, 디딤 60%
 const st=.6,sw=V*DUR/CYC*st;let fx,fy;ph=((ph%1)+1)%1;
 if(ph<st){fx=sw/2-sw*ph/st;fy=0}else{const u=(ph-st)/(1-st);fx=-sw/2+sw*sm(u);fy=-20*Math.sin(Math.PI*u)}
 fx=fx*(1-tuck)+dir*34*tuck;fy=fy*(1-tuck)-26*tuck;
 const len=Math.abs(hy),dx=fx,dy=fy-hy,d=Math.hypot(dx,dy),l=Math.max(len*.54,d/2+.1),k=Math.sqrt(l*l-d*d/4);
 const kx=hx+dx/2+dy/d*k*.7,ky=hy+dy/2-dx/d*k*.7;
 cx.strokeStyle=col;cx.lineCap='round';cx.lineJoin='round';cx.lineWidth=13;cx.beginPath();cx.moveTo(hx,hy);cx.lineTo(kx,ky);cx.lineTo(hx+fx,fy-5);cx.stroke();
 cx.fillStyle='#1d141c';cx.beginPath();cx.ellipse(hx+fx+2,fy-4,9,6,0,0,TAU);cx.fill()}
const PUFF=[[-74,-6,35],[-58,-38,34],[-22,-54,37],[20,-54,36],[56,-38,34],[74,-4,33],[54,26,33],[16,36,35],[-24,36,35],[-58,24,33]];
function sheep(X,Y,s,pal,ph,hop,rot,t,n){cx.save();cx.translate(X,Y-hop*s);cx.rotate(rot);cx.scale(s,s);
 const tk=sm(hop/40),bob=Math.sin(TAU*2*ph)*3*(1-tk);
 leg(-42,-66,ph+.5,-1,pal.leg2,tk);leg(40,-66,ph+.0,1,pal.leg2,tk);
 leg(-54,-66,ph+.0,-1,pal.leg,tk);leg(52,-66,ph+.5,1,pal.leg,tk);
 cx.translate(0,-112+bob);
 // 꼬리
 cx.fillStyle=pal.mid;cx.save();cx.translate(-100,-8);cx.rotate(.25*Math.sin(TAU*ph));cx.beginPath();cx.ellipse(-4,8,17,23,.5,0,TAU);cx.fill();cx.restore();
 const body=()=>{cx.beginPath();cx.ellipse(0,-8,84,50,0,0,TAU);for(const[a,b,r]of PUFF){cx.moveTo(a+r,b);cx.arc(a,b,r,0,TAU)}};
 const g=cx.createLinearGradient(0,-92,0,72);g.addColorStop(0,pal.hi);g.addColorStop(.45,pal.mid);g.addColorStop(1,pal.lo);cx.fillStyle=g;body();cx.fill();
 cx.save();body();cx.clip();cx.strokeStyle=pal.curl;cx.lineWidth=5;cx.lineCap='round';
 for(const[a,b,q]of[[-52,-30,0],[-16,-46,.4],[24,-40,-.2],[-66,8,.3],[-28,-4,0],[12,0,.5],[48,-8,.1],[-44,34,.2],[0,38,-.2],[38,30,.3]]){cx.beginPath();cx.arc(a,b,13,q+.3,q+Math.PI+.9);cx.stroke()}cx.restore();
 // 머리
 cx.translate(92,-44+Math.sin(TAU*2*ph+1)*2.5*(1-tk));cx.rotate(-.12*tk+.03*Math.sin(TAU*ph));
 cx.fillStyle=pal.face2;cx.save();cx.translate(-20,-8);cx.rotate(2.75+.12*Math.sin(TAU*ph));cx.beginPath();cx.ellipse(20,0,25,11,0,0,TAU);cx.fill();cx.restore();
 cx.fillStyle=pal.face;cx.beginPath();cx.moveTo(-26,-26);cx.bezierCurveTo(0,-46,26,-30,40,-2);cx.bezierCurveTo(54,16,46,33,26,32);cx.bezierCurveTo(2,32,-26,22,-30,0);cx.closePath();cx.fill();
 cx.fillStyle=pal.hi;for(const[a,b,r]of[[-22,-28,17],[-4,-37,16],[13,-32,12]]){cx.beginPath();cx.arc(a,b,r,0,TAU);cx.fill()}
 const bl=[2.3,6.4,9.1,13.2].some(b=>Math.abs(((t+n*1.7)%DUR)-b)<.07);
 if(bl||tk>.6){cx.strokeStyle=pal.eye;cx.lineWidth=4;cx.beginPath();cx.arc(13,0,6,Math.PI*1.1,Math.PI*1.9);cx.stroke()}else{cx.fillStyle=pal.eye;cx.beginPath();cx.ellipse(13,-4,5.5,7,0,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(15,-7,2.1,0,TAU);cx.fill()}
 cx.strokeStyle=pal.eye;cx.lineWidth=3;cx.beginPath();cx.arc(33,14,9,.5,1.9);cx.stroke();
 cx.fillStyle=pal.ck;cx.beginPath();cx.ellipse(8,13,8,5,0,0,TAU);cx.fill();
 if(pal.bell){cx.fillStyle=C.gold;cx.beginPath();cx.arc(-10,42,11,0,TAU);cx.fill();cx.fillStyle='#7a4a06';cx.beginPath();cx.arc(-10,46,3,0,TAU);cx.fill()}
 cx.restore()}
const CR={hi:'#FFF9EC',mid:'#F7E3C8',lo:'#C9A29A',curl:'rgba(176,128,112,.38)',face:'#4A3238',face2:'#382530',leg:'#4A3238',leg2:'#33222b',eye:'#fff6e6',ck:'rgba(240,140,120,.45)'};
const RD={hi:'#E8483A',mid:'#C4241F',lo:'#7D0F1B',curl:'rgba(255,190,140,.42)',face:'#FBE6CF',face2:'#E3B99B',leg:'#6B1620',leg2:'#4c0e18',eye:'#3a1218',ck:'rgba(232,90,70,.5)',bell:1};
const HOPS=[5.25,6.75,8.25,11.28],HD=.72,HH=118;
const FL=[{x:128,s:.74,p:.2},{x:300,s:.5,p:.65},{x:812,s:.78,p:.45},{x:985,s:.52,p:.1}];
const RX=545;

/* ---------- 글 ---------- */
function line(txt,y,size,font,fill,a,t0,t,tOut,ls=0){ // 글자마다 차례로 떠오름. t0=null이면 계속 표시
 cx.font=`${font==PT?'800 ':''}${size}px ${font}`;cx.textBaseline='alphabetic';cx.textAlign='left';
 const ch=[...txt],w=ch.map(k=>cx.measureText(k).width+ls),tot=w.reduce((s,v)=>s+v,0)-ls;let x=540-tot/2;
 ch.forEach((k,i)=>{const u=t0==null?1:out((t-t0-i*.055)/.5),o=tOut==null?1:1-sm((t-tOut)/.45),al=u*o*a;
  if(al>.003){cx.save();cx.globalAlpha=al;cx.translate(x,y+(1-u)*34-(1-o)*22);cx.shadowColor='rgba(14,16,36,.75)';cx.shadowBlur=26;cx.shadowOffsetY=5;cx.fillStyle=fill;cx.fillText(k,0,0);cx.shadowBlur=6;cx.fillText(k,0,0);cx.restore()}x+=w[i]})}
const gold=(y,s)=>{const g=cx.createLinearGradient(0,-s*.85,0,s*.1);g.addColorStop(0,'#FFE9A8');g.addColorStop(.55,'#F4B41A');g.addColorStop(1,'#E08A12');return g};
function greet(t,t0,tOut){line('새해 복',560,174,GS,C.cream,1,t0,t,tOut,4);line('많이 받으세요',724,134,GS,gold(0,134),1,t0==null?null:t0+.3,t,tOut)}
function badge(){cx.save();cx.font=`800 46px ${PT}`;const s='2027년 붉은 양의 해',w=cx.measureText(s).width+60;cx.shadowColor='rgba(0,0,0,.35)';cx.shadowBlur=18;cx.shadowOffsetY=4;cx.fillStyle=C.red;cx.beginPath();cx.roundRect(540-w/2,300,w,78,10);cx.fill();cx.shadowColor='transparent';cx.strokeStyle='rgba(255,226,170,.65)';cx.lineWidth=2;cx.beginPath();cx.roundRect(540-w/2+6,306,w-12,66,6);cx.stroke();cx.fillStyle=C.cream;cx.textAlign='center';cx.textBaseline='alphabetic';cx.fillText(s,540,355);cx.restore()}

/* ---------- 눈·금가루·학 ---------- */
const snow=[...Array(95)].map(()=>({x:rnd()*1180,y:rnd(),r:1.6+rnd()*3.6,n:1+Math.floor(rnd()*3),m:1+Math.floor(rnd()*3),p:rnd()*TAU,a:.35+rnd()*.5}));
const burst=[...Array(64)].map((_,i)=>({a:rnd()*TAU,v:220+rnd()*430,r:2.5+rnd()*5,s:rnd()*TAU,l:1.1+rnd()*1.1}));
function crane(X,Y,s,f){cx.save();cx.translate(X,Y);cx.scale(s,s);const w=Math.sin(f);cx.strokeStyle='#5A1F33';cx.fillStyle='#5A1F33';cx.lineCap='round';cx.lineWidth=3.5;
 cx.beginPath();cx.moveTo(8,0);cx.quadraticCurveTo(28,-2,46,-9);cx.stroke();cx.lineWidth=2;cx.beginPath();cx.moveTo(-14,1);cx.lineTo(-44,5);cx.stroke();
 cx.fillStyle='#C4241F';cx.beginPath();cx.arc(46,-11,2.6,0,TAU);cx.fill();cx.fillStyle='#5A1F33';cx.beginPath();cx.ellipse(-2,0,18,6,-.05,0,TAU);cx.fill();
 for(const q of[1,.8]){cx.globalAlpha*=q==1?1:.8;cx.beginPath();cx.moveTo(8,-2);cx.quadraticCurveTo(2*q,-30*w*q,-16,-52*w*q);cx.quadraticCurveTo(-14,-22*w*q,-10,0);cx.fill()}cx.restore()}

/* ---------- 한 프레임 ---------- */
window.frame=t=>{t=((t%DUR)+DUR)%DUR;const u=t/DUR;cx.globalAlpha=1;cx.drawImage(sky,0,0);
 cx.fillStyle='#fff';for(const s of stars){cx.globalAlpha=(.35+.4*Math.sin(TAU*s.n*u+s.p))*(1-s.y/640)+.05;cx.beginPath();cx.arc(s.x,s.y,s.r,0,TAU);cx.fill()}cx.globalAlpha=1;
 // 햇살: 24갈래가 한 바퀴에 두 칸 돌아 제자리
 cx.save();cx.translate(SUN.x,SUN.y);cx.rotate(TAU/24*2*u);const br=.5+.5*Math.sin(TAU*3*u);
 const rg=cx.createRadialGradient(0,0,SUN.r,0,0,900);rg.addColorStop(0,`rgba(255,214,130,${.17+.05*br})`);rg.addColorStop(1,'rgba(255,190,110,0)');cx.fillStyle=rg;
 for(let i=0;i<24;i++){cx.rotate(TAU/24);cx.beginPath();cx.moveTo(0,0);cx.lineTo(900,-52);cx.lineTo(900,52);cx.fill()}cx.restore();
 {const g=cx.createRadialGradient(SUN.x,SUN.y,0,SUN.x,SUN.y,SUN.r+70+14*br);g.addColorStop(0,'rgba(255,236,170,1)');g.addColorStop(.78,'rgba(255,205,96,.55)');g.addColorStop(1,'rgba(255,180,80,0)');cx.fillStyle=g;cx.fillRect(0,500,W,900);
  const d=cx.createLinearGradient(0,SUN.y-SUN.r,0,SUN.y+SUN.r);d.addColorStop(0,'#FFF3C4');d.addColorStop(.5,'#FFD873');d.addColorStop(1,'#FFA93F');cx.fillStyle=d;cx.beginPath();cx.arc(SUN.x,SUN.y,SUN.r,0,TAU);cx.fill()}
 blit(L1,0);
 // 안개: 한 바퀴에 화면 한 폭
 const mist=(y,n,a,h)=>{for(let i=-1;i<3;i++){const X=i*1080-((u*n%1)*1080)+300;const g=cx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(255,222,180,${a})`);g.addColorStop(1,'rgba(255,222,180,0)');cx.save();cx.translate(X,y);cx.scale(520,h);cx.fillStyle=g;cx.fillRect(-1,-1,2,2);cx.restore()}};
 mist(1165,1,.42,62);blit(L2,0);mist(1230,1,.38,58);
 {const X=-200+1620*clamp((u*DUR-9.2)/5.2);for(const[a,b,s,p]of[[0,0,1,0],[-84,34,.82,.8],[-96,-38,.78,1.7],[-176,66,.66,2.5]])crane(X+a,925+b-60*Math.sin(Math.PI*clamp((X+200)/1620)),s*1.25,TAU*18*u+p)}
 blit(L3,1200*u);mist(1345,2,.35,46);
 blit(G,2160*u);
 // 양 떼
 const gy=x=>G.base+G.f(x+2160*u)+14,sl=x=>Math.atan((gy(x+30)-gy(x-30))/60)*.8;
 const sh=(x,s,h)=>{cx.save();cx.translate(x+18*s,gy(x)+1);cx.scale(118*s,15*s);const g=cx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(70,45,80,${.5-h*.25})`);g.addColorStop(1,'rgba(70,45,80,0)');cx.fillStyle=g;cx.fillRect(-1,-1,2,2);cx.restore()};
 // 발걸음 폭이 크기에 비례하므로 작은 양은 더 자주 딛는다(정수 번)
 FL.forEach((f,i)=>{const x=f.x+10*Math.sin(TAU*u*(1+i%2)+f.p*9),n=Math.round(CYC/f.s);sh(x,f.s,0);sheep(x,gy(x),f.s,CR,n*u+f.p,0,sl(x),t,i)});
 let hop=0;for(const h of HOPS){const q=(t-h)/HD;if(q>0&&q<1)hop=4*HH*q*(1-q)}
 sh(RX,1.12,hop/HH);sheep(RX,gy(RX),1.12,RD,16*u,hop,sl(RX)*(1-hop/HH),t,9);
 // 착지 눈가루
 for(const h of HOPS){const q=(t-h-HD)/.6;if(q>0&&q<1)for(let i=0;i<14;i++){const a=(i/13-.5)*2;cx.globalAlpha=(1-q)*.9;cx.fillStyle='#fff';cx.beginPath();cx.arc(RX+a*(60+110*out(q)),gy(RX)-Math.sin(Math.PI*q)*(46-26*Math.abs(a))*(i%2?1:.6),5*(1-q*.5),0,TAU);cx.fill()}cx.globalAlpha=1}
 blit(F,3240*u);
 {const g=cx.createLinearGradient(0,1560,0,H);g.addColorStop(0,'rgba(14,26,43,0)');g.addColorStop(1,'rgba(14,26,43,.85)');cx.fillStyle=g;cx.fillRect(0,1560,W,360)}
 cx.fillStyle='#fff';for(const s of snow){const y=((s.y+s.n*u)%1)*(H+40)-20;cx.globalAlpha=s.a;cx.beginPath();cx.arc(((s.x+34*Math.sin(TAU*s.m*u+s.p)+1180)%1180)-50,y,s.r,0,TAU);cx.fill()}cx.globalAlpha=1;
 // 글
 badge();
 if(t<4.9)greet(t,null,4.15);
 const E=10.75;if(t>4.9&&t<11.4){line('몸은 건강하게',500,112,GS,C.cream,1,5.25,t,E);line('집안은 화목하게',622,112,GS,C.cream,1,6.75,t,E+.06);line('지갑은 두둑하게',744,112,GS,gold(0,112),1,8.25,t,E+.12)}
 if(t>11.4){const q=t-12;if(q>0)for(const b of burst){const k=q/b.l;if(k<1){const d=b.v*out(k);cx.globalAlpha=(1-k)*(.6+.4*Math.sin(q*16+b.s));cx.fillStyle=b.r>5?'#FFF0B8':C.gold;cx.beginPath();cx.arc(540+Math.cos(b.a)*d,610+Math.sin(b.a)*d*.72+90*k*k,b.r*(1-k*.4),0,TAU);cx.fill()}}cx.globalAlpha=1;greet(t,11.85,null)}
};
(async()=>{for(const[n,u]of[[GS,'node_modules/@noonnu/chosun-gs/fonts/chosungs-normal.woff'],[PT,'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2']]){const f=new FontFace(n,`url(${u})`,n==PT?{weight:'45 920'}:{});await f.load();document.fonts.add(f)}frame(0);window.ready=1})();
