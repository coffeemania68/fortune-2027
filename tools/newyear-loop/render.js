// node render.js            → out/video.mp4 (무음)
// node render.js 0,2,6      → out/t_*.jpg 확인용
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),http=require('http'),path=require('path');
const FPS=30,DUR=15;
(async()=>{fs.mkdirSync('out',{recursive:true});
const s=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURI(q.url));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'font/woff2'});r.end(d)})}).listen(8133);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log(e.message));
await p.goto('http://localhost:8133/scene.html');await p.waitForFunction('window.ready',{timeout:30000});
const grab=(t,y='image/jpeg')=>p.evaluate(([t,y])=>{frame(t);return c.toDataURL(y,.96).split(',')[1]},[t,y]).then(d=>Buffer.from(d,'base64'));
if(process.argv[2]){for(const t of process.argv[2].split(','))fs.writeFileSync(`out/t_${t}.jpg`,await grab(+t));}
else{const A=await grab(0,'image/png');const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','16','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','out/video.mp4'],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<FPS*DUR;i++){const j=await grab(i/FPS);if(!f.stdin.write(j))await new Promise(r=>f.stdin.once('drain',r))}
f.stdin.end();await new Promise(r=>f.on('close',r))}
await b.close();s.close()})()
