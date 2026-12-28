/* 4종 템플릿 한 번에 만들기. 결과: out/kit/<이름>/  content.json, card_tiktok_9x16/, card_threads_4x5/, <이름>_tiktok.mp4, <이름>_youtube.mp4
   node kit/make.js daily 2026-12-28      오늘의 운세
   node kit/make.js month 1972 1          연생별 월 총운세 (대본은 month-scripts.js)
   node kit/make.js newyear 1972 [올리는 날]  신년 총운세
   node kit/make.js top3 1                월간 대박 띠 TOP 3
   뒤에 --card 또는 --video 를 붙이면 그것만 만듦 */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const build = require("./content"), { cards } = require("./render"), args = process.argv.slice(2), flags = args.filter(a => a.startsWith("--")), [kind, ...rest] = args.filter(a => !a.startsWith("--"));
if (!build[kind]) { console.error("종류: " + Object.keys(build).join(", ")); process.exit(1); }
(async () => {
  const content = build[kind](rest), out = path.join(__dirname, "../out/kit", content.id); fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(out + "/content.json", JSON.stringify(content, null, 1));
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    if (!flags.includes("--video")) await cards(browser, content, out);
    if (!flags.includes("--card")) await require("./video")(browser, content, out);
  } finally { await browser.close(); }
  console.log(out);
})().catch(e => { console.error(e.message); process.exit(1); });
