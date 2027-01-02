/* 영상 한 편의 장면 목록. dayScript: 매일 총운+열두 띠, yearScript: 태어난 해 하나의 2027년 운세 */
const path = require("path"), { execFileSync } = require("child_process");
const day = require("./data"), { site } = day, toFormal = require("./formal");

const NUM = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
const sino = n => (n > 19 ? NUM[Math.floor(n / 10)] : "") + (n > 9 ? "십" : "") + NUM[n % 10];
/* ‘받습니다’ 앞뒤로 살짝 쉬어야 "봤습니다"로 들리지 않음 */
/* 목소리가 숫자를 바르게 읽도록 한글로 바꿈: 2025년 → 이천이십오년 */
const HOUR = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열", "열한", "열두"];
exports.speakable = t => t.replace(/ ?‘([^’]*)’/g, ", $1!").replace(/(\d{1,2})시/g, (_, h) => HOUR[h] + " 시").replace(/\d{4}/g, n => (n[0] > 1 ? NUM[n[0]] : "") + "천" + (n[1] > 0 ? NUM[n[1]] + "백" : "") + sino(Number(n.slice(2)))).replace(/\d{1,2}/g, n => sino(Number(n)));
const month = m => ({ 6: "유", 10: "시" }[m] || sino(m)) + "월";
const sentences = t => t.split(/(?<=[.?!]) /);

/* 엔딩 문구(2026-12-29 확정). 올리는 곳에 따라 동사가 바뀌고, 스레드에는 시간을 넣지 않음(전날 밤에 올라가서) */
const PLACE = { youtube: ["내일 아침 6시", "구독"], tiktok: ["내일 아침 6시", "팔로우"], threads: ["내일", "팔로우"] };
const ending = place => {
  const [when, verb] = PLACE[place];
  return ["글로 적어둬야 복이 내 것이 됩니다.", "좋아요로 기운 열어두세요.", "댓글에 아무 글자나 남기고 오늘의 운 꼭 받아가세요.", `${when} 운세도 바로 뜨게 ${verb} 눌러두세요.`];
};

/* 스레드용은 전날 밤에 올라가므로 "오늘"과 "내일"을 언제 봐도 맞는 말로 */
const anyDay = t => t.replace(/오늘/g, "이날").replace(/내일(?=로 | 쓸)/g, "다음 날");

/* place: tiktok · threads · youtube. 스레드용은 (남자 목소리, 말끝은 "~합니다", 제목은 "띠별 운세") */
/* 사주 앱 안내는 넣지 않음(2026-12-27 결정): 앱은 프로필 링크로만 알림 */
exports.dayScript = (ymd, place) => {
  const formal = place === "threads", D = day(ymd), end = ending(place);
  const F = formal ? t => toFormal(anyDay(t)) : t => t, title = formal ? "띠별 운세" : "오늘의 운세";
  const best = D.best.text[0].replace(/ 날이에요\.$/, "");
  return {
    name: `오늘의운세_${ymd}`, month: D.m, turn: D.d + (D.m === 12 ? 3 : 6),
    scenes: [
      /* 틱톡은 첫 2초에 많이 나가서(2027-01-02 분석) 날짜 대신 그날 가장 좋은 띠를 묻는 말로 시작 */
      place === "tiktok"
        ? { ask: `${best} 띠는 누구일까요?`, sub: `${D.m}월 ${D.d}일 ${title}`, say: `${best} 띠는 누구일까요?`, texts: D.total }
        : { head: `${D.m}월 ${D.d}일\n${title}`, say: `${month(D.m)} ${sino(D.d)}일, ${title}.`, texts: D.total.map(F) },
      ...D.signs.map(s => ({ head: `${s.name} 운세`, sub: s.years.join(" · ") + "년생", say: `${s.name} 운세.`, texts: s.text.map(F) })),
      { head: "글로 적어둬야\n복이 내 것이\n됩니다", say: end[0], texts: end.slice(1) }
    ],
    ...(formal ? {        // 스레드: 본문은 짧게, 나머지는 첫 댓글(타래)로. 링크는 넣지 않음. #오늘의운세 는 스레드 주제가 됨
      caption: `${D.m}월 ${D.d}일 띠별 운세입니다.\n영상으로 듣거나, 옆으로 넘겨 내 띠만 보십시오.\n#오늘의운세\n`,
      reply: `"${best}" 띠는 누구일까요?
${end.join("\n")}
1월생과 2월 4일 전 생일은 앞의 띠로 보십시오. 재미로 보는 운세이고, 목소리는 AI로 만들었습니다.
#띠별운세 #${D.m}월${D.d}일운세 #사주
`
    } : {
      caption: `내 띠로 보는 ${D.m}월 ${D.d}일 하루 운세예요.
"${best}" 띠는 누구일까요?
${end.join("\n")}
1월생과 2월 4일 전 생일은 앞의 띠로 보세요. 재미로 보는 운세이고, 목소리는 AI로 만들었어요.
#오늘의운세 #띠별운세 #${D.m}월${D.d}일운세 #사주
`
    })
  };
};

