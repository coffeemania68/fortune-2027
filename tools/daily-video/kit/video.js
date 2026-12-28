/* 콘텐츠 JSON → 짧은 세로 영상(틱톡·쇼츠). 카드와 같은 화면에서 넘기기 버튼을 빼고, 목소리에 맞춰 글이 하나씩 나옴.
   소리는 목소리만 (배경음악 없음) */
const fs = require("fs"), path = require("path"), { spawn, execFileSync } = require("child_process");
const { CONFIG, forPlatform, open, show } = require("./render"), { speakable } = require("../script");
const FPS = 30, GAP = { start: .08, scene: .4, say: .16, end: 1 };
/* 숫자를 우리말로 읽기: 6월 → 유월, 2월 → 이월, 4, 9 → 사, 구. 일·사업 → 일과 사업 */
const HOUR = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열", "열한", "열두"];
const read = t => speakable(t.replace(/TOP 3/g, "톱 쓰리").replace(/\b10월/g, "시월").replace(/\b6월/g, "유월").replace(/(.)·/g, (_, c) => c + ((c.charCodeAt() - 0xAC00) % 28 ? "과 " : "와 ")).replace(/[‘’]/g, "").replace(/\b(\d+)시/g, (_, h) => HOUR[h] + " 시").replace(/([^.?!])$/, "$1."));
/* 플랫폼마다 하나씩 (끝 문구의 구독/팔로우가 다름). 같은 문장은 voice.py 가 녹음을 다시 써서 두 번째는 빠름 */
module.exports = async (browser, source, out) => {
  for (const [name, x] of Object.entries(CONFIG.platforms)) if (x.short_video && !x.off) await make(browser, forPlatform(source, name), out, name, x.short_video);
};
async function make(browser, content, out, platform, mode) {
  const K = CONFIG.kinds[content.kind], pages = content.video || content.pages, dir = `${out}/voice_${platform}`, p = await open(browser, content, mode, true);
  fs.mkdirSync(dir, { recursive: true });
  const says = []; for (const [i, page] of pages.entries()) says.push(await show(p, page, `${content.id} 영상 ${i + 1}번째 화면`));
  fs.writeFileSync(dir + "/texts.json", JSON.stringify(says.flat().map(read)));
  execFileSync("python3", [path.join(__dirname, "../voice.py"), dir + "/texts.json", dir, content.voice || K.voice, String(K.speed)], { stdio: "inherit" });
  const dur = JSON.parse(fs.readFileSync(dir + "/durations.json")), cues = []; let t = GAP.start, k = 0;
  const scenes = says.map((list, i) => {
    const start = i ? t : 0; if (i) t += .15;
    const at = list.map((_, j) => { if (j) t += GAP.say; const s = t; cues.push([k, s]); t += dur[k++]; return s; });
    t += i === says.length - 1 ? GAP.end : GAP.scene; return { start, end: t, at };
  });
  /* 배경은 미리 그려 두고, 화면이 그대로인 프레임은 앞 그림을 다시 씀 */
  await p.evaluate(() => (document.getElementById("in").style.visibility = "hidden")); await p.screenshot({ path: out + "/bg.png" });
  await p.evaluate(src => freeze(src), "file://" + out + "/bg.png"); await p.evaluate(() => (document.getElementById("in").style.visibility = ""));
  const mp4 = `${out}/${content.id}_${platform}.mp4`, n = cues.length;
  const mix = cues.map(([i, at]) => `[${i}]aresample=48000,adelay=${Math.round(at * 1000)}:all=1[a${i}]`).join(";") + ";" + cues.map(([i]) => `[a${i}]`).join("") + `amix=inputs=${n}:normalize=0,apad,atrim=0:${t},loudnorm=I=-14:TP=-1.5:LRA=11[a]`;
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", ...cues.flatMap(([i]) => ["-i", `${dir}/${i}.wav`]), "-f", "image2pipe", "-c:v", "mjpeg", "-r", FPS, "-i", "-", "-filter_complex", mix, "-map", n + ":v", "-map", "[a]",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-ar", "48000", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", mp4], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r, j) => ff.on("close", c => (c ? j(new Error("ffmpeg " + c)) : r())));
  let key, img, now = -1;
  for (let f = 0; f < Math.round(t * FPS); f++) {
    const s = f / FPS, i = scenes.findIndex(x => s < x.end), S = scenes[Math.max(0, i)];
    if (i !== now) { await show(p, pages[i], `영상 ${i + 1}`); now = i; }
    /* 표지는 첫 화면부터 다 보이고, 다음 화면부터는 읽는 순서대로 나옴 */
    const cur = i ? S.at.filter(a => s >= a - .1).length - 1 : 99, fade = i ? Math.min(1, Math.max(0, (s - S.at[Math.max(0, cur)] + .1) / .2)) : 1, id = `${i}/${cur}/${fade.toFixed(2)}`;
    if (id !== key) { await p.evaluate(a => reveal(...a), [cur, fade]); img = await p.screenshot({ type: "jpeg", quality: 93 }); key = id; }
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once("drain", r));
  }
  ff.stdin.end(); await done; await p.close(); fs.unlinkSync(out + "/bg.png");
  fs.writeFileSync(out + `/timeline_${platform}.json`, JSON.stringify({ total: t, scenes }));
  console.log(content.id, platform, t.toFixed(1) + "초");
}
