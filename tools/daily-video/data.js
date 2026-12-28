/* 날짜 하나의 대본. 좋은 날/무난한 날/조심할 날은 사이트의 오늘의 운세(dailyFortune)와 같은 일진 계산을 씁니다. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const X = require("./lines");

const src = fs.readFileSync(path.join(__dirname, "../../js/saju.js"), "utf8");
const site = vm.runInNewContext(
  src + ";({dailyFortune, D_REL, STEMS, BR, ANIMALS, sipOf, SIP_MONTH, SIP_MONEY, SIP_WORK, SIP_KEY, SIP_SCORE, FORT, LUCKY_EL, STEM_EL})",
  { window: {}, document: { addEventListener() {}, getElementById: () => null, querySelectorAll: () => [] }, console });

const EPOCH = [2026, 11, 27];             // 연재 첫날
const REL_RANK = { "합": 2, "삼합": 1 };

/* 주제마다 형편 2개 × 권하는 말 2개. 첫날부터 차례로 계산해, 가장 오래전에 쓴 조합부터 고릅니다. */
const COMBOS = Object.fromEntries(["good", "mid", "bad"].map(k => [k, X[k].flatMap((t, theme) =>
  [[0, 0], [1, 1], [0, 1], [1, 0]].map(([p, q], v) => ({ theme, v, text: [t[0][p], t[1][q]] })))
  .sort((a, b) => a.v - b.v || a.theme - b.theme)]));

function pickLines(date) {
  const days = Math.round((date - new Date(...EPOCH)) / 864e5);
  if (days < 0) throw new Error("연재 첫날(2026-12-27)부터 만들 수 있어요.");
  const last = new Map(), said = new Map(), mine = new Map();
  let out;
  for (let n = 0; n <= days; n++) {
    const d = new Date(EPOCH[0], EPOCH[1], EPOCH[2] + n), used = {};
    out = site.ANIMALS.map((_, a) => {
      const kind = site.D_REL[site.dailyFortune(a, d).rel][0], themes = used[kind] ||= new Set();
      const cost = c => {                 // 클수록 피함: 어제오늘 쓴 문장, 이 띠가 최근에 받은 주제
        const ago = m => k => n - (m.get(k) ?? -99);
        return (Math.min(...c.text.map(ago(said))) <= 1 ? 1000 : 0) + (ago(mine)(a + kind + c.theme) < 5 ? 100 : 0) - Math.min(90, ago(last)(kind + c.theme + c.v));
      };
      const c = COMBOS[kind].filter(c => !themes.has(c.theme)).reduce((p, q) => (cost(q) < cost(p) ? q : p));
      themes.add(c.theme);
      last.set(kind + c.theme + c.v, n); mine.set(a + kind + c.theme, n); c.text.forEach(t => said.set(t, n));
      return c.text;
    });
  }
  return out;
}

const birthYears = a => {
  const ys = [];
  for (let y = 1940; y <= 1999; y++) if ((y - 4) % 12 === a) ys.push(String(y).slice(2));
  return ys;
};

module.exports = function day(ymd) {
  const [y, m, d] = ymd.split("-").map(Number), date = new Date(y, m - 1, d), lines = pickLines(date);
  const f = site.dailyFortune(0, date), stem = site.STEMS.indexOf(f.ilj[0]);
  const signs = site.ANIMALS.map((name, a) => {
    const s = site.dailyFortune(a, date);
    return { a, name: name + "띠", years: birthYears(a), stars: s.stars, rel: s.rel, kind: site.D_REL[s.rel][0], text: lines[a] };
  });
  const best = signs.filter(s => s.kind === "good").sort((p, q) => q.stars - p.stars || REL_RANK[q.rel] - REL_RANK[p.rel])[0];
  return { ymd, m, d, w: f.w, ilj: f.ilj, stem, best, signs,
    total: [`오늘은 ${f.ilj}일.`, X.STEM[stem], X.BRANCH[site.BR.indexOf(f.ilj[1])]] };
};
module.exports.site = site;

if (require.main === module) console.log(JSON.stringify(module.exports(process.argv[2]), null, 1));
