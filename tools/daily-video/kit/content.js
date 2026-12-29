/* 원천 데이터 → 콘텐츠 JSON. 카드·짧은 영상·합본이 모두 이 JSON 하나를 읽음.
   운세 말은 사이트 데이터(js/saju.js, tools/build_tti.py)와 lines.js, month-scripts.js 에 있는 것만 씀.
   pages: 카드 순서대로. video: 영상에서만 순서가 다를 때. 글의 *별표*는 강조색 */
const path = require("path"), { execFileSync } = require("child_process");
const day = require("../data"), { site } = day, X = require("../lines"), SCRIPTS = require("../month-scripts"), { luck } = require("../month-series");
const TTI = JSON.parse(execFileSync("python3", ["-B", "-c", "import json,sys;sys.path.insert(0,sys.argv[1]);import build_tti as T;print(json.dumps([T.ANIMALS,T.YEAR_LINE]))", path.join(__dirname, "../..")]));
const plain = t => t.replace(/\([^)]*\)/g, "").replace(/올해/g, "새해"), cut = t => plain(t).split(/(?<=[.?!]) /);
const COLOR = { 초록: "초록색", 노랑: "노란색", 빨강: "빨간색", 파랑: "파란색" };
const yy = y => String(y).slice(2), colorName = c => { const n = c.split(", ")[0]; return COLOR[n] || n; };
const animalOf = y => (y - 4) % 12, ZODIAC = [..."🐀🐂🐅🐇🐉🐍🐎🐐🐒🐓🐕🐖"];
/* 끝 문구는 config.json 의 endings (사용자 2026-12-29: 댓글은 "아무 글자나"로 쉽게). {follow}는 render.js 에서 플랫폼에 맞게 구독/팔로우로 바뀜 */
const { endings } = require("./config.json");
const luckyEnd = (luckName, L) => ({ type: "cta", lucky: [["행운 숫자", L.nums], ["행운 색", colorName(L.color)]], paras: endings.year.map(t => t.replace("{luck}", luckName)) });

/* 조심할 띠의 그날 주제(lines.js bad 순서)마다 표지 질문과 짧은 답. 앞에 있는 것이 먼저 쓰임 */
const HOOK = [[0, "지갑 열면 손해 보는 띠"], [7, "부탁 거절해야 하는 띠"], [2, "서두르면 손해 보는 띠"], [1, "말 한마디 조심할 띠"],
  [3, "식구와 부딪치기 쉬운 띠"], [6, "깜빡하기 쉬운 띠"], [5, "걱정을 내려놓아야 할 띠"], [4, "푹 쉬어야 하는 띠"]];

function daily(ymd) {
  const D = day(ymd), of = k => D.signs.filter(s => s.kind === k).sort((a, b) => b.stars - a.stars);
  const good = of("good"), bad = of("bad"), theme = s => X.bad.findIndex(t => t[0].includes(s.text[0]));
  const [t, q] = HOOK.find(([t]) => bad.some(s => theme(s) === t)), answer = bad.find(s => theme(s) === t);
  const row = s => ({ name: s.name, years: s.years.slice(1).join("·") + "년생", kind: s.kind, text: s.text.join(" ") });
  const all = [...good, ...of("mid"), ...bad.filter(s => s !== answer), answer].map(row);        // 표지 질문의 답은 맨 끝
  const cover = { type: "cover", title: [["오늘 웃는 띠", "main"], ["*VS* 조심할 띠", "accent"]], sub: `오늘 ${q}는?`, say: [`${D.m}월 ${D.d}일. 오늘 웃는 띠와 조심할 띠.`, `오늘 ${q}는?`] };
  const names = l => l.map(s => s.name);
  return { kind: "daily", id: `오늘의운세_${ymd}`, banner: `${D.m}월 ${D.d}일 오늘의 운세`,
    pages: [cover, ...[0, 3, 6, 9].map(i => ({ type: "signs", items: all.slice(i, i + 3) })),
      { type: "cta", stamp: "오늘의 운", paras: endings.daily }],
    video: [cover,
      { type: "names", head: "오늘 웃는 띠", names: names(good), paras: [`가장 크게 웃는 띠는 *${D.best.name}*!`, ...D.best.text] },
      { type: "names", head: "오늘 조심할 띠", tone: "bad", names: names(bad), paras: [`${q}는 *${answer.name}*!`, answer.text[1]] },
      { type: "cta", stamp: "오늘의 운", paras: endings.daily }] };
}

