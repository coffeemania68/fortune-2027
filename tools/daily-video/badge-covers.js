/* 운세 종류별 첫 화면 시안 (1080x1350). 배경과 배치는 같고 배지 색만 다름.
   사용법: node badge-covers.js 나올폴더 */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const out = path.resolve(process.argv[2] || path.join(__dirname, "out", "badges")), BG = process.env.BG_DIR || "/mnt/project-files/daily-fortune/bg";
const COVERS = [
  ["오늘의운세", "#FFFFFF", "#111111", "12월 28일 오늘의 운세", "내 띠<br><em>오늘은?</em>", "열두 띠 운세를<br>한 번에 보세요"],
  ["월총운세", "#F5B82E", "#111111", "2027년 1월 총운세", "1972년생<br><em>쥐띠</em>", "새해 첫 달, 당신에게 찾아올<br>대박 기운은?"],
  ["신년총운세", "#C82829", "#FFFFFF", "2027년 신년 총운세", "1972년생<br><em>쥐띠</em>", "올 한 해,<br>언제 웃고 언제 조심할까?"],
  ["특집랭킹", "#16A085", "#FFFFFF", "1월 대박 띠 TOP 3", "1등은<br><em>무슨 띠?</em>", "혹시 내 띠도<br>들어 있을까?"]
];
const css = `@font-face{font-family:P;src:url(file://${__dirname}/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2);font-weight:45 920}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;font-family:P;color:#fff;word-break:keep-all;letter-spacing:-.03em;background:#000}
img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.42)}
main{position:absolute;left:74px;right:74px;top:200px;text-shadow:0 5px 18px rgba(0,0,0,.65)}
.tag{display:inline-block;border-radius:20px;padding:18px 34px;font-size:58px;font-weight:800;text-shadow:none}
h1{font-size:196px;line-height:1.03;font-weight:800;margin-top:26px}p{font-size:70px;line-height:1.36;font-weight:700;margin-top:40px}
em{font-style:normal;color:#ffc72c;text-shadow:0 0 26px rgba(255,190,30,.45),0 5px 14px rgba(0,0,0,.5)}
.go{position:fixed;left:74px;bottom:70px;border:4px solid rgba(255,255,255,.55);background:rgba(255,255,255,.22);border-radius:60px;padding:18px 36px;font-size:44px;font-weight:700}`;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }), p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [i, [name, bg, fg, tag, h1, lead]] of COVERS.entries()) {
    fs.writeFileSync(out + "/p.html", `<!DOCTYPE html><meta charset="utf-8"><style>${css}</style><img src="file://${BG}/28386095.jpg"><main><b class="tag" style="background:${bg};color:${fg}">${tag}</b><h1>${h1}</h1><p>${lead}</p></main><span class="go">옆으로 넘겨보세요 👉</span>`);
    await p.goto("file://" + out + "/p.html"); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => { const q = document.querySelector("main"); return [q.scrollWidth - q.clientWidth, q.getBoundingClientRect().bottom]; });
    if (r[0] > 0 || r[1] > 1180) throw new Error(`${name} 글자가 넘쳐요: ${r}`);
    await p.screenshot({ path: `${out}/${i + 1}_${name}.jpg`, type: "jpeg", quality: 92 });
  }
  fs.unlinkSync(out + "/p.html"); await b.close();
})();
