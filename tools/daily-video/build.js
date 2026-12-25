/* 사용법: node build.js 2026-12-28 [--stills 0,8,20]   →  out/<날짜>/
   필요: npm install, playwright(전역), ffmpeg, python3+numpy. 배경 사진은 BG_DIR(기본 /mnt/project-files/daily-fortune/bg) */
const fs = require("fs"), path = require("path"), { spawn, execFileSync } = require("child_process");
const { chromium } = require("playwright");
const day = require("./data");

const FPS = 30, WORKERS = 4, SHOWN = 5;              // SHOWN: 영상 한 편에 쓰는 배경 수
const T = [5, 11, ...Array(12).fill(9), 11];         // 장면 길이(초): 첫 화면, 총운, 12띠, 마무리
const BG_DIR = process.env.BG_DIR || "/mnt/project-files/daily-fortune/bg";
const ymd = process.argv[2], D = day(ymd);
const out = path.join(__dirname, "out", ymd);
const total = T.reduce((a, b) => a + b, 0);

/* 이 순서로 하루에 한 칸씩 밀려서, 이틀 연속 같은 첫 화면이 나오지 않음. 사진은 모두 Pexels 무료 사진(파일 이름 = 사진 번호) */
const photos = [38196911, 10447062, 41691854, 4946941, 30814754, 801787, 11037055, 10819629].map(i => i + ".jpg");
const n = Math.round((Date.parse(ymd) - Date.parse("2026-12-27")) / 864e5);
const bg = Array.from({ length: SHOWN }, (_, i) => "file://" + path.join(BG_DIR, photos[(n + i) % photos.length]));

const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit" });

async function open(browser) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("pageerror", e => { throw e; });
  await p.goto("file://" + path.join(__dirname, "scene.html"));
  await p.evaluate(([D, bg, T]) => setup(D, bg, T), [D, bg, T]);
  return p;
}

function captions() {
  const N = i => D.signs[i].name + "띠", best = D.signs[D.good[0]];
  return `${D.m}월 ${D.d}일 ${D.w}요일, 오늘의 총운과 열두 띠 운세예요.
오늘 가장 기운 좋은 띠는 누구일까요? 맨 끝에 나와요.
몇 년생, 무슨 띠세요? 댓글로 남겨 주세요.
1월생과 2월 4일 전 생일은 앞의 띠로 보세요. 재미로 보는 운세예요.
#오늘의운세 #띠별운세 #${D.m}월${D.d}일운세 #${best.name}띠
`;
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const first = await open(browser);
  const bad = await first.evaluate(() => overflow());
  if (bad.length) { console.error("글자가 자리를 넘었어요:", JSON.stringify(bad)); process.exit(1); }

  const k = process.argv.indexOf("--stills");
  if (k > 0) {
    for (const t of process.argv[k + 1].split(",")) {
      await first.evaluate(t => frame(t), +t);
      await first.screenshot({ path: `${out}/still_${t}.jpg`, type: "jpeg", quality: 90 });
    }
    return browser.close();
  }

  const frames = total * FPS, parts = [];
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const p = w ? await open(browser) : first;
    const a = Math.round(frames * w / WORKERS), b = Math.round(frames * (w + 1) / WORKERS);
    const file = parts[w] = `${out}/part${w}.mp4`;
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", FPS, "-i", "-",
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", file], { stdio: ["pipe", "inherit", "inherit"] });
    for (let i = a; i < b; i++) {
      await p.evaluate(t => frame(t), i / FPS);
      if (!ff.stdin.write(await p.screenshot({ type: "jpeg", quality: 93 }))) await new Promise(r => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    await new Promise((r, j) => ff.on("close", c => c ? j(new Error("ffmpeg " + c)) : r()));
  }));
  await first.evaluate(() => frame(0));
  await first.screenshot({ path: `${out}/표지.jpg`, type: "jpeg", quality: 93 });
  await browser.close();

  fs.writeFileSync(`${out}/list.txt`, parts.map(p => `file '${p}'\n`).join(""));
  run("python3", [path.join(__dirname, "sound.py"), `${out}/sound.wav`, JSON.stringify({ T, stars: D.signs.map(s => s.stars), seed: n })]);
  run("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${out}/list.txt`, "-i", `${out}/sound.wav`,
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", `${out}/오늘의운세_${ymd}.mp4`]);
  fs.writeFileSync(`${out}/설명글.txt`, captions());
  for (const f of [...parts, `${out}/list.txt`, `${out}/sound.wav`]) fs.unlinkSync(f);
  console.log(`${out}/오늘의운세_${ymd}.mp4`);
})();
