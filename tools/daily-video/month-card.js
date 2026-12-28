/* 연생별 월운세 카드 묶음 (1080x1350, 표지 + 풀이 5장 + 끝인사). 대본은 영상과 같은 month-scripts.js
   사용법: node month-card.js 1972 1   →  out/month-1972-1/cards/  그리고 대본.txt */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const { execFileSync } = require("child_process"), { luck } = require("./month-series"), SCRIPTS = require("./month-scripts"), { ending, stamp } = require("./month-ending");
const born = +process.argv[2], month = +process.argv[3], X = SCRIPTS[born], L = luck(born, month);
if (!X) throw new Error(born + "년생 대본이 아직 없어요.");
const family = JSON.parse(execFileSync("python3", ["-B", "-c", "import json,sys;sys.path.insert(0,sys.argv[1]);import build_tti as T;print(json.dumps({a['name']:a['stars'] for a in T.ANIMALS}))", path.join(__dirname, "..")]))[L.animal];
const pts = { money: L.money, work: L.work, health: L.health, family }, bg = `file://${process.env.BG_DIR || "/mnt/project-files/daily-fortune/bg"}/${X.card.photo}.jpg`;
const color = L.color.split(", ")[0].replace(/^(초록|노랑|빨강|파랑)$/, "$1색"), who = `${born}년생 ${L.animal}띠`;
const END = ending(born, L.animal, "threads");
const pages = [
  `<b class="tag">2027년 ${month}월 총운세</b><h1>${born}년생<br><em>${L.animal}띠</em></h1><p class="lead">${X.card.lead}</p><span class="go">옆으로 넘겨보세요 👉</span>`,
  ...X.topics.map(([n, k, t]) => `<b class="tag">${who}</b><h2>${n} <em>${pts[k]}점</em></h2><div class="st">${"★".repeat(pts[k])}<i>${"★".repeat(5 - pts[k])}</i></div>${t.map(s => `<p>${s}</p>`).join("")}`),
  `<b class="tag">${who}</b><h2>${X.careHead.replace("\n", "<br>")}</h2>${X.care.map(s => `<p>${s}</p>`).join("")}${X.health ? `<p class="gap"><em>건강</em><br>${X.health}</p>` : ""}`,
  `<b class="tag">${who}</b><h2>행운 숫자 <em>${L.nums}</em></h2><p>행운 색은 ${color}이에요.</p><p>행운 숫자 잊지 않게<br>저장해 두세요.</p>`,
  `<b class="tag">${who}</b><h2>${stamp(born, L.animal).replace("띠 ", "띠<br><em>")}</em></h2>${END.map(t => `<p>${t.join(" ")}</p>`).join("")}`
];
const css = `@font-face{font-family:P;src:url(file://${__dirname}/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2);font-weight:45 920}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;font-family:P;color:#fff;word-break:keep-all;letter-spacing:-.03em;background:#000}
img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.42)}
main{position:absolute;left:74px;right:74px;top:200px;text-shadow:0 5px 18px rgba(0,0,0,.65)}
.tag{display:inline-block;background:#F5B82E;color:#111;border-radius:20px;padding:18px 34px;font-size:58px;font-weight:800;text-shadow:none}
h1{font-size:196px;line-height:1.03;font-weight:800;margin-top:26px}h2{font-size:124px;line-height:1.16;font-weight:800;margin-top:34px}
em{font-style:normal;color:#ffc72c;text-shadow:0 0 26px rgba(255,190,30,.45),0 5px 14px rgba(0,0,0,.5)}
.st{font-size:78px;color:#ffc72c;letter-spacing:.05em;margin-top:6px}.st i{font-style:normal;color:#8d8d8d}
p{text-wrap:balance;font-size:66px;line-height:1.36;font-weight:700;margin-top:34px}.lead{font-size:70px;margin-top:40px}.gap{margin-top:64px}.long{top:120px}.long p{font-size:60px;margin-top:28px}.long .gap{margin-top:52px}
.go{position:fixed;left:74px;bottom:70px;border:4px solid rgba(255,255,255,.55);background:rgba(255,255,255,.22);border-radius:60px;padding:18px 36px;font-size:44px;font-weight:700}`;
const base = path.join(__dirname, "out", `month-${born}-${month}`), out = base + "/cards";
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }), p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [i, h] of pages.entries()) {
    fs.writeFileSync(out + "/p.html", `<!DOCTYPE html><meta charset="utf-8"><style>${css}</style><img src="${bg}"><main${(X.health && h.includes(X.health)) || h.includes(END[2][0]) ? ' class="long"' : ""}>${h}</main>`);
    await p.goto("file://" + out + "/p.html"); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => { const q = document.querySelector("main"); return [q.scrollWidth - q.clientWidth, q.getBoundingClientRect().bottom]; });
    if (r[0] > 0 || r[1] > (i ? 1290 : 1180)) throw new Error(`카드${i + 1} 글자가 넘쳐요: ${r}`);
    await p.screenshot({ path: `${out}/${born}_카드${i + 1}.jpg`, type: "jpeg", quality: 92 });
  }
  fs.unlinkSync(out + "/p.html"); await b.close();
  const script = [`${who} 2027년 ${month}월 운세 대본`, "", "[첫 문장]", `${who.slice(2)} 분들, ${X.hook.join(" ")}`, "", ...X.open, "",
    ...X.topics.flatMap(([n, k, t]) => [`[${n} ${pts[k]}점]`, ...t, ""]), `[${X.careHead.replace("\n", " ")}]`, ...X.care, "", ...(X.health ? ["[건강]", X.health, ""] : []), `[행운] 숫자 ${L.nums} / ${color}`, "행운 숫자 잊지 않게 저장해 두세요.", "",
    "[끝인사]", ...END.map(t => t.join(" ")), "(유튜브에는 팔로우 대신 구독)", "", "[사이트 근거]", ...X.basis.map(s => "- " + s)].join("\r\n");
  fs.writeFileSync(`${base}/${born}_대본.txt`, "\ufeff" + script);
})();