/* 내용은 사이트에 있는 글(tools/build_tti.py 의 띠별 풀이, js/saju.js 의 재물·월별 풀이)을 그대로 씁니다.
   앱은 태어난 날까지 보지만 여기서는 태어난 해의 천간·지지만 봅니다. */
exports.yearScript = born => {
  const y = Number(born), stem = (y - 4) % 10, a = (y - 4) % 12, yy = String(y).slice(2);
  const tti = JSON.parse(execFileSync("python3", ["-c",
    "import json,sys; sys.path.insert(0, sys.argv[1]); import build_tti as T; print(json.dumps([T.ANIMALS[int(sys.argv[2])], T.YEAR_LINE]))",
    path.join(__dirname, ".."), String(a)]));
  /* 한자 괄호는 읽기 어려워 빼고, 새해 전에 올려도 맞도록 "올해·내년"을 바꿈 */
  const plain = t => t.replace(/\([^)]*\)/g, "").replace(/올해/g, "새해").replace(/내년/g, "그다음 해").replace(/12띠/g, "열두 띠");
  const T = Object.fromEntries(Object.entries(tti[0]).map(([k, v]) => [k, typeof v === "string" ? sentences(plain(v)) : v]));
  const sip = site.sipOf(stem, 3), who = `${yy}년생 ${T.name}띠`;
  const born10 = sino(Number(yy));
  const months = Array.from({ length: 11 }, (_, k) => {
    const s = site.sipOf(stem, (8 + k) % 10);
    return { head: `${k + 2}월`, say: `${month(k + 2)}.`, texts: sentences(site.SIP_MONTH[s]) };
  });
  return {
    name: `2027년운세_${y}년생`, month: 1, turn: y,
    scenes: [
      { head: `${who}\n2027년 운세`, say: `${born10}년생 ${T.name}띠, 이천이십칠년 운세.`, texts: sentences(plain(tti[1][sip])) },
      { head: "새해 흐름", say: "새해 흐름.", texts: T.total },
      { head: "돈", say: "돈.", texts: sentences(plain(site.SIP_MONEY[sip])) },
      { head: "가족", say: "가족.", texts: T.home },
      { head: "건강", say: "건강.", texts: T.health },
      ...months,
      { head: `${yy}년생이세요?`, say: `${born10}년생이세요?`, texts: ["댓글로 남겨 주세요.", "가족 중에 있으면 보내 주세요."] }
    ],
    caption: `${who}, 2027년 정미년 운세예요. 2월부터 12월까지 달마다 봐요.
${yy}년생이세요? 댓글로 남겨 주세요. 가족 중에 있으면 보내 주세요.
1월생과 2월 4일 전 생일은 앞의 띠로 보세요. 재미로 보는 운세이고, 목소리는 AI로 만들었어요.
#${yy}년생 #${T.name}띠 #2027년운세 #신년운세
`
  };
};