function month(born, m) {
  const S = SCRIPTS[`${born}-${m}`] || SCRIPTS[born]; if (!S || JSON.stringify(S).includes(`${3 - m}월`)) throw new Error(`${born}년생 ${m}월 대본이 아직 없어요 (month-scripts.js).`);
  const L = luck(born, m), a = animalOf(born), pts = { ...L, family: TTI[0][a].stars }, who = `${born}년생 ${L.animal}띠`;
  const fill = t => t.replace("{stamp}", `${yy(born)}년생 복 받습니다`).replace("{luck}", `${m}월 운`);
  /* 한 컷에 주제 하나. care.show 는 화면에만 쓰는 짧은 말이고, 목소리는 paras 를 다 읽음 */
  const pages = [{ type: "cover", year: `${born}년생`, sign: `${L.animal}띠`, stars: [["재물", L.money], ["일", L.work]], sub: S.cover, say: [`${yy(born)} 년생, ${L.animal}띠 분들.`, S.cover.replace("\n", " ")] },
    ...S.topics.map(([head, k, paras]) => ({ type: "topic", head, points: pts[k], paras })),
    { type: "care", head: S.careHead, paras: S.care, show: S.careShow }, ...(S.health ? [{ type: "topic", head: "건강", paras: [S.health] }] : []),
    { type: "cta", lucky: [["행운 숫자", L.nums], ["행운 색", colorName(L.color)]], paras: endings.month.map(fill), show: endings.monthShow.map(fill) }];
  return { kind: "month", voice: S.voice, id: `${born}_${L.animal}띠_2027-${String(m).padStart(2, "0")}`, banner: `2027년 ${m}월 총운세`, who,
    pages: pages.map((p, i) => ({ ...p, no: i + 1, total: pages.length })) };
}

/* 2027년(정미년) 2월~12월의 달 기운을 태어난 해로 계산해 좋은 달 둘, 조심할 달 둘을 고름. month-series.js 와 같은 식 */
function yearMonths(born) {
  const st = (born - 4) % 10, br = animalOf(born), HAP = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  return Array.from({ length: 11 }, (_, k) => {
    const m = k + 2, b = m % 12, sip = site.sipOf(st, (8 + k) % 10);
    return { m, score: site.SIP_SCORE[sip] + (HAP[br] === b ? 6 : 0) - ((br + 6) % 12 === b ? 8 : 0), line: site.SIP_MONTH[sip] };
  }).sort((p, q) => q.score - p.score || p.m - q.m);
}
/* posted: 올리는 날. 새해 첫날부터는 "2027년" 대신 "올 한 해" */
function newyear(born, posted = "2026-12-31") {
  const a = animalOf(born), T = TTI[0][a], sip = site.sipOf((born - 4) % 10, 3), M = yearMonths(born), who = `${born}년생 ${T.name}띠`;
  const pick = l => l.sort((p, q) => p.m - q.m).map(x => ({ head: `${x.m}월`, paras: [x.line] })), when = posted >= "2027-01-01" ? "올 한 해," : "2027년,";
  return { kind: "newyear", id: `${born}_${T.name}띠_2027신년`, banner: "2027년 신년 총운세", who, born, zodiac: ZODIAC[a],
    pages: [{ type: "cover", title: [[`${born}년생`, "main"], [`${T.name}띠`, "accent"]], art: ZODIAC[a], sub: `${when} 언제 웃고\n언제 조심할까?`, say: [`${yy(born)}년생 ${T.name}띠 분들.`, `${when} 언제 웃고 언제 조심할까?`] },
      { type: "page", secs: [{ head: "한 해 흐름", paras: cut(TTI[1][sip]) }, { head: "돈", paras: cut(site.SIP_MONEY[sip]) }] },
      { type: "page", title: "웃는 달", secs: pick(M.slice(0, 2)) }, { type: "page", title: "조심할 달", tone: "bad", secs: pick(M.slice(-2)) }, luckyEnd("새해 운", luck(born, 1))] };
}

/* 그 달의 지지와 합·삼합인 세 띠. 합이 1위, 나머지는 사이트의 2027년 띠별 별점 순 */
function top3(m) {
  const b = m % 12, HAP = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2], stars = a => TTI[0][a].stars;
  const rank = [HAP[b], ...[(b + 4) % 12, (b + 8) % 12].sort((p, q) => stars(q) - stars(p) || p - q)];
  const rows = rank.map((a, i) => {
    const [says, todo] = X.good[i], years = []; for (let y = 1950; y < 2000; y++) if (animalOf(y) === a) years.push(yy(y));
    return { type: "rank", n: i + 1, name: TTI[0][a].name + "띠", zodiac: ZODIAC[a], years: years.join("·") + "년생",
      paras: [`${m}월 기운과 ${i ? "힘을 합치는" : "가장 잘 맞는"} 띠예요.`, says[m % 2 ? 0 : 1].replace("날이에요", "달이에요"), todo[0]] };
  });
  const end = { type: "cta", stamp: "대박 운", paras: endings.top3 };
  const cover = { type: "cover", title: [["1등은", "main"], ["무슨 띠?", "accent"]], sub: "내 띠 있을까?\n3위부터 공개!", say: [`${m}월 대박 띠, 1등은 무슨 띠?`, "3위부터 공개!"] };
  rows.reverse();
  return { kind: "top3", id: `대박띠TOP3_2027-${String(m).padStart(2, "0")}`, banner: `${m}월 대박 띠 TOP 3`,
    pages: [cover, ...rows, end], video: [cover, ...rows.map(r => ({ ...r, paras: [r.paras[1]] })), end] };
}
module.exports = { daily: ([d]) => daily(d), month: ([y, m]) => month(+y, +m), newyear: ([y, posted]) => newyear(+y, posted), top3: ([m]) => top3(+m) };
if (require.main === module) console.log(JSON.stringify(module.exports[process.argv[2]](process.argv.slice(3)), null, 1));
Object.defineProperty(module.exports, "TTI", { value: TTI });      // 종류 목록에는 안 나오게
