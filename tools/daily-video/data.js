/* 날짜 하나의 운세 자료. 별점·행운 숫자·행운 색은 사이트의 dailyFortune()을 그대로 써서 사이트와 같습니다.
   풀이 문장과 조심할 것은 한 영상 안에서 겹치지 않게 따로 고릅니다. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const X = require("./lines");

const src = fs.readFileSync(path.join(__dirname, "../../js/saju.js"), "utf8");
const noop = () => {};
const site = vm.runInNewContext(
  src + ";({dailyFortune, D_REL, D_CARE, D_GOOD, D_MID, D_BAD, STEMS, BR, ANIMALS})",
  { window: {}, document: { addEventListener: noop, getElementById: () => null, querySelectorAll: () => [] }, console });

const POOL = {
  good: [...site.D_GOOD, ...X.GOOD],
  mid:  [...site.D_MID,  ...X.MID],
  bad:  [...site.D_BAD,  ...X.BAD],
  care: site.D_CARE
};
const EPOCH = new Date(2026, 11, 27);     // 연재 첫날
const REL_RANK = { "합": 2, "삼합": 1 };

/* 첫날부터 차례로 뽑되, 가장 오래전에 쓴 문장부터 써서 같은 날과 가까운 날에 겹치지 않게 함 */
function pickLines(date) {
  const last = {}, mine = {};
  for (const k in POOL) last[k] = POOL[k].map((_, i) => -1000 + ((i * 7) % POOL[k].length) / 100);
  const days = Math.round((date - EPOCH) / 864e5);
  if (days < 0) throw new Error("연재 첫날(2026-12-27)부터 만들 수 있어요.");
  let out;
  const pick = (kind, a, n, gap) => {
    const L = last[kind], all = L.map((_, i) => i);
    const free = all.filter(i => !(n - (mine[a + kind + i] ?? -99) < gap));
    const i = (free.length ? free : all).reduce((p, c) => (L[c] < L[p] ? c : p));
    L[i] = n + a / 100; mine[a + kind + i] = n;
    return POOL[kind][i];
  };
  for (let n = 0; n <= days; n++) {
    const d = new Date(2026, 11, 27 + n);
    out = site.ANIMALS.map((_, a) => ({
      line: pick(site.D_REL[site.dailyFortune(a, d).rel][0], a, n, 14),
      care: pick("care", a, n, 1)
    }));
  }
  return out;
}

const birthYears = a => {
  const ys = [];
  for (let y = 1940; y <= 1999; y++) if ((y - 4) % 12 === a) ys.push(String(y).slice(2));
  return ys;
};

module.exports = function day(ymd) {
  const [y, m, d] = ymd.split("-").map(Number), date = new Date(y, m - 1, d);
  const lines = pickLines(date);
  const signs = site.ANIMALS.map((name, a) => {
    const f = site.dailyFortune(a, date);
    return { a, name, years: birthYears(a), stars: f.stars, rel: f.rel, kind: site.D_REL[f.rel][0],
             nums: f.nums, color: f.color, ...lines[a] };
  });
  const f = site.dailyFortune(0, date);
  const good = signs.filter(s => s.kind === "good")
    .sort((p, q) => q.stars - p.stars || REL_RANK[q.rel] - REL_RANK[p.rel] || p.a - q.a);
  return { ymd, m, d, w: f.w, ilj: f.ilj,
    total: [X.STEM[site.STEMS.indexOf(f.ilj[0])], X.BRANCH[site.BR.indexOf(f.ilj[1])]],
    signs, good: good.map(s => s.a), bad: signs.filter(s => s.kind === "bad").map(s => s.a) };
};

if (require.main === module) console.log(JSON.stringify(module.exports(process.argv[2]), null, 1));
