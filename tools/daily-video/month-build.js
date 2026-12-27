/* 연생별 월운세 영상. 사용법: node month-build.js 1972 1 [--voice M1] [--speed 1.05] [--stills]
   결과: out/month-<연생>-<달>/ 영상, 표지, 틱톡 글, 스레드 글. 대본은 month-scripts.js, 점수·행운 숫자는 month-series.js */
const fs = require("fs"), path = require("path"), { spawn, execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { speakable } = require("./script"), { luck } = require("./month-series"), SCRIPTS = require("./month-scripts");

const FPS = 30, WORKERS = 3, BG = process.env.MONTH_BG_DIR || "/mnt/project-files/cards-2027/tiktok-9x16/src/bg";
const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const born = +process.argv[2], month = +process.argv[3], X = SCRIPTS[born], L = luck(born, month), yy = String(born).slice(2);
if (!X) throw new Error(born + "년생 대본이 아직 없어요.");
const who = `${yy}년생 ${L.animal}띠`, title = `${born}년생 ${L.animal}띠\n2027년 ${month}월 운세`;
const family = JSON.parse(execFileSync("python3", ["-c", "import json,sys;sys.path.insert(0,sys.argv[1]);import build_tti as T;print(json.dumps({a['name']:a['stars'] for a in T.ANIMALS}))", path.join(__dirname, "..")]))[L.animal];
const points = { money: L.money, work: L.work, health: L.health, family };     // 가족·연애·자녀는 사이트의 띠별 별점
const color = L.color.split(", ")[0].replace(/^(초록|노랑|빨강|파랑)$/, "$1색");

/* say: 화면 문장과 따로 먼저 읽는 말(제목 자리) */
const scenes = [
  { kind: "hook", photo: 0, head: X.hook.join("\n"), say: [`${who}, ${X.hook.join(" ")}`], texts: [] },
  { kind: "big", photo: 0, say: [], texts: X.open },
  ...X.topics.map(([name, k, texts]) => ({ photo: 1, head: `${name} ${points[k]}점`, points: points[k], say: [`${name}운은 ${points[k]}점이에요.`], texts })),
  { photo: 2, head: X.careHead, say: [X.careHead.replace("\n", " ") + "."], texts: X.care },
  { photo: 2, head: `행운 숫자\n${L.nums}`, say: [`행운 숫자는 ${L.nums}.`], texts: [`행운 색은 ${color}이에요.`] },
  { photo: 2, head: `내 얘기다\n싶으면`, say: ["내 얘기다 싶으면"], texts: ["댓글에 '내 얘기'라고 남겨 주세요."] },
  { photo: 2, say: [], texts: ["2027년 토정비결과 1년 운세를 무료로 볼 수 있어요.", "saju.mypawstory.com"], quiet: 1 },
  { kind: "big", photo: 2, say: [], texts: ["좋아요, 팔로우 부탁드려요!"] }
];
const voiced = s => [...s.say, ...s.texts.slice(0, s.quiet ? -s.quiet : undefined)];
const read = t => speakable(t.replace(/(\d), (\d)/g, "$1 $2"));                // 행운 숫자 "4, 9"는 "사 구"
const out = path.join(__dirname, "out", `month-${born}-${month}`), dir = out + "/voice", stills = process.argv.includes("--stills");
fs.mkdirSync(dir, { recursive: true });
const texts = scenes.flatMap(voiced), voice = opt("--voice", X.voice);
let dur = texts.map(t => t.length / 6.5);
if (!stills) {
  fs.writeFileSync(dir + "/texts.json", JSON.stringify(texts.map(read)));
  execFileSync("python3", [__dirname + "/voice.py", dir + "/texts.json", dir, voice, opt("--speed", "1.08")], { stdio: "inherit" });
  dur = JSON.parse(fs.readFileSync(dir + "/durations.json"));
}
let t = 0, k = 0; const cues = [];
const list = scenes.map((s, i) => {
  const start = t, go = gap => { t += gap; const at = t; cues.push([k, at]); t += dur[k++]; return { t: at, d: t - at }; };
  s.say.forEach((_, j) => go(j ? .12 : i ? .1 : .05));
  const said = s.texts.length - (s.quiet || 0);
  const says = s.texts.map((text, j) => ({ text, ...(j < said ? go(j || s.say.length ? .2 : .1) : { t: start, d: .1 }) }));
  t += i === scenes.length - 1 ? .8 : .3;
  return { ...s, start, end: t, says };
});
const total = t, photos = X.photos.map((id, n) => { const m = list.filter(s => s.photo === n); return { src: `file://${BG}/${id}.jpg`, start: m[0].start, end: m.at(-1).end }; });

(async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const open = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on("pageerror", e => { throw e; });
    await p.goto("file://" + __dirname + "/month.html");
    await p.evaluate(a => setup(a), { scenes: list, photos, color: X.color, title });
    return p;
  };
  const first = await open(), bad = await first.evaluate(() => overflow());
  if (bad.length) { console.error("글자가 자리를 넘었어요:", JSON.stringify(bad)); process.exit(1); }
  if (stills) {
    for (const [i, s] of list.entries()) { await first.evaluate(t => frame(t), s.end - .05); await first.screenshot({ path: `${out}/still_${i}.jpg`, type: "jpeg", quality: 85 }); }
    return browser.close();
  }
  await first.evaluate(() => frame(0)); await first.screenshot({ path: out + "/표지.jpg", type: "jpeg", quality: 92 });
  const frames = Math.round(total * FPS), parts = [];
  await Promise.all([...Array(WORKERS).keys()].map(async w => {
    const p = w ? await open() : first, file = parts[w] = `${out}/part${w}.mp4`;
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", FPS, "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
      "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", file], { stdio: ["pipe", "inherit", "inherit"] });
    for (let i = Math.round(frames * w / WORKERS); i < Math.round(frames * (w + 1) / WORKERS); i++) {
      await p.evaluate(t => frame(t), i / FPS);
      if (!ff.stdin.write(await p.screenshot({ type: "jpeg", quality: 92 }))) await new Promise(r => ff.stdin.once("drain", r));
    }
    ff.stdin.end(); await new Promise((r, j) => ff.on("close", c => (c ? j(new Error("ffmpeg " + c)) : r())));
  }));
  await browser.close();
  /* 소리는 목소리만 (배경음악 없음) */
  const args = cues.flatMap((_, i) => ["-i", `${dir}/${i}.wav`]);
  const mix = cues.map(([i, at]) => `[${i}]aresample=48000,adelay=${Math.round(at * 1000)}:all=1[a${i}]`).join(";") + ";" + cues.map(([i]) => `[a${i}]`).join("") + `amix=inputs=${cues.length}:normalize=0,apad,atrim=0:${total},loudnorm=I=-14:TP=-1.5:LRA=11[a]`;
  fs.writeFileSync(out + "/list.txt", parts.map(p => `file '${p}'\n`).join(""));
  const mp4 = `${out}/${born}년생_${L.animal}띠_2027년${month}월운세.mp4`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args, "-f", "concat", "-safe", "0", "-i", out + "/list.txt", "-filter_complex", mix, "-map", cues.length + ":v", "-map", "[a]",
    "-c:v", "copy", "-ar", "48000", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", mp4], { stdio: "inherit" });
  for (const f of [...parts, out + "/list.txt"]) fs.unlinkSync(f);
  const tags = `#${yy}년생 #${L.animal}띠 #${L.animal}띠운세`, note = "1월생과 2월 4일 전 생일은 앞의 띠로 보세요. 재미로 보는 운세이고, 목소리는 AI로 만들었어요.";
  fs.writeFileSync(out + "/틱톡글.txt", `${title.replace("\n", " ")}\n${X.hook.join(" ")}\n내 얘기다 싶으면 댓글에 '내 얘기'라고 남겨 주세요.\n2027년 토정비결과 1년 운세를 무료로 볼 수 있어요. saju.mypawstory.com\n${note}\n${tags} #2027년운세 #${month}월운세\n`);
  fs.writeFileSync(out + "/스레드글.txt", X.threads + `\n#띠별운세\n\n(첫 댓글)\n재미로 보는 운세야. 1월생이랑 2월 4일 전 생일은 앞의 띠로 봐. 목소리는 AI로 만들었어.\n`);
  console.log(mp4, total.toFixed(1) + "초", voice, JSON.stringify(points));
})();
