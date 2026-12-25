/* 사용법: node build.js 2026-12-28 (매일 운세) 또는 node build.js 1958 (태어난 해별 2027년 운세)
   [--voice F1] [--speed 0.95] [--stills | --silent]   →  out/<날짜 또는 해>/
   준비: npm install, pip install supertonic scipy, playwright(전역), ffmpeg. 배경 사진 폴더는 BG_DIR */
const fs = require("fs"), path = require("path"), { spawn, execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { dayScript, yearScript, speakable } = require("./script");

const FPS = 30, WORKERS = 4;
const BG_DIR = process.env.BG_DIR || "/mnt/project-files/daily-fortune/bg";
/* 그날 천간(총운 문장)에 어울리는 풍경 두 장씩. 모두 Pexels 무료 사진(파일 이름 = 사진 번호) */
const BG = [
  [801787, 4946941],     // 갑 큰 나무
  [19884626, 19866107],  // 을 풀, 갈대
  [10447062, 28386095],  // 병 해
  [41691854, 35169195],  // 정 은은한 빛
  [28489253, 10828625],  // 무 큰 산
  [38196911, 11037055],  // 기 들판
  [19562918, 30814754],  // 경 바위산, 곧은 숲
  [31407306, 20866657],  // 신 맑은 눈
  [104672, 10819629],    // 임 큰물
  [32176282, 39370299]   // 계 물안개
];
const GAP = { head: .45, say: .4, scene: .9 };       // 이름 뒤, 문장 사이, 띠와 띠 사이 쉬는 시간(초)

const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const what = process.argv[2], S = /^\d{4}$/.test(what) ? yearScript(what) : dayScript(what), { scenes } = S;
const out = path.join(__dirname, "out", what);
const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit" });

function speak() {
  const dir = path.join(out, "voice"); fs.mkdirSync(dir, { recursive: true });
  const texts = scenes.flatMap(s => [s.say, ...s.texts]);
  fs.writeFileSync(`${dir}/texts.json`, JSON.stringify(texts.map(speakable)));
  run("python3", [path.join(__dirname, "voice.py"), `${dir}/texts.json`, dir, opt("--voice", "F1"), opt("--speed", "0.95")]);
  return JSON.parse(fs.readFileSync(`${dir}/durations.json`));
}
function timeline(dur) {
  let t = 0, k = 0; const cues = [];
  const say = () => { const at = t, d = dur[k]; cues.push([k++, at]); t += d; return { t: at, d }; };
  const list = scenes.map((s, i) => {
    const start = t; t += i ? .15 : .4; say(); t += GAP.head;
    const says = s.texts.map((text, j) => { if (j) t += GAP.say; return { text, ...say() }; });
    t += i === scenes.length - 1 ? 2.2 : GAP.scene;
    return { head: s.head, sub: s.sub, start, end: t, says };
  });
  return { list, cues, total: t };
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const stills = process.argv.includes("--stills"), silent = process.argv.includes("--silent");
  const T = timeline(stills || silent ? scenes.flatMap(s => [s.say, ...s.texts]).map(t => t.length / 6) : speak());
  const photo = "file://" + path.join(BG_DIR, BG[S.stem][S.turn % 2] + ".jpg");
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const open = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on("pageerror", e => { throw e; });
    await p.goto("file://" + path.join(__dirname, "scene.html"));
    await p.evaluate(([l, b]) => setup(l, b), [T.list, photo]);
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
  const frames = Math.round(T.total * FPS), parts = [];
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const p = w ? await open() : first, a = Math.round(frames * w / WORKERS), b = Math.round(frames * (w + 1) / WORKERS);
    const file = parts[w] = `${out}/part${w}.mp4`;
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", FPS, "-i", "-",
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", file], { stdio: ["pipe", "inherit", "inherit"] });
    let key, img;
    for (let i = a; i < b; i++) {
      const now = await p.evaluate(t => frame(t), i / FPS);
      if (now !== key) { img = await p.screenshot({ type: "jpeg", quality: 94 }); key = now; }
      if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    await new Promise((r, j) => ff.on("close", c => c ? j(new Error("ffmpeg " + c)) : r()));
  }));
  await first.evaluate(() => frame(0));
  await first.screenshot({ path: `${out}/표지.jpg`, type: "jpeg", quality: 93 });
  await browser.close();

  fs.writeFileSync(`${out}/list.txt`, parts.map(p => `file '${p}'\n`).join(""));
  fs.writeFileSync(`${out}/cues.json`, JSON.stringify({ total: T.total, cues: silent ? [] : T.cues, starts: T.list.map(s => s.start) }));
  run("python3", [path.join(__dirname, "sound.py"), out]);
  const mp4 = `${out}/${S.name}${silent ? "_목소리없음" : ""}.mp4`;
  run("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${out}/list.txt`, "-i", `${out}/sound.wav`,
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", `loudnorm=I=${silent ? -22 : -15}:TP=-1.5:LRA=11`, "-ar", "48000", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", mp4]);
  fs.writeFileSync(`${out}/설명글.txt`, S.caption);
  for (const f of [...parts, `${out}/list.txt`, `${out}/sound.wav`]) fs.unlinkSync(f);
  console.log(mp4, T.total.toFixed(1) + "초");
})();
