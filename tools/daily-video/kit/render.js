/* 콘텐츠 JSON → 카드 그림. 짧은 영상(video.js)도 여기의 open()을 씀 */
const fs = require("fs"), path = require("path"), CONFIG = require("./config.json");
const BG = process.env.BG_DIR || "/mnt/project-files/daily-fortune/bg";
async function open(browser, content, mode, video) {
  const M = CONFIG.modes[mode], p = await browser.newPage({ viewport: { width: M.w, height: M.h } });
  p.on("pageerror", e => { throw e; });
  await p.goto("file://" + path.join(__dirname, "page.html"));
  const photo = CONFIG.kinds[content.kind].photo;
  await p.evaluate(a => setup(...a), [{ ...content, photo: photo && `file://${BG}/${photo}.jpg` }, CONFIG, mode, !!video]);
  return p;
}
async function show(p, page, name) {
  const says = await p.evaluate(a => show(...a), [page, CONFIG.button]), bad = await p.evaluate(() => outside());
  if (bad.length) throw new Error(`${name}: 글자가 안전 영역을 넘었어요 ${JSON.stringify(bad)}`);
  return says;
}
async function cards(browser, content, out) {
  await Promise.all(CONFIG.outputs.card.map(async mode => {
    const dir = path.join(out, "card_" + mode), p = await open(browser, content, mode); fs.mkdirSync(dir, { recursive: true });
    for (const [i, page] of content.pages.entries()) {
      await show(p, page, `${content.id} ${mode} ${i + 1}장`);
      await p.screenshot({ path: `${dir}/${String(i + 1).padStart(2, "0")}.jpg`, type: "jpeg", quality: 93 });
    }
    await p.close();
  }));
}
module.exports = { CONFIG, open, show, cards };
