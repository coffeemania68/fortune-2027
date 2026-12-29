/* 연생별 월운세의 글 파일 셋: 대본, 틱톡글, 스레드글. 사용법: node month-texts.js 1972 1  →  out/kit/<이름>/
   화면과 목소리는 kit/make.js month 가 만들고, 끝인사는 kit/config.json 의 endings 를 같이 씀 */
const fs = require("fs"), path = require("path"), build = require("./kit/content"), SCRIPTS = require("./month-scripts"), { forPlatform } = require("./kit/render");
const [born, month] = process.argv.slice(2).map(Number), S = SCRIPTS[`${born}-${month}`] || SCRIPTS[born], source = build.month([born, month]), C = forPlatform(source, "tiktok");
const [cover, ...pages] = C.pages, cta = pages.pop(), yy = String(born).slice(2), animal = C.who.split(" ")[1], plain = t => t.replace(/\*/g, "");
const out = path.join(__dirname, "out/kit", C.id); fs.mkdirSync(out, { recursive: true });
const secs = pages.flatMap(s => [`[${s.head.replace("\n", " ")}${s.points ? ` ${s.points}점` : ""}]`, ...s.paras.map(plain), ""]);
/* 근거를 따로 안 적은 대본은 그 연생에 해당하는 사이트 풀이를 그대로 붙임 */
const auto = () => { const { site } = require("./data"), L = require("./month-series").luck(born, month), i = site.SIP_KEY.indexOf(L.key), A = build.TTI[0][(born - 4) % 12];
  return [`${month}월 ${L.key}: ${site.SIP_MONTH[i]}`, `재물: ${site.SIP_MONEY[i]}`, `일: ${site.SIP_WORK[i]}`, `${A.name}띠 성격: ${A.self}`, `${A.name}띠 재물: ${A.money}`, `${A.name}띠 일: ${A.work}`, `${A.name}띠 가족: ${A.home}`, `${A.name}띠 건강: ${A.health}`]; };
const lucky = cta.lucky.map(l => l.join(" ")).join(" / ");
fs.writeFileSync(out + "/대본.txt", "\ufeff" + [`${C.who} 2027년 ${month}월 총운세 대본`, "", "[첫 문장]", ...cover.say.map(t => t.replace(" 년생, ", "년생 ")), "", ...secs, `[행운] ${lucky}`, "", "[끝인사]", ...cta.paras.map(plain), "(화면에는 두 줄만: " + cta.show.join(" / ") + ")", "", "[사이트 근거]", ...(S.basis || auto()).map(b => "- " + b)].join("\r\n"));
fs.writeFileSync(out + "/틱톡글.txt", `${C.who} 2027년 ${month}월 운세
${S.cover.replace("\n", " ")}
댓글에 ‘${yy}년생 복 받습니다’ 남기고 ${month}월 운 꼭 받아가세요. 가족 사주도 남기시면 순서대로 올려드릴게요.
1월생과 2월 4일 전 생일은 앞의 띠로 보세요. 재미로 보는 운세이고, 목소리는 AI로 만들었어요.
#${yy}년생 #${animal} #${animal}운세 #2027년운세 #${month}월운세
`);
fs.writeFileSync(out + "/스레드글.txt", `${S.threads}
댓글에 "${yy}년생 복 받습니다" 남기고 ${month}월 운 꼭 받아 가. 가족 띠도 남기면 순서대로 올려 줄게.
#띠별운세

(첫 댓글)
재미로 보는 운세야. 1월생이랑 2월 4일 전 생일은 앞의 띠로 봐.
`);
