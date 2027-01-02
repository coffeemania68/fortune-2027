/* 사용법: node build.js 2026-12-28 (매일 운세) 또는 node build.js 1958 (태어난 해별 2027년 운세)
   [--voice F1] [--speed 0.95] [--stills | --silent | --cards]   →  out/<날짜 또는 해>/ (목소리가 F1이 아니면 뒤에 -목소리)
   --cards: 띠별 카드 6장과 안내 1장만, 4:5 (스레드에서 영상 뒤에 붙임)  →  카드_1.jpg ~ 카드_7.jpg
   준비: npm install, pip install supertonic scipy, playwright(전역), ffmpeg. 배경 사진 폴더는 BG_DIR */
const fs = require("fs"), path = require("path"), { spawn, execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { dayScript, yearScript, speakable } = require("./script");

const FPS = 30, WORKERS = 4;
const BG_DIR = process.env.BG_DIR || "/mnt/project-files/daily-fortune/bg";
/* 달마다 배경 사진과 작은 글씨 색을 바꿈. 사진은 하루에 하나씩 돌아감. 모두 Pexels 무료 사진(파일 이름 = 사진 번호).
   저녁에 올리는 태어난 해별 카드(cards-2027/tiktok-9x16/src/bg)와 겹치지 않는 사진만 씀 */
const MONTHS = {
  12: { color: "#FFE08A", photos: [19884626, 28386095, 32176282, 35169195, 19866107] },                      // 금빛 노을과 갈대
  1: { color: "#BFE9FF", photos: [28489253, 801787, 104672, 10828625, 20866657, 41691854, 10819629] }        // 푸른 하늘과 흰 눈
};
const GAP = { head: .45, say: .4, scene: .9 };       // 이름 뒤, 문장 사이, 띠와 띠 사이 쉬는 시간(초)

const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const what = process.argv[2], voice = opt("--voice", "F1"), S = /^\d{4}$/.test(what) ? yearScript(what) : dayScript(what, opt("--place", voice[0] === "F" ? "tiktok" : "threads")), { scenes } = S;
const look = MONTHS[S.month];
if (!look) { console.error(`${S.month}월 배경이 아직 없어요. build.js 의 MONTHS 에 사진과 색을 넣어 주세요.`); process.exit(1); }
const out = path.join(__dirname, "out", what + (voice === "F1" ? "" : "-" + voice));
const photo = "file://" + path.join(BG_DIR, look.photos[S.turn % look.photos.length] + ".jpg");
const water = process.argv.includes("--water"), LOOP = 8;     // 물이 있는 사진이면 물결이 움직임(water.py 에 물가 선이 있어야 함)
const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit" });

function speak() {
  const dir = path.join(out, "voice"); fs.mkdirSync(dir, { recursive: true });
  const texts = scenes.flatMap(s => [s.say, ...s.texts]);
  fs.writeFileSync(`${dir}/texts.json`, JSON.stringify(texts.map(speakable)));
  run("python3", [path.join(__dirname, "voice.py"), `${dir}/texts.json`, dir, voice, opt("--speed", "0.95")]);
  return JSON.parse(fs.readFileSync(`${dir}/durations.json`));
}
function timeline(dur) {
  let t = 0, k = 0; const cues = [];
  const say = () => { const at = t, d = dur[k]; cues.push([k++, at]); t += d; return { t: at, d }; };
  const list = scenes.map((s, i) => {
    const start = t; t += i ? .15 : .4; say(); t += GAP.head;
    const says = s.texts.map((text, j) => { if (j) t += GAP.say; return { text, ...say() }; });
    t += i === scenes.length - 1 ? 2.2 : GAP.scene;
    return { head: s.head, ask: s.ask, sub: s.sub, start, end: t, says };
  });
  return { list, cues, total: t };
}
/* 안내 카드 제목: [줄, 노란 글자]. 날마다 하나씩 돌아감 (2026-12-28이 첫 번째) */
const ASK = [
  m => [[`${m}월에 대박 날 띠는`, "누구일까?"], "대박 날 띠"],
  m => [[`${m}월에 돈복 터질 띠`, "혹시 나?"], "돈복 터질 띠"],
  m => [[`${m}월 대박 띠 중에`, "내 띠도 있을까?"], "내 띠"],
  m => [[`${m}월에 귀인 만날 띠`, "내 띠일까?"], "귀인 만날 띠"]
];
/* 띠별 카드 6장(한 장에 띠 둘)과 안내 한 장. 총운과 끝인사는 영상에만 있음 */
async function makeCards() {
  const [, m, d] = what.split("-").map(Number), month = d >= 25 ? m % 12 + 1 : m;      // 월말에는 다음 달을 알림
  const date = scenes[0].head.replace("\n", " "), list = [];
  for (let i = 1; i < 13; i += 2) list.push({ date, items: scenes.slice(i, i + 2) });
  const [head, mark] = ASK[(Date.parse(what) - Date.parse("2026-12-28")) / 864e5 % ASK.length](month);
  list.push({ head, mark, sub: "댓글 남기면 순서대로 업로드!", rows: [
    ["comment", "댓글", "내 띠와 태어난 해 남기기!"], ["follow", "팔로우", "내 띠 올라올 때 바로 확인!"], ["save", "저장", "잊지 않게 미리 저장!"]] });
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.goto("file://" + path.join(__dirname, "card.html")); await p.evaluate(s => background(s), photo);
  for (const [i, c] of list.entries()) {
    const bad = await p.evaluate(c => draw(c), c);
    if (bad.length) { console.error("카드 글자가 자리를 넘었어요:", bad); process.exit(1); }
    await p.screenshot({ path: `${out}/카드_${i + 1}.jpg`, type: "jpeg", quality: 92 });
  }
  await browser.close();
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  if (process.argv.includes("--cards")) return makeCards();
  const stills = process.argv.includes("--stills"), silent = process.argv.includes("--silent");
  const T = timeline(stills || silent ? scenes.flatMap(s => [s.say, ...s.texts]).map(t => t.length / 6) : speak());
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const open = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on("pageerror", e => { throw e; });
    await p.goto("file://" + path.join(__dirname, "scene.html"));
    await p.evaluate(([l, b, c]) => setup(l, b, c), [T.list, photo, look.color]);
    if (water) await p.addStyleTag({ content: "#bg{display:none} html,body{background:transparent!important}" });
    return p;
  };
  const first = await open(), bad = await first.evaluate(() => overflow());
  if (bad.length) { console.error("글자가 자리를 넘었어요:", JSON.stringify(bad)); process.exit(1); }
  if (stills) {
    for (const [i, s] of T.list.entries()) {
      await first.evaluate(t => frame(t), s.end - .1);
      await first.screenshot({ path: `${out}/still_${String(i).padStart(2, "0")}.jpg`, type: "jpeg", quality: 90 });
    }
    return browser.close();
  }
  const frames = Math.round(T.total * FPS), parts = [], loop = `${out}/water.mp4`, step = water ? LOOP * FPS : 1;    // 물결이 이어지도록 8초 단위로 나눔
  if (water) run("python3", [path.join(__dirname, "water.py"), photo.slice(7), loop, String(LOOP)]);
  const cut = w => w === WORKERS ? frames : Math.round(frames * w / WORKERS / step) * step;
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const p = w ? await open() : first, a = cut(w), b = cut(w + 1);
    const file = parts[w] = `${out}/part${w}.mp4`;
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", ...(water ? ["-stream_loop", "-1", "-i", loop] : []),
      "-f", "image2pipe", "-c:v", water ? "png" : "mjpeg", "-r", FPS, "-i", "-",
      ...(water ? ["-filter_complex", "[1]scale=out_color_matrix=bt709:out_range=tv,format=yuva420p[t];[0][t]overlay=shortest=1,format=yuv420p", "-crf", "27", "-preset", "medium"]
        : ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-crf", "18", "-preset", "veryfast"]), "-c:v", "libx264",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", file], { stdio: ["pipe", "inherit", "inherit"] });
    let key, img;
    for (let i = a; i < b; i++) {
      const now = await p.evaluate(t => frame(t), i / FPS);
      if (now !== key) { img = await p.screenshot(water ? { type: "png", omitBackground: true } : { type: "jpeg", quality: 94 }); key = now; }
      if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    await new Promise((r, j) => ff.on("close", c => c ? j(new Error("ffmpeg " + c)) : r()));
  }));
  await first.evaluate(() => frame(0));
  if (water) { await first.addStyleTag({ content: "#bg{display:block!important}" }); fs.unlinkSync(loop); }
  await first.screenshot({ path: `${out}/표지.jpg`, type: "jpeg", quality: 93 });
  await browser.close();

  fs.writeFileSync(`${out}/list.txt`, parts.map(p => `file '${p}'\n`).join(""));
  fs.writeFileSync(`${out}/cues.json`, JSON.stringify({ total: T.total, cues: silent ? [] : T.cues, starts: T.list.map(s => s.start) }));
  run("python3", [path.join(__dirname, "sound.py"), out]);
  const mp4 = `${out}/${S.name}${silent ? "_목소리없음" : ""}.mp4`;
  run("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${out}/list.txt`, "-i", `${out}/sound.wav`,
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", `loudnorm=I=${silent ? -22 : -15}:TP=-1.5:LRA=11`, "-ar", "48000", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", mp4]);
  fs.writeFileSync(`${out}/설명글.txt`, S.caption);
  if (S.reply) fs.writeFileSync(`${out}/타래글.txt`, S.reply);
  for (const f of [...parts, `${out}/list.txt`, `${out}/sound.wav`]) fs.unlinkSync(f);
  console.log(mp4, T.total.toFixed(1) + "초");
})();
