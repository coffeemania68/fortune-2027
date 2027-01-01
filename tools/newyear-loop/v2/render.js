// node v2/render.js → out/v2.mp4(무음, 60fps, 4개로 나눠 동시에) / node v2/render.js 0,2 → 확인용 그림
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),http=require('http'),path=require('path');
const FPS=60,N=15*FPS,K=4,root=path.join(__dirname,'..'),out=path.join(root,'out');
(async()=>{fs.mkdirSync(out,{recursive:true});
const s=http.createServer((q,r)=>fs.readFile(path.join(root,decodeURI(q.url)),(e,d)=>{r.writeHead(e?404:200,{'content-type':q.url.endsWith('html')?'text/html':q.url.endsWith('js')?'text/javascript':'font/woff2'});r.end(d)})).listen(8135);
const b=await chromium.launch();const open=async()=>{const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto('http://localhost:8135/v2/scene.html');await p.waitForFunction('window.ready',{timeout:60000});return p};
const grab=(p,t)=>p.evaluate(t=>{frame(t);return c.toDataURL('image/jpeg',.95).split(',')[1]},t).then(d=>Buffer.from(d,'base64'));
if(process.argv[2]){const p=await open();for(const t of process.argv[2].split(',')){const a=Date.now();fs.writeFileSync(`${out}/v2_${t}.jpg`,await grab(p,+t));console.log(t,Date.now()-a,'ms')}}
else{await Promise.all([...Array(K).keys()].map(async k=>{const p=await open(),f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','1','-crf','19','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`${out}/p${k}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=N/K*k;i<N/K*(k+1);i++){const j=await grab(p,i/FPS);if(!f.stdin.write(j))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r))}));
 fs.writeFileSync(`${out}/list.txt`,[...Array(K).keys()].map(k=>`file 'p${k}.mp4'`).join('\n'));execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',`${out}/list.txt`,'-c','copy',`${out}/v2.mp4`])}
await b.close();s.close()})()
