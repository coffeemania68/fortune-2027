/* 영상 한 편의 장면 목록. dayScript: 매일 총운+열두 띠, yearScript: 태어난 해 하나의 2027년 운세 */
const path = require("path"), { execFileSync } = require("child_process");
const day = require("./data"), { site } = day;

const NUM = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
const sino = n => (n > 19 ? NUM[Math.floor(n / 10)] : "") + (n > 9 ? "십" : "") + NUM[n % 10];
/* 목소리가 숫자를 바르게 읽도록 한글로 바꿈: 2025년 → 이천이십오년 */
exports.speakable = t => t.replace(/\d{4}/g, n => (n[0] > 1 ? NUM[n[0]] : "") + "천" + (n[1] > 0 ? NUM[n[1]] + "백" : "") + sino(Number(n.slice(2)))).replace(/\d{1,2}/g, n => sino(Number(n)));
const month = m => ({ 6: "유", 10: "시" }[m] || sino(m)) + "월";
const sentences = t => t.split(/(?<=[.?!]) /);

/* 올리는 곳마다 시간이 달라서 끝인사와 설명글이 다름. 끝인사는 날마다 하나씩 바뀜 */
const PLACES = {
  tiktok: {                                            // 그날 아침 6시
    head: "매일 아침 6시에\n올라와요", say: "매일 아침 여섯 시에 올라와요.",
    hello: ["하루 시작을 저희와 함께해요.", "내일 아침도 저희와 같이 시작해요.", "아침마다 운세 하나로 같이 시작해요."],
    line: "매일 아침 6시에 올라와요. 팔로우하고 하루를 같이 시작해요.", tags: D => `#오늘의운세 #띠별운세 #${D.m}월${D.d}일운세 #사주`
  },
  threads: {                                           // 전날 밤 9시
    head: "매일 밤 9시에\n올라와요", say: "매일 밤 아홉 시에 올라와요.",
    hello: ["내일 운세를 미리 보고 주무세요.", "내일 하루를 저희와 같이 준비해요.", "주무시기 전에 내일 운세를 보세요."],
    line: "매일 밤 9시에 다음 날 운세가 올라와요. 팔로우하고 미리 보세요.", tags: () => "#오늘의운세"
  }
};

exports.dayScript = (ymd, place = "tiktok") => {
  const P = PLACES[place];
  const D = day(ymd), nth = Math.floor((Date.parse(ymd) - Date.parse("2026-12-27")) / 864e5);
  return {
    name: `오늘의운세_${ymd}`, month: D.m, turn: D.d + (D.m === 12 ? 3 : 6),
    scenes: [
      { head: `${D.m}월 ${D.d}일\n오늘의 운세`, say: `${month(D.m)} ${sino(D.d)}일, 오늘의 운세.`, texts: D.total },
      ...D.signs.map(s => ({ head: `${s.name} 운세`, sub: s.years.join(" · ") + "년생", say: `${s.name} 운세.`, texts: s.text })),
      { head: "무슨 띠세요?", say: "무슨 띠세요?", texts: ["댓글로 남겨 주세요."] },
      { head: "내 생일로 보는\n2027년 운세", sub: "saju.mypawstory.com", say: "내 생일로 보는 이천이십칠년 운세.", texts: ["무료 앱에서 볼 수 있어요."] },
      { head: P.head, say: P.say, texts: [P.hello[nth % P.hello.length], "팔로우와 좋아요 부탁드려요."] }
    ],
    caption: `내 띠로 보는 ${D.m}월 ${D.d}일 하루 운세예요.
"${D.best.text[0].replace(/ 날이에요\.$/, "")}" 띠는 누구일까요?
무슨 띠세요? 댓글로 남겨 주세요.
${P.line}
내 생일로 보는 2027년 운세는 saju.mypawstory.com 에서 무료로 볼 수 있어요.
1월생과 2월 4일 전 생일은 앞의 띠로 보세요. 재미로 보는 운세이고, 목소리는 AI로 만들었어요.
${P.tags(D)}
`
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
