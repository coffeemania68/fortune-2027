/* 신년운세(사주) 계산과 답지 내용 그리기. 화면 이동·버튼은 app.js 에 있습니다. */
/* ====== 여기만 바꾸면 됩니다 ====== */
const APP_URL  = "https://dream.mypawstory.com";       // 꿈해몽 앱
const BLOG_URL = "https://dream.mypawstory.com/blog/";  // 꿈해몽 블로그
const SITE_URL = "https://saju.mypawstory.com/";                  // 공유 링크 주소
/* ================================== */

const STEMS = ["갑","을","병","정","무","기","경","신","임","계"];
const STEMS_H = ["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
const BR = ["자","축","인","묘","진","사","오","미","신","유","술","해"];
const BR_H = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
const STEM_EL = [0,0,1,1,2,2,3,3,4,4];             // 0목 1화 2토 3금 4수
const BR_EL   = [4,2,0,0,2,1,1,2,3,3,2,4];
const EL = ["목(木)","화(火)","토(土)","금(金)","수(水)"];
const EL_S = ["목","화","토","금","수"];
const TTI_SLUG = ["rat","cow","tiger","rabbit","dragon","snake","horse","sheep","monkey","chicken","dog","pig"];  // 띠별 페이지 주소 (tti/<slug>/)
const ANIMALS = ["쥐","소","호랑이","토끼","용","뱀","말","양","원숭이","닭","개","돼지"];
const HOURS = ["자시 (23:30~01:29)","축시 (01:30~03:29)","인시 (03:30~05:29)","묘시 (05:30~07:29)","진시 (07:30~09:29)","사시 (09:30~11:29)","오시 (11:30~13:29)","미시 (13:30~15:29)","신시 (15:30~17:29)","유시 (17:30~19:29)","술시 (19:30~21:29)","해시 (21:30~23:29)"];

const SELF = [
 "갑목 일간은 큰 나무처럼 곧고 추진력이 있어요. 한 번 정한 방향으로 밀고 나가는 힘이 장점이고, 굽히기 싫어하는 고집은 조심할 점이에요.",
 "을목 일간은 덩굴과 풀처럼 유연하고 적응이 빨라요. 사람 사이를 부드럽게 이어 주는 재주가 있지만 속으로 끙끙 앓는 편이에요.",
 "병화 일간은 태양처럼 밝고 숨김이 없어요. 어디서든 분위기를 띄우는 매력이 있고, 열정이 앞서 마무리가 약해질 때가 있어요.",
 "정화 일간은 촛불처럼 섬세하고 따뜻해요. 집중력과 감수성이 좋고, 마음에 오래 담아 두는 습관이 부담이 될 수 있어요.",
 "무토 일간은 큰 산처럼 믿음직하고 묵직해요. 책임감이 강해 주변이 의지하지만 변화에는 느린 편이에요.",
 "기토 일간은 논밭처럼 포용력이 있고 현실 감각이 좋아요. 챙기는 일을 잘하지만 자기 몫을 뒤로 미루기 쉬워요.",
 "경금 일간은 바위나 쇠처럼 결단력이 강하고 의리가 있어요. 말이 직설적이어서 오해를 사기도 해요.",
 "신금 일간은 보석처럼 예민하고 깔끔해요. 안목과 완성도에 대한 욕심이 크고, 자존심이 상처받기 쉬워요.",
 "임수 일간은 큰 강처럼 스케일이 크고 자유로워요. 생각이 깊고 아이디어가 많지만 마음이 쉽게 흩어질 수 있어요.",
 "계수 일간은 이슬비처럼 조용하고 영리해요. 눈치와 직감이 좋고, 걱정을 미리 끌어다 하는 경향이 있어요."
];

// 십성 순서: 0비견 1겁재 2식신 3상관 4편재 5정재 6편관 7정관 8편인 9정인
const SIP = ["비견","겁재","식신","상관","편재","정재","편관","정관","편인","정인"];
const SIP_YEAR = [
 "올해 정화는 나에게 비견이에요. 주관이 뚜렷해지고 독립심이 커져요. 동업보다 내가 주도권을 쥘 수 있는 자리가 맞아요.",
 "올해 정화는 나에게 겁재예요. 경쟁과 지출이 같이 늘어요. 승부욕이 성과가 되려면 돈 관리 원칙이 필요해요.",
 "올해 정화는 나에게 식신이에요. 먹고 즐기고 만드는 복이 따라요. 안정적인 결과물과 건강한 생활 리듬이 열려요.",
 "올해 정화는 나에게 상관이에요. 재능과 말솜씨가 폭발하지만 어른이나 상사와 마찰하기 쉬워요. 표현의 수위를 조절하세요.",
 "올해 정화는 나에게 편재예요. 큰 돈이 움직이는 해예요. 사업, 투자, 영업 기회가 크고 기복도 커요.",
 "올해 정화는 나에게 정재예요. 꾸준한 수입과 저축처럼 알뜰한 재물이 쌓여요. 성실함이 그대로 돈이 돼요.",
 "올해 정화는 나에게 편관이에요. 도전과 시련이 같이 와요. 압박은 크지만 이겨 내면 실력과 직위가 올라가요.",
 "올해 정화는 나에게 정관이에요. 명예와 평판, 안정된 직장운이 들어와요. 규칙을 지키는 사람이 인정받아요.",
 "올해 정화는 나에게 편인이에요. 독특한 공부와 직감, 영감이 열려요. 한 가지에 몰입하면 전문성이 생기지만 생각이 많아질 수 있어요.",
 "올해 정화는 나에게 정인이에요. 귀인, 문서, 학업의 복이에요. 자격, 계약, 이사 같은 일이 순조로워요."
];
const SIP_KEY = ["자립","경쟁","여유","표현","기회","저축","압박","명예","몰입","귀인"];
const SIP_MONTH = [
 "자신감이 커져요. 내 방식대로 밀어붙이기 좋아요.",
 "경쟁과 지출이 늘어요. 충동 결제는 한 번 더 생각하세요.",
 "여유와 즐거움이 생겨요. 취미, 창작, 맛집 나들이에 좋아요.",
 "말과 아이디어가 튀어요. 어른이나 가까운 사람에게는 말투를 부드럽게 하세요.",
 "돈이 움직이는 달이에요. 새 거래와 기회를 살펴보세요.",
 "알뜰하게 모이는 달이에요. 저축과 정산에 좋아요.",
 "압박과 일이 몰려요. 건강과 안전을 먼저 챙기세요.",
 "평판이 오르는 달이에요. 약속과 기한을 지키세요.",
 "생각이 깊어져요. 공부와 기획엔 좋고 결정은 천천히 하세요.",
 "도움과 문서운이 있어요. 계약, 시험, 신청에 유리해요."
];
const SIP_SCORE = [70,58,82,72,80,86,62,78,68,84];

// 합충 관계 (대상: 2027년 지지 미(未))
const REL_OF = {0:"해",1:"충",2:"평",3:"삼합",4:"평",5:"방합",6:"합",7:"복음",8:"평",9:"평",10:"형",11:"삼합"};
const REL_ADJ = {"합":4,"삼합":4,"방합":2,"충":-6,"형":-4,"해":-3,"복음":-1,"평":0};
const REL_TXT = {
 "합":"{S}가 올해 미(未)와 합을 이뤄 마음이 편하고 인연운이 따뜻해요. 관계와 계약에서 조율이 잘 돼요.",
 "삼합":"{S}가 해묘미 삼합의 기운으로 이어져 사람과 일이 한곳으로 모여요. 협력해서 얻는 이익이 커요.",
 "방합":"{S}가 남방 불의 기운과 이어져 활동성과 추진력이 커져요. 과열만 조심하세요.",
 "충":"{S}가 올해 미(未)와 충해요. 환경 변화와 이동수가 생겨 이사, 이직, 관계 정리 같은 변동이 올 수 있어요. 서두르지 말고 준비하세요.",
 "형":"{S}가 올해 미(未)와 형으로 얽혀요. 마음고생과 서류, 구설이 따라올 수 있으니 약속은 문서로 남기세요.",
 "해":"{S}가 올해 미(未)와 해(害) 관계예요. 가까운 사람과 서운함이 생기기 쉬우니 말 한마디를 부드럽게 하세요.",
 "복음":"{S}에 같은 미(未)가 겹쳐요. 하던 일이 반복되고 마음이 무거워질 수 있으니 새로운 루틴을 하나 시작하세요.",
 "평":"{S}와 올해 기운 사이에 큰 충돌은 없어요. 흐름을 있는 그대로 활용하면 돼요."
};
const HAP = {0:1,1:0,2:11,11:2,3:10,10:3,4:9,9:4,5:8,8:5,6:7,7:6};
const SAM = [[8,0,4],[11,3,7],[2,6,10],[5,9,1]];

const ELADV = [
 {lack:"성장과 시작의 기운이 부족해요. 식물을 가까이 두고, 산책이나 새 취미로 시작하는 힘을 채우세요.",over:"고집과 경직이 강해질 수 있어요. 한 박자 쉬고 유연하게 받아들여 보세요."},
 {lack:"열정과 표현의 기운이 부족해요. 밝은 조명, 가벼운 운동, 사람 만나는 시간으로 채우세요. 올해 불의 기운이 들어와 보충하기 좋은 해예요.",over:"열이 과해지기 쉬워요. 수분 섭취, 충분한 수면, 명상으로 식혀 주세요."},
 {lack:"안정감과 중심이 부족해요. 규칙적인 식사, 일상 루틴, 저축 습관으로 채우세요.",over:"생각이 무겁고 변화를 꺼리기 쉬워요. 가볍게 몸을 움직여 보세요."},
 {lack:"결단력과 마무리의 기운이 부족해요. 정리정돈, 규칙적인 운동, 기한 정하기로 채우세요.",over:"말과 태도가 날카로워질 수 있어요. 표현을 한 번 다듬어 보세요."},
 {lack:"유연함과 지혜의 기운이 부족해요. 물을 자주 마시고 독서와 충분한 휴식으로 채우세요.",over:"생각이 많아 결정이 늦어질 수 있어요. 작게라도 먼저 실행해 보세요."}
];
const LUCKY_EL = [
 {color:"초록, 연두",dir:"동쪽",num:"3, 8",food:"푸른 채소, 매실",item:"화분, 나무 소재 소품"},
 {color:"빨강, 주황",dir:"남쪽",num:"2, 7",food:"대추, 토마토, 쌉쌀한 차",item:"따뜻한 조명, 붉은 포인트 소품"},
 {color:"노랑, 베이지, 갈색",dir:"중앙, 남서쪽",num:"5, 10",food:"고구마, 단호박, 곡물",item:"도자기, 돌 소재 소품"},
 {color:"흰색, 은색, 금색",dir:"서쪽",num:"4, 9",food:"배, 도라지, 무, 양파",item:"금속 액세서리, 시계"},
 {color:"파랑, 검정, 남색",dir:"북쪽",num:"1, 6",food:"검은콩, 미역, 해조류",item:"물병, 유리 소품"}
];

// 유형 5종 (2027 정화 기준: 0비겁 1식상 2재성 3관성 4인성)
const FORT = [
 { type:"동료와 함께 크는 해", base:76, tags:["#협력","#경쟁관리","#인맥"],
   title:"사람이 곧 기회가 되는 한 해",
   summary:"나와 같은 불(火)의 기운이 가득한 해예요. 의욕과 에너지가 올라가고 사람들과의 연결이 늘어요.",
   total:"자신감이 올라가고 주변에서 함께하자는 제안이 늘어요. 혼자 버티기보다 팀을 꾸리거나 모임에 들어갈 때 일이 풀려요. 다만 고집과 경쟁심이 같이 커지니 한 걸음 양보하는 태도가 필요해요.",
   money:"수입은 늘 수 있지만 지출도 함께 커져요. 지인에게 돈을 빌려주거나 보증을 서는 일은 피하고, 공동 투자는 금액과 책임을 문서로 정리해 두세요.",
   love:"기존 인연과는 서로 바라는 게 부딪힐 수 있어요. 솔직하게 말하되 이기려 하지 마세요. 솔로라면 친구 모임이나 소개에서 인연이 닿아요.",
   work:"동료, 파트너와의 협업에서 성과가 나요. 반면 비슷한 위치의 사람과 경쟁 구도가 생기기 쉬우니 역할을 분명히 나누세요. 공부는 스터디가 효과적이에요.",
   health:"열이 오르기 쉬운 해예요. 두통, 불면, 눈 피로, 혈압에 신경 쓰고 수분 섭취와 가벼운 유산소를 꾸준히 해 주세요.",
   advice:"혼자 이기려 하지 말고 같이 이기세요.",
   off:[-4,0,2,-3],
   todo:["모임, 스터디, 팀 활동에 참여하기","동업과 협업은 역할과 몫을 문서로 정리","운동으로 열 에너지 풀기"],
   avoid:["보증과 돈 거래","양보 없는 말싸움","승부욕에 따른 무리한 지출"],
   dream:["불이 크게 타오르는 꿈: 에너지와 열정이 커지는 신호로 읽어요","친구와 함께 길을 걷는 꿈: 좋은 협력자를 만날 암시예요","높은 곳에 오르는 꿈: 목표 달성과 상승의 상징이에요","같은 옷을 입은 사람들이 모인 꿈: 소속과 팀운이 강해져요","맑은 날 달리는 꿈: 막힌 일이 시원하게 풀려요"] },
 { type:"재능이 터지는 해", base:84, tags:["#표현","#재능폭발","#새도전"],
   title:"표현하면 길이 열리는 한 해",
   summary:"내가 키워 온 능력이 불(火)로 피어나는 해예요. 말, 글, 기술, 아이디어가 돈과 인정으로 이어져요.",
   total:"숨겨 둔 재능이 밖으로 드러나는 시기예요. 콘텐츠, 발표, 창작, 영업처럼 표현하는 일에서 좋은 결과가 나요. 움직임이 많아지는 만큼 말실수와 과로만 조심하면 올해는 기세를 탑니다.",
   money:"아이디어가 수입으로 연결돼요. 부업이나 프리랜서 일, 판매 활동이 잘 풀려요. 기분에 따른 충동구매와 큰 지출은 상반기에 한 번 점검하세요.",
   love:"표현력이 좋아져서 호감을 얻기 쉬워요. 솔로는 활동 범위를 넓힐수록 인연이 늘어요. 연인 사이에서는 농담이 상처가 되지 않도록 말투를 살피세요.",
   work:"새 프로젝트나 이직, 창업 같은 시도에 유리해요. 포트폴리오를 만들고 외부에 공개하세요. 학업은 발표와 실기 쪽이 강해요.",
   health:"에너지를 쓰는 만큼 소모도 커요. 목, 성대, 눈과 수면 리듬을 관리하고, 일정 사이에 쉬는 시간을 넣으세요.",
   advice:"완벽해지기 전에 먼저 내놓으세요.",
   off:[4,2,3,-4],
   todo:["작품, 콘텐츠, 포트폴리오 공개하기","새 기술이나 부업 시작하기","말하기 전에 한 번 숨 고르기"],
   avoid:["술자리 말실수","충동구매","일정 과다로 잠 줄이기"],
   dream:["노래하거나 무대에 서는 꿈: 재능이 인정받을 징조예요","글을 쓰거나 그림을 그리는 꿈: 아이디어가 결실을 맺어요","꽃이 활짝 핀 꿈: 성과와 기쁨이 찾아와요","새가 하늘로 날아오르는 꿈: 활동 영역이 넓어져요","불꽃놀이를 보는 꿈: 이름이 알려지고 주목받아요"] },
 { type:"재물이 들어오는 해", base:80, tags:["#재물운","#실속","#책임"],
   title:"현실의 열매를 거두는 한 해",
   summary:"내가 다스리는 불(火)이 재물의 기운이에요. 돈과 성과가 눈에 보이지만 그만큼 책임도 따라와요.",
   total:"실속이 있는 해예요. 노력한 만큼 수입, 성과, 평가로 돌아오고 새 거래나 계약 기회도 생겨요. 욕심이 앞서면 몸이 먼저 지치니 일의 우선순위를 정하세요.",
   money:"수입 구조를 키우기 좋은 해예요. 월급 외 수입, 사업 확장, 부동산이나 저축 계획 모두 검토할 만해요. 단 빚을 내는 투자는 금물이고, 큰 결정은 상반기에 서두르지 마세요.",
   love:"인연이 늘어나는 해예요. 다만 일 때문에 연애가 뒤로 밀리기 쉬우니 바쁘더라도 연락과 만남의 시간을 따로 확보하세요. 결혼 이야기가 구체화되기도 해요.",
   work:"성과급, 승진, 영업 실적처럼 숫자로 증명되는 일에 강해요. 맡은 일이 늘지만 능력을 보여 줄 기회예요. 자격증이나 실무 공부는 바로 쓸모가 있어요.",
   health:"과로와 식사 불규칙으로 위장, 허리, 피로가 쌓이기 쉬워요. 일정이 빡빡할수록 식사 시간과 수면 시간을 지키세요.",
   advice:"벌 때 새는 돈부터 막으세요.",
   off:[8,1,3,-5],
   todo:["수입과 지출 구조 점검, 자동 저축","계약서와 견적을 꼼꼼히 확인","끼니와 수면 시간 지키기"],
   avoid:["빚을 낸 투자","일 욕심으로 건강 뒷전 두기","이익만 보고 사람 대하기"],
   dream:["돈이나 보물을 줍는 꿈: 재물운 상승의 대표적인 길몽이에요","곡식이 가득 찬 창고 꿈: 한 해의 수확을 뜻해요","맑은 물이 집 안으로 들어오는 꿈: 재물과 기회가 들어와요","황금빛 과일을 따는 꿈: 노력의 결실을 거둬요","새 지갑이나 통장을 받는 꿈: 수입 구조가 새로워져요"] },
 { type:"책임과 시험의 해", base:68, tags:["#시험","#승진","#단련"],
   title:"단단해지면 올라서는 한 해",
   summary:"불(火)의 기운이 나를 단련하는 해예요. 압박은 있지만 버티면 직위, 평가, 자격이 따라와요.",
   total:"일과 사람에게서 받는 압박이 커지는 해예요. 규칙과 책임, 평가가 늘어 힘들지만 정면으로 해내면 신뢰와 자리를 얻어요. 무리하게 맞서기보다 절차와 원칙을 지키는 쪽이 이득이에요.",
   money:"큰 투자보다 지키는 재무가 맞아요. 세금, 보험, 계약서 같은 서류를 점검하세요. 승진이나 직책 변화로 수입이 오를 수 있어요.",
   love:"상대의 기대나 주변의 시선이 부담으로 느껴질 수 있어요. 결혼, 약속 같은 결정은 서두르지 말고 대화로 맞추세요. 솔로는 성실하고 믿음직한 사람과 인연이 닿아요.",
   work:"시험, 승진, 평가, 자격 취득에 관심을 두기 좋아요. 상사나 조직의 요구가 커지지만 기록과 보고를 꼼꼼히 하면 인정받아요. 구설과 갈등은 증거와 기록으로 대응하세요.",
   health:"스트레스성 질환이 올 수 있어요. 어깨, 목, 소화기와 마음 건강을 챙기고, 일 외의 취미나 운동으로 숨 쉴 구멍을 만드세요.",
   advice:"참는 게 아니라 정리하는 해로 보세요.",
   off:[-1,-2,5,-6],
   todo:["자격증, 시험, 평가 준비 시작하기","업무 기록과 보고를 꼼꼼히 남기기","스트레스를 푸는 취미 하나 만들기"],
   avoid:["상사나 조직과 정면충돌","확인 없이 서명하기","혼자 끙끙 앓기"],
   dream:["시험을 보거나 합격하는 꿈: 노력이 평가받을 징조예요","높은 사람에게 칭찬받는 꿈: 승진과 인정의 암시예요","불을 끄거나 다스리는 꿈: 어려움을 이겨 낸다는 뜻이에요","무거운 짐을 지고 언덕을 오르는 꿈: 힘들지만 정상에 도달해요","제복이나 새 명찰을 받는 꿈: 직책과 역할이 바뀌어요"] },
 { type:"귀인이 돕는 해", base:82, tags:["#귀인","#문서운","#안정"],
   title:"도움 받고 채우는 한 해",
   summary:"불(火)이 나를 키우는 기운이 되는 해예요. 귀인, 문서, 학업, 자격에 운이 붙어요.",
   total:"주변의 도움과 후원이 따르는 안정적인 해예요. 공부, 계약, 문서, 이사, 자격 등 '문서운'이 좋아요. 편안한 만큼 게을러지기 쉬우니 목표를 정해 두세요.",
   money:"큰 폭의 수입 증가보다 안정적인 자산 형성에 유리해요. 부동산, 계약, 지원금, 장학금 같은 문서가 연결된 이득이 있어요. 서류를 꼼꼼히 읽으면 손해를 막아요.",
   love:"마음이 안정되고 서로를 챙기는 관계가 돼요. 오래된 연인은 결혼이나 동거 같은 다음 단계를 이야기하기 좋아요. 솔로는 소개나 어른의 추천으로 인연이 올 수 있어요.",
   work:"멘토나 선배의 도움, 시험, 자격, 학위에 강한 해예요. 이직과 이동도 조건이 좋은 곳으로 풀려요. 배움에 투자하면 내년 이후까지 이어져요.",
   health:"큰 문제는 없지만 몸이 편한 만큼 체중과 운동량이 변하기 쉬워요. 과식과 운동 부족만 조절하세요. 열이 많은 음식은 적당히 드세요.",
   advice:"받은 도움은 기록하고 곧 갚으세요.",
   off:[-3,4,2,3],
   todo:["멘토와 선배에게 먼저 연락하기","공부, 자격, 계약 일정 잡기","정기 운동 루틴 만들기"],
   avoid:["도움에만 기대는 태도","서류를 읽지 않고 도장 찍기","과식과 늘어지는 생활"],
   dream:["어른이나 스승이 도움을 주는 꿈: 귀인이 나타날 암시예요","집이나 새 방을 얻는 꿈: 안정과 문서운의 길몽이에요","책을 읽거나 문서에 도장을 찍는 꿈: 합격과 계약 성사를 뜻해요","따뜻한 이불이나 옷을 받는 꿈: 보호와 후원을 받아요","깨끗한 우물이나 샘을 발견하는 꿈: 배움과 지혜가 채워져요"] }
];
const LOVE_G = {
 M:["남성은 동료나 친구 모임에서 이성 인연이 생기기 쉬워요. 다만 경쟁자가 나타날 수 있어요.",
    "남성은 표현력이 좋아지고 활동 범위가 넓어져 이성에게 호감을 얻어요. 자녀나 집안일에서도 기쁨이 커요.",
    "남성에게는 재성이 아내와 연인의 별이라 올해 인연운이 가장 활발해요. 결혼이나 재결합 이야기가 나오기도 해요. 돈과 사랑을 함께 챙기세요.",
    "남성은 일과 책임이 커져 가정에 소홀해지기 쉬워요. 가족과 보내는 시간을 따로 정해 두세요.",
    "남성은 포근하게 감싸 주는 인연이 도와요. 마음이 안정되어 부부 사이도 편안해져요."],
 F:["여성은 친구, 동료와의 시간이 늘고 연인과는 자기주장이 부딪힐 수 있어요. 한 발 양보하면 풀려요.",
    "여성에게 식상은 자녀와 표현의 별이에요. 자녀 일로 기쁨이 크고, 표현이 늘어 매력이 살아나요.",
    "여성은 재물과 실속을 챙기는 해라 연애보다 현실 문제에 마음이 쏠려요. 가족 경제를 챙기면 관계도 단단해져요.",
    "여성에게는 관성이 남편과 연인의 별이라 올해 인연운이 활발해요. 결혼이나 진지한 만남이 이어지기도 해요. 상대의 기대가 부담되면 대화로 풀어요.",
    "여성은 주변 어른의 응원과 소개로 마음 편한 인연이 닿아요. 배우자와는 서로 챙기는 시기예요."]
};
const DM_YEAR = [
 "큰 나무(갑목)는 불을 피우는 땔감이에요. 올해 재능과 성과를 크게 드러내지만 기운이 빨리 소모되니 쉬어 가며 쓰세요.",
 "풀과 덩굴(을목)은 불에 마르기 쉬워요. 올해는 휴식과 보충을 챙기면 작은 불씨가 따뜻한 결과로 이어져요.",
 "태양(병화)에게 촛불이 더해져 열기가 과해질 수 있어요. 한 걸음 물러서 겸손하면 사람이 모여요.",
 "촛불(정화)이 같은 촛불을 만나 서로 빛을 나눠요. 동료와 마음을 합치면 환해지지만 고집이 겹치면 다툼이 돼요.",
 "산(무토)이 불의 따뜻함을 받아 안정과 후원을 얻어요. 묵직한 신뢰가 더 단단해져요.",
 "논밭(기토)에 불이 닿아 땅이 따뜻해져요. 오래 준비한 일이 결실을 맺기 시작해요.",
 "쇳덩이(경금)가 불에 달궈지는 해예요. 시련은 있지만 단련되어 쓸모 있는 도구가 돼요.",
 "보석(신금)이 불에 녹을 수 있어 올해는 신경 쓸 일이 많아요. 조심스럽게 다루면 더 빛나요.",
 "큰 강(임수)이 불을 다스리는 해예요. 상황을 크게 보고 풀어 가는 힘이 생기고 재물과도 연결돼요.",
 "이슬비(계수)가 촛불을 만나면 김이 오르듯 변화가 생겨요. 감정 기복을 살피면서 실속을 챙기세요."
];
const STR_TXT = [
 [ // 신약
  "기운이 약한 사주에 같은 편이 생겨 큰 힘이 돼요. 사람을 곁에 두세요.",
  "기운을 많이 쓰는 해라 체력 안배가 중요해요. 벌이기보다 골라서 하세요.",
  "재물 기회가 와도 혼자 감당하면 지쳐요. 도움을 받고 일을 나눠서 하세요.",
  "압박이 몸에 부담이 될 수 있어요. 무리한 도전보다 버티는 힘을 키우세요.",
  "약한 기운을 채워 주는 가장 좋은 흐름이에요. 쉬면서 충전하고 배우세요."],
 [ // 신강
  "기운이 넘치는 사주에 같은 기운이 더해지니 양보와 나눔이 복이 돼요.",
  "넘치는 힘을 표현과 창작으로 풀면 막힘이 없어요.",
  "힘이 충분하니 재물 기회를 적극적으로 잡아도 감당할 수 있어요.",
  "힘이 있어 압박을 버텨 내고 오히려 직위로 바꿔요.",
  "이미 단단한 사주에 도움이 더해지니 받는 데 안주하지 말고 베푸세요."]
];
const SIP_MONEY = [
 "재물은 내 힘으로 버는 쪽이 맞아요. 남과 나누는 돈보다 내 명의로 쌓는 돈이 안전해요.",
 "들어오는 만큼 나가기 쉬워요. 고정 지출을 먼저 줄이고, 빌려주는 돈은 못 받아도 되는 돈으로 생각하세요.",
 "손기술, 요리, 강의처럼 내가 만든 것이 돈이 돼요. 꾸준히 쌓이는 소소한 수입이 좋아요.",
 "재능을 파는 수입이 늘어요. 다만 홍보와 계약에서 말을 아끼지 않으면 손해 볼 수 있어요.",
 "한 번에 크게 움직이는 돈이 보여요. 변동도 크니 여유 자금 안에서만 움직이세요.",
 "월급, 연금, 이자처럼 꾸준한 돈이 안정적이에요. 알뜰한 저축이 가장 잘 맞아요.",
 "예상 밖의 지출과 세금성 비용이 생길 수 있어요. 비상금을 따로 떼어 두세요.",
 "명예와 직위에서 오는 수입이 있어요. 원칙대로 처리하면 재물도 안전해요.",
 "공부와 자격에 쓰는 돈이 늘지만 나중에 돌아와요. 투기성 투자는 쉬어 가세요.",
 "문서로 얻는 이득(계약, 지원금, 상속, 부동산)이 있어요. 서류 확인이 곧 재테크예요."
];
const SIP_WORK = [
 "주도권을 잡는 일이나 독립, 프리랜서 형태가 잘 맞아요.",
 "동료와 경쟁하게 돼요. 협업할 때는 성과 배분을 분명히 하세요.",
 "맡은 일을 차분히 해내 신뢰를 얻어요. 전문 기술과 서비스 쪽이 좋아요.",
 "아이디어와 비판 능력이 날카로워요. 어른 앞에서는 표현을 순하게 하세요.",
 "새 영역으로 넓히는 일, 영업과 사업 확장에 힘이 붙어요.",
 "맡은 일을 성실히 하면 그대로 평가돼요. 안정적인 조직에서 인정받아요.",
 "일이 몰리고 책임이 무거워요. 버티면 큰 자리가 열려요.",
 "승진, 발탁, 자격 취득처럼 공식적인 인정이 따라와요.",
 "연구, 기획, 전문 공부에 몰입하기 좋아요. 실행할 시점은 놓치지 마세요.",
 "멘토의 추천과 자격, 학위가 도움이 돼요. 배움이 곧 경력이 돼요."
];
const EL_HEALTH = [
 "간, 눈, 근육과 관절을 챙기세요. 올해는 불이 강해 눈 피로와 열감이 커질 수 있어요.",
 "심장, 혈압, 혈관을 챙기세요. 불의 해라 열이 더 오르기 쉬우니 정기 검진이 좋아요.",
 "위장과 소화기를 챙기세요. 과식과 불규칙한 식사를 줄이세요.",
 "폐, 기관지, 피부를 챙기세요. 불의 해에는 건조해지기 쉬우니 수분과 습도 관리가 좋아요.",
 "신장, 방광, 허리, 냉증을 챙기세요. 불의 해에는 수분 부족과 불면이 올 수 있어요."
];
// 올해의 꿈 항목마다 dreams.json 에서 찾을 검색어 (없으면 링크 없이 글만 보여 줌)
const DREAM_Q = [
 ["불","친구","산에 오르는","옷",null],
 ["연예인",null,"꽃","새","불"],
 ["돈",null,"맑은 물","과일","돈"],
 ["시험","상사","불","산에 오르는","옷"],
 ["상사","새 집","시험","옷","물"]
];
const HOT_DREAMS = [["죽는 꿈","죽는"],["이빨 빠지는 꿈","이빨"],["쫓기는 꿈","쫓기는"],["떨어지는 꿈","떨어지는"],["돈 꿈","돈"],["돌아가신 분 꿈","죽은 사람"]];
const DREAM_STRIP = `<a class="dstrip" href="#/dream"><b>어젯밤 그 꿈, 무슨 뜻일까요?</b><em>혹시 좋은 징조일지도 몰라요</em><span>내 꿈 풀이 보러 가기 ›</span></a>`;
const DAEUN_TXT = [
 "자립의 10년이에요. 내 일과 내 자리를 스스로 세우는 시기예요.",
 "경쟁의 10년이에요. 사람과 돈이 함께 움직이니 지키는 원칙이 필요해요.",
 "여유와 결실의 10년이에요. 기술과 생활의 즐거움이 쌓여요.",
 "표현과 변화의 10년이에요. 새 길을 열지만 기존 틀과 부딪히기 쉬워요.",
 "기회의 10년이에요. 활동 무대가 넓어지고 큰돈이 오가요.",
 "안정된 재물의 10년이에요. 성실하게 모은 것이 자산이 돼요.",
 "단련의 10년이에요. 책임과 압박 속에서 실력과 지위가 커져요.",
 "명예의 10년이에요. 조직과 사회에서 인정받고 자리가 안정돼요.",
 "몰입의 10년이에요. 공부, 연구, 마음을 돌보는 일에 좋아요.",
 "도움의 10년이에요. 귀인과 문서, 배움이 따라 마음이 편해요."
];
const CATS = ["총운","재물운","애정운","직장·학업운","건강운"];
const MONTHS = ["2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월","1월(2028)"];

const $ = id => document.getElementById(id);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const cls = s => s>=85?"":(s>=72?"g":(s>=60?"m":"l"));

function jdn(y,m,d){
  const a = Math.floor((14-m)/12), yy = y+4800-a, mm = m+12*a-3;
  return d + Math.floor((153*mm+2)/5) + 365*yy + Math.floor(yy/4) - Math.floor(yy/100) + Math.floor(yy/400) - 32045;
}
function groupOf(dmEl, tEl){
  if (dmEl === tEl) return 0;
  if (tEl === (dmEl+1)%5) return 1;
  if (tEl === (dmEl+2)%5) return 2;
  if (dmEl === (tEl+2)%5) return 3;
  return 4;
}
function sipOf(dm, t){
  const g = groupOf(STEM_EL[dm], STEM_EL[t]);
  return g*2 + ((dm%2)===(t%2) ? 0 : 1);
}

function analyze(y,m,d,hb,gd){
  gd = gd || "";
  const sajuYear = (m < 2 || (m === 2 && d < 4)) ? y-1 : y;
  const ys = ((sajuYear-4)%10+10)%10, yb = ((sajuYear-4)%12+12)%12;
  const diff = jdn(y,m,d) - 2451545;                 // 2000-01-01 = 무오일
  const idx = (((diff+54)%60)+60)%60;                // 60갑자 번호(갑자=0)
  const ds = idx%10, db = idx%12;
  const TH=[[1,6,1],[2,4,2],[3,6,3],[4,5,4],[5,6,5],[6,6,6],[7,7,7],[8,8,8],[9,8,9],[10,8,10],[11,7,11],[12,7,0]];
  let mb = 0;
  for (const [tm,td,b] of TH){ if (m>tm || (m===tm && d>=td)) mb = b; }
  const ms = ((ys%5)*2 + 2 + ((mb-2+12)%12)) % 10;
  const hasH = hb >= 0;
  const hs = hasH ? ((ds%5)*2 + hb) % 10 : -1;

  const pillars = [
    {n:"시주", s:hs, b:hasH?hb:-1},
    {n:"일주", s:ds, b:db},
    {n:"월주", s:ms, b:mb},
    {n:"년주", s:ys, b:yb}
  ];

  // 오행 분포
  const cnt = [0,0,0,0,0]; let total = 0;
  pillars.forEach(p => { if (p.s>=0){ cnt[STEM_EL[p.s]]++; cnt[BR_EL[p.b]]++; total += 2; } });

  // 신강/신약 (일간 제외, 월지 가중 2)
  const dmEl = STEM_EL[ds], inEl = (dmEl+4)%5;
  const parts = [[STEM_EL[ys],1],[BR_EL[yb],1],[STEM_EL[ms],1],[BR_EL[mb],2],[BR_EL[db],1]];
  if (hasH) parts.push([STEM_EL[hs],1],[BR_EL[hb],1]);
  let sup = 0, wt = 0;
  parts.forEach(([e,w]) => { wt += w; if (e===dmEl || e===inEl) sup += w; });
  const strong = sup/wt >= 0.5;

  // 2027 정화와의 관계
  const sip = sipOf(ds, 3);
  const g = Math.floor(sip/2);
  const f = FORT[g];
  const favorable = strong ? (g===1||g===2||g===3) : (g===0||g===4);
  const strAdj = favorable ? 5 : -3;

  const relDay = REL_OF[db], relYear = REL_OF[yb];
  const sanjae = (yb===11||yb===3||yb===7);
  const jit = n => ((idx*13 + n*7) % 9) - 4;

  const totalScore = clamp(f.base + strAdj + REL_ADJ[relDay] + Math.round(REL_ADJ[relYear]/2) + (sanjae?-3:0) + jit(0), 55, 98);
  const catScores = [totalScore];
  for (let c=0;c<4;c++){
    let s = totalScore + f.off[c] + (((idx*7 + (c+1)*11) % 7) - 3);
    if (c===3 && cnt[1] >= (total>=8?4:3)) s -= 5;
    catScores.push(clamp(s, 50, 98));
  }

  // 성별: 남성은 재성(아내·연인), 여성은 관성(남편·연인)이 인연의 별
  if ((gd==="M" && g===2) || (gd==="F" && g===3)) catScores[2] = clamp(catScores[2]+4, 50, 98);

  // 월별
  const months = MONTHS.map((label,k) => {
    const mbr = (2+k)%12, mst = (8+k)%10;
    const msip = sipOf(ds, mst);
    let s = SIP_SCORE[msip];
    const selfish = (msip<=1 || msip>=8);
    s += strong ? (selfish?-6:3) : (selfish?6:-3);
    const hap = HAP[db] === mbr, chung = ((db+6)%12) === mbr;
    if (hap) s += 6; if (chung) s -= 8;
    s += ((idx*5 + k*3) % 5) - 2;
    return {label, sip:msip, score:clamp(s,45,98), hap, chung, br:mbr};
  });
  const pickBest = fn => { let b=0, bv=-1; months.forEach((mo,i)=>{ const v = mo.score + fn(mo); if (v>bv){bv=v;b=i;} }); return months[b].label; };
  const timing = {
    money: pickBest(mo => (mo.sip===4||mo.sip===5)?12:((mo.sip===2||mo.sip===3)?5:0)),
    job:   pickBest(mo => (mo.sip===7||mo.sip===9)?12:((mo.sip===6||mo.sip===8)?5:0)),
    love:  pickBest(mo => (mo.hap?12:0) + ((mo.sip===2||mo.sip===3)?4:0) + (gd==='M'&&(mo.sip===4||mo.sip===5)?8:0) + (gd==='F'&&(mo.sip===6||mo.sip===7)?8:0)),
    start: pickBest(mo => (mo.sip>=2&&mo.sip<=4)?10:(mo.sip===0?5:0))
  };
  const sorted = months.slice().sort((a,b)=>b.score-a.score);

  // 귀인 띠
  const grp = SAM.find(a => a.includes(yb));
  const helpers = grp.filter(x => x!==yb).map(x => ANIMALS[x]+"띠");
  helpers.push(ANIMALS[HAP[yb]]+"띠");

  // 행운 오행
  const luckEl = strong ? (dmEl+1)%5 : inEl;

  // 대운 (성별이 있어야 방향을 정할 수 있음). 양남음녀 순행, 음남양녀 역행
  let daeun = null;
  if (gd){
    const fwd = (ys%2===0) === (gd==="M");
    const bj = jdn(y,m,d);
    let best = null;
    for (let yr=y-1; yr<=y+1; yr++) for (const [tm,td] of TH){
      const J = jdn(yr,tm,td);
      if (fwd ? (J>bj && (best===null || J<best)) : (J<=bj && (best===null || J>best))) best = J;
    }
    const dnum = Math.max(1, Math.round(Math.abs(best-bj)/3));
    let mi = 0; for (let k=0;k<60;k++) if (k%10===ms && k%12===mb){ mi = k; break; }
    const age = 2027 - y;
    const list = [];
    for (let k=1;k<=9;k++){
      const p = ((mi + (fwd?k:-k)) % 60 + 60) % 60;
      const st = p%10, brn = p%12, sp = sipOf(ds, st), gg = Math.floor(sp/2);
      const fav = strong ? (gg===1||gg===2||gg===3) : (gg===0||gg===4);
      const start = dnum + 10*(k-1);
      list.push({st, brn, sp, fav, start, hap:HAP[db]===brn, chung:((db+6)%12)===brn, cur: age>=start && age<start+10});
    }
    daeun = {fwd, dnum, list, age};
  }

  return {daeun,gd,y,m,d,hasH,idx,ds,db,ys,yb,pillars,cnt,total,strong,sip,g,f,favorable,relDay,relYear,sanjae,
          totalScore,catScores,months,timing,best:sorted.slice(0,2),worst:sorted.slice(-2).reverse(),helpers,luckEl,dmEl};
}

const stars = n => "★".repeat(n) + "☆".repeat(5-n);
const bar = s => `<div class="bar ${cls(s)}"><i style="width:${s}%"></i></div>`;

function render(r){
  const f = r.f;
  const pil = r.pillars.map(p => p.s<0
    ? `<div class="pil na"><small>${p.n}</small><b>-</b><i>모름</i></div>`
    : `<div class="pil"><small>${p.n}</small><b class="el${STEM_EL[p.s]}">${STEMS_H[p.s]}</b><b class="el${BR_EL[p.b]}">${BR_H[p.b]}</b><i>${STEMS[p.s]}${BR[p.b]}</i></div>`).join("");

  const sanjaeTxt = r.sanjae ? `<div class="card"><h3>삼재 안내</h3><p>${ANIMALS[r.yb]}띠는 2025~2027년이 삼재 구간이고, 2027년은 마지막인 날삼재예요. 큰 고비는 지나가는 시기라서 무리한 확장보다 정리와 마무리에 집중하면 좋아요. 삼재는 전통 민속의 관점이라 참고만 하세요.</p></div>` : "";

  const strTxt = r.strong
    ? `내 사주는 일간을 돕는 기운이 많은 <b>신강</b> 쪽이에요. 힘이 넘치는 편이라 올해처럼 기운을 쓰는 해에 성과를 내기 좋아요.`
    : `내 사주는 일간을 돕는 기운이 적은 <b>신약</b> 쪽이에요. 혼자 버티기보다 도움받고 체력을 아껴 쓸 때 힘이 나요.`;
  const favTxt = r.favorable
    ? `올해 정화의 기운은 나에게 <b>잘 맞게 쓰이는 흐름</b>이라 점수에 가산이 붙었어요.`
    : `올해 정화의 기운은 나에게 <b>다소 버거운 흐름</b>이라 점수가 조금 깎였어요. 페이스 조절이 필요해요.`;

  $("t1").innerHTML = `
    <div class="card hero">
      <span class="badge">${ANIMALS[r.yb]}띠</span>${r.gd?`<span class="badge">${r.gd==="M"?"남성":"여성"}</span>`:""}<span class="badge">${STEMS[r.ds]}${BR[r.db]}일주</span><span class="badge">${EL[r.dmEl]} 일간</span><span class="badge">${f.type}</span>
      <h2>${f.title}</h2>
      <div class="big">${r.totalScore}<small>점 / 100</small></div>
      ${bar(r.totalScore)}
      <p class="sub">${f.summary}</p>
      <div class="tags">${f.tags.map(t=>`<span>${t}</span>`).join("")}</div>
      <div class="pillars">${pil}</div>
      <div class="hint">${r.lunarNote?r.lunarNote+"<br>":""}${r.hasH ? "사주 네 기둥" : "시간을 모르면 시주 없이 세 기둥으로 풀어요"} (월주는 절기를 근사해 계산)</div>
    </div>
    <div class="card"><h3>나는 어떤 사람일까요</h3><p>${SELF[r.ds]}</p><p>${strTxt}</p></div>
    <div class="card"><h3>올해 기운과 나의 관계</h3><p>${SIP_YEAR[r.sip]}</p><p>${favTxt}</p></div>
    <div class="card"><h3>올해의 합·충 풀이</h3>
      <p><b>일지(${BR[r.db]}) · 속마음과 가까운 관계</b><br>${REL_TXT[r.relDay].replace("{S}","내 일지")}</p>
      <p><b>띠(${BR[r.yb]}) · 바깥 활동과 사회운</b><br>${REL_TXT[r.relYear].replace("{S}","내 띠")}</p>
    </div>
    ${sanjaeTxt}
    ${cpCard("total", r.yb)}
    <div class="card"><h3>올해의 한 줄 조언</h3><p style="font-size:18px;margin:0">${f.advice}</p></div>
    ${DREAM_STRIP}`;

  const secs = [["총운",f.total+" "+DM_YEAR[r.ds]+" "+STR_TXT[r.strong?1:0][r.g]],["재물운",f.money+" "+SIP_MONEY[r.sip]+" 노후 자금과 보험, 연금도 이번 기회에 점검해 보세요."],["애정운",f.love+(r.gd?" "+LOVE_G[r.gd][r.g]:"")],["직장·학업운",f.work+" "+SIP_WORK[r.sip]],["건강운",f.health+" "+EL_HEALTH[r.dmEl]+" 40대 이후에는 혈압, 혈당, 관절, 눈 건강 정기검진을 올해 일정에 넣어 두세요."]];
  $("t2").innerHTML = `
    <div class="card">${secs.map((s,i)=>`<div class="sec"><div class="sec-h"><b>${s[0]}</b><span>${r.catScores[i]}점</span></div>${bar(r.catScores[i])}<p>${s[1]}</p></div>`).join("")}</div>
    <div class="card"><h3>분야별 좋은 시기</h3>
      <div class="pick">
        <div><small>재물·투자</small><b>${r.timing.money}</b></div>
        <div><small>이직·시험</small><b>${r.timing.job}</b></div>
        <div><small>연애·인연</small><b>${r.timing.love}</b></div>
        <div><small>새 시작·사업</small><b>${r.timing.start}</b></div>
      </div>
    </div>
    ${cpCard("fields")}
    <div class="card"><h3>올해 이렇게 하세요</h3>
      <div class="two">
        <div class="ok"><b>하면 좋은 일</b><ul class="chk">${f.todo.map(t=>`<li>${t}</li>`).join("")}</ul></div>
        <div class="no"><b>피할 일</b><ul class="chk">${f.avoid.map(t=>`<li>${t}</li>`).join("")}</ul></div>
      </div>
    </div>`;

  $("t3").innerHTML = `
    <div class="card" style="background:#fff1dc"><h3 style="margin-bottom:6px">월별 운세는 2월부터 시작해요</h3><p style="margin:0">사주에서는 새해가 양력 1월 1일이 아니라 <b>입춘(2월 4일 무렵)</b>부터 시작해요. 그래서 아래 12개월은 <b>2월부터</b> 차례로 나오고, 1월은 맨 끝(2028년 1월)에 나와요.</p></div>
    <div class="card"><h3>2027년 월별 흐름</h3>
      ${r.months.map(mo=>`<div class="month">
        <div class="mh"><b>${mo.label}${mo.hap?'<span class="flag">합</span>':''}${mo.chung?'<span class="flag bad">충·변동</span>':''}</b><span>${SIP_KEY[mo.sip]} <em>${mo.score}점</em></span></div>
        ${bar(mo.score)}
        <p>${SIP_MONTH[mo.sip]}${mo.hap?" 일지와 합이 들어와 인연과 계약이 부드러워요.":""}${mo.chung?" 일지와 충이 들어와 이동과 변동에 주의하세요.":""}</p>
      </div>`).join("")}
      <div class="pick">
        <div><small>가장 좋은 달</small><b>${r.best.map(m=>m.label).join(", ")}</b></div>
        <div><small>조심할 달</small><b>${r.worst.map(m=>m.label).join(", ")}</b></div>
      </div>
      <p class="hint" style="margin-top:10px">월은 절기 기준이라 양력 월과 4~8일 정도 차이가 날 수 있어요.</p>
    </div>
    ${cpCard("monthly")}`;

  const max = Math.max(...r.cnt, 1);
  const elBars = r.cnt.map((c,i)=>`<div class="el-row"><span class="el${i}">${EL[i]}</span><div class="bar"><i style="width:${Math.round(c/max*100)}%"></i></div><span>${c}</span></div>`).join("");
  const over = r.cnt.map((c,i)=>[c,i]).filter(([c])=>c >= (r.total>=8?4:3)).map(([,i])=>i);
  let minC = Math.min(...r.cnt); const lack = r.cnt.map((c,i)=>[c,i]).filter(([c])=>c===minC).map(([,i])=>i);
  const balTxt = (over.length ? over.map(i=>`<p><b class="el${i}">${EL_S[i]} 과다</b><br>${ELADV[i].over}</p>`).join("") : "")
               + lack.map(i=>`<p><b class="el${i}">${EL_S[i]} ${minC===0?"부족":"가장 약함"}</b><br>${ELADV[i].lack}</p>`).join("");
  const fireWarn = r.cnt[1] >= (r.total>=8?4:3) ? `<p>사주에 불(火)이 이미 많은 상태에서 불의 해를 만나요. 올해는 열을 식히는 생활(수분, 휴식, 명상)이 특히 중요해요.</p>` : (r.cnt[1]===0 ? `<p>사주에 불(火)이 없는 편이라 올해 들어오는 불의 기운이 활력과 표현력을 채워 주는 호재가 돼요.</p>` : "");
  const L = LUCKY_EL[r.luckEl];

  $("t4").innerHTML = `
    <div class="card"><h3>나의 오행 분포 <span class="hint" style="font-weight:400">(나무·불·흙·쇠·물의 균형)</span></h3>${elBars}<div style="margin-top:12px">${balTxt}${fireWarn}</div></div>
    <div class="card"><h3>행운 포인트 (${EL[r.luckEl]} 기운)</h3>
      <div class="lucky">
        <div><small>행운의 색</small>${L.color}</div>
        <div><small>행운의 방향</small>${L.dir}</div>
        <div><small>행운의 숫자</small>${L.num}</div>
        <div><small>도움 되는 음식</small>${L.food}</div>
        <div style="grid-column:1/-1"><small>행운 아이템</small>${L.item}</div>
      </div>
    </div>
    ${cpCard("lucky")}
    <div class="card"><h3>올해 나를 도울 귀인 띠</h3><p>${r.helpers.join(", ")}</p><p class="hint">같은 삼합 띠와 육합 띠예요. 이 띠의 사람과 함께하면 일이 부드럽게 풀려요.</p></div>`;

  $("t5").innerHTML = `
    <div class="card dream">
      <h3>2027년에 꾸면 좋은 꿈</h3>
      <p>올해 나의 흐름(${f.type})과 어울리는 꿈이에요. 이런 꿈을 꿨다면 눌러서 무슨 뜻인지 확인해 보세요.</p>
      <div class="chips">${f.dream.map((t,i)=>{
        const u = dreamHref(DREAM_Q[r.g][i]);
        return u ? `<a href="${u}" target="_blank" rel="noopener">${t}<span>무슨 뜻일까요? ›</span></a>` : `<div>${t}</div>`;
      }).join("")}</div>
      <h3 style="margin-top:6px">${ANIMALS[r.yb]}띠와 양의 해 꿈</h3>
      <div class="chips">
        ${dreamHref(ANIMALS[r.yb]) ? `<a href="${dreamHref(ANIMALS[r.yb])}" target="_blank" rel="noopener">내 띠인 ${ANIMALS[r.yb]} 꿈을 꿨다면<span>무슨 뜻일까요? ›</span></a>` : ""}
        ${dreamHref("양") ? `<a href="${dreamHref("양")}" target="_blank" rel="noopener">2027년은 양의 해, 양 꿈을 꿨다면<span>무슨 뜻일까요? ›</span></a>` : ""}
      </div>
      <h3 style="margin-top:6px">많이 찾는 꿈</h3>
      <div class="chips">${HOT_DREAMS.filter(([,q])=>dreamHref(q)).map(([n,q])=>`<a href="${dreamHref(q)}" target="_blank" rel="noopener">${n}<span>무슨 뜻일까요? ›</span></a>`).join("")}</div>
      <div class="links">
        <a class="app" href="#/dream">어젯밤 꿈 해몽하기</a>
      </div>
    </div>
    ${cpCard("dream")}`;

  if (!r.daeun){
    $("t6").innerHTML = `<div class="card"><h3>10년 흐름(대운)</h3><p>대운은 성별에 따라 흐르는 방향이 달라서, 성별을 선택해야 볼 수 있어요.</p><a class="btn" href="#/birth/more">성별 선택하러 가기</a></div>`;
  } else {
    const D = r.daeun, cur = D.list.find(x=>x.cur), nxt = cur ? D.list[D.list.indexOf(cur)+1] : null;
    const row = x => `<div class="month" style="${x.cur?'background:#fff1dc;border-radius:12px;padding:10px;border-top:0':''}">
        <div class="mh"><b>만 ${x.start}~${x.start+9}세${x.cur?'<span class="flag">지금</span>':''}</b><span><b class="el${STEM_EL[x.st]}">${STEMS_H[x.st]}</b><b class="el${BR_EL[x.brn]}">${BR_H[x.brn]}</b> ${STEMS[x.st]}${BR[x.brn]} · ${SIP_KEY[x.sp]}</span></div>
        <p>${DAEUN_TXT[x.sp]} ${x.fav?"나에게 잘 맞는 흐름이에요.":"조금 버거운 흐름이라 무리하지 않는 게 좋아요."}${x.hap?" 일지와 합이 들어 가까운 관계가 편안해요.":""}${x.chung?" 일지와 충이 들어 이사, 이직 같은 큰 변동이 생기기 쉬워요.":""}</p>
      </div>`;
    $("t6").innerHTML = `
      <div class="card"><h3>지금 나의 대운</h3>
        ${cur ? `<p style="font-size:20px"><b>${STEMS[cur.st]}${BR[cur.brn]} 대운 · ${SIP_KEY[cur.sp]}의 10년</b> (만 ${cur.start}~${cur.start+9}세)</p><p>${DAEUN_TXT[cur.sp]}</p>${nxt?`<p class="sub">${r.y + nxt.start}년 무렵 ${STEMS[nxt.st]}${BR[nxt.brn]} 대운(${SIP_KEY[nxt.sp]})으로 바뀌어요.</p>`:""}` : `<p>아직 첫 대운이 시작되기 전이에요.</p>`}
        <p class="hint">대운은 10년마다 바뀌는 큰 흐름이에요. 시작 나이는 ${D.fwd?"다음":"이전"} 절기까지의 날수로 계산했어요(대운수 ${D.dnum}).</p>
      </div>
      <div class="card"><h3>평생 대운 흐름</h3>${D.list.map(row).join("")}
        <p class="hint" style="margin-top:10px">절기 날짜를 근사해 계산해서 시작 나이가 1년 정도 차이 날 수 있어요.</p>
      </div>
      ${cpCard("daeun")}`;
  }

  $("shareText").value = `${ANIMALS[r.yb]}띠 ${STEMS[r.ds]}${BR[r.db]}일주 2027년 운세 ${r.totalScore}점 · ${f.title}`;
}

/* 소리로 듣기 */
let speaking = false, speakBtn = null;
function stopSpeak(){
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  speaking = false;
  if (speakBtn) speakBtn.textContent = "소리로 듣기";
}
function speakText(raw, btn){
  if (!("speechSynthesis" in window)){ alert("이 기기에서는 소리 읽기를 지원하지 않아요."); return; }
  if (speaking){ const same = speakBtn===btn; stopSpeak(); if (same) return; }
  speakBtn = btn;
  const text = raw.replace(/\s+/g," ").trim();
  const sents = text.match(/[^.!?]+[.!?]?/g) || [text];
  const chunks = []; let cur = "";
  sents.forEach(t => { if ((cur+t).length > 120 && cur){ chunks.push(cur); cur = t; } else cur += t; });
  if (cur) chunks.push(cur);
  window.speechSynthesis.cancel();
  speaking = true;
  btn.textContent = "읽기 멈추기";
  chunks.forEach((c,i) => {
    const u = new SpeechSynthesisUtterance(c);
    u.lang = "ko-KR"; u.rate = 0.9;
    if (i === chunks.length-1) u.onend = stopSpeak;
    window.speechSynthesis.speak(u);
  });
}
/* 운세 카드 이미지 */
let lastR = null;
/* 음력 → 양력 변환 (브라우저 내장 중국력 사용) */
function lunarToSolar(ly,lm,ld,leap){
  const fmt = new Intl.DateTimeFormat("en-u-ca-chinese",{year:"numeric",month:"numeric",day:"numeric"});
  const end = new Date(ly+1,2,1,12);
  for (let t=new Date(ly,0,1,12); t<end; t.setDate(t.getDate()+1)){
    const o = {};
    fmt.formatToParts(t).forEach(p => o[p.type]=p.value);
    if (+(o.relatedYear||o.year)===ly && parseInt(o.month,10)===lm && +o.day===ld && /bis/.test(o.month||"")===!!leap)
      return [t.getFullYear(), t.getMonth()+1, t.getDate()];
  }
  return null;
}

async function shareResult(title, text, url){
  url = url || SITE_URL;   // 받은 사람이 바로 같은 내용을 보도록 내용별 주소를 넘겨 받음
  try{
    if(navigator.share) await navigator.share({title, text, url});
    else { await navigator.clipboard.writeText(text + " " + url); toast("결과와 링크를 복사했어요. 카카오톡 대화창에 붙여 넣어 주세요."); }
  }catch(e){}
}
/* ===== 오늘의 운세: 날짜 + 띠로 계산 (같은 날 같은 띠는 항상 같은 결과) ===== */
const D_GOOD = [
 "귀인이 가까이 있는 날이에요. 먼저 건넨 인사가 좋은 소식으로 돌아와요.",
 "막혔던 일이 술술 풀리는 날이에요. 미뤄 둔 연락을 오늘 해 보세요.",
 "마음 맞는 사람과 함께하면 기쁨이 두 배가 되는 날이에요.",
 "작은 행운이 따르는 날이에요. 장보기나 볼일도 순조로워요.",
 "가족과의 대화가 따뜻해지는 날이에요. 칭찬 한마디가 큰 힘이 돼요.",
 "좋은 제안이나 반가운 소식이 들어올 수 있는 날이에요.",
 "몸과 마음이 가벼운 날이에요. 산책이나 나들이에 좋아요.",
 "도움을 청하면 기꺼이 손을 내미는 사람이 있는 날이에요."
];
const D_MID = [
 "평소처럼 차분하게 보내면 무난한 하루예요.",
 "큰 변화보다 익숙한 일을 꼼꼼히 마무리하기 좋은 날이에요.",
 "서두르지 않으면 실수 없이 지나가는 날이에요.",
 "생각을 정리하고 계획을 세우기 좋은 날이에요.",
 "가까운 사람에게 안부를 전하면 마음이 편해지는 날이에요.",
 "작은 정리정돈이 기분을 바꿔 주는 날이에요.",
 "꾸준히 하던 일을 이어 가면 보람이 있는 날이에요.",
 "무리하지 않고 쉬어 가도 괜찮은 날이에요."
];
const D_BAD = [
 "작은 일에 마음이 흔들리기 쉬운 날이에요. 한 박자 쉬고 대답하세요.",
 "계획이 바뀌기 쉬운 날이에요. 시간을 넉넉히 두고 움직이세요.",
 "말 한마디에 오해가 생기기 쉬운 날이에요. 부드럽게 말해 주세요.",
 "피로가 쌓이기 쉬운 날이에요. 일찍 쉬는 것이 가장 좋은 처방이에요.",
 "큰 결정은 내일로 미루는 것이 좋은 날이에요.",
 "지갑이 쉽게 열리는 날이에요. 꼭 필요한 것만 사세요.",
 "이동할 때 조심하면 무사히 지나가는 날이에요.",
 "참는 것보다 잠시 자리를 피하는 것이 나은 날이에요."
];
/* 오늘 운세 풀이 재료. 근거는 기존 명리 계산(일진 60갑자, 띠와 일지의 합·충·형·해, 일간과 띠 오행의 십성 관계, 오행별 행운 색·숫자·방향)이에요. */
const D_GRP = ["비겁","식상","재성","관성","인성"];                       // groupOf(): 띠 오행 기준 오늘 일간의 관계
const D_GRP_TXT = ["내 기운과 같은 힘이라 경쟁과 협력이 함께 와요","내 재주와 표현을 쓰게 하는 기운이에요","재물과 실속을 만지는 기운이에요","일·책임·규칙을 부르는 기운이에요","도움과 귀인, 쉼을 주는 기운이에요"];
const D_CAT_TXT = {
  1:[["뜻밖의 수입이나 아끼던 돈이 돌아오는 기운이 있어요.","거래와 흥정에서 이득을 보기 좋은 날이에요. 미뤄 둔 정산을 해 보세요."],
     ["들어오고 나가는 돈이 비슷한 날이에요. 가계부를 한 번 살펴보세요.","큰 이득은 없지만 알뜰하게 쓰면 흐뭇한 하루예요."],
     ["지갑이 쉽게 열리는 날이에요. 큰 결제는 내일로 미루세요.","돈 문제로 마음이 흔들리기 쉬워요. 빌려주거나 보증 서는 일은 피하세요."]],
  2:[["마음을 표현하면 따뜻하게 돌아와요. 먼저 안부를 건네 보세요.","가족이나 연인과 웃을 일이 생겨요. 함께 식사하면 더 좋아요."],
     ["평온한 관계가 이어져요. 사소한 고마움을 말로 전해 보세요.","특별한 일은 없지만 편안한 대화가 힘이 되는 날이에요."],
     ["말 한마디가 오해로 번지기 쉬워요. 한 박자 늦추고 말하세요.","서운함이 쌓이기 쉬운 날이에요. 따지기보다 먼저 들어 주세요."]],
  3:[["맡은 일이 매끄럽게 풀리고 인정받기 좋은 날이에요.","중요한 보고나 제안을 하기에 좋은 날이에요."],
     ["하던 일을 꼼꼼히 마무리하기 좋아요. 새 일은 서두르지 마세요.","동료와 역할을 나누면 일이 수월해져요."],
     ["실수가 나오기 쉬워요. 보내기 전에 한 번 더 확인하세요.","윗사람이나 거래처와 부딪히기 쉬워요. 말은 짧고 부드럽게 하세요."]],
  4:[["몸이 가벼운 날이에요. 가벼운 산책이나 스트레칭이 잘 맞아요.","컨디션이 좋아요. 물을 충분히 마시면 더 좋아요."],
     ["무난한 컨디션이에요. 식사 시간을 규칙적으로 지켜 보세요.","조금 피곤할 수 있어요. 오늘은 일찍 잠자리에 드세요."],
     ["피로가 쌓이기 쉬워요. 무리한 운동과 과식은 피하세요.","미끄러짐, 감기에 주의하세요. 천천히 움직이세요."]]
};
const D_CARE_REL = {
  "충":["급하게 서두르다 생기는 실수","이동 중 접촉사고와 넘어짐","충동적인 결정과 큰소리"],
  "형":["말다툼과 날 선 말","남의 말 옮기기","내용을 확인하지 않은 서명"],
  "해":["오해를 부르는 짧은 문자","믿었던 사람의 약속 변경","가족에게 하는 날 선 말"]
};
const D_CARE_CAT = {
  1:["충동적인 물건 구매","돈을 빌려 달라는 부탁","모르는 번호의 전화, 문자 속 링크"],
  2:["지나친 걱정","서운함을 참았다가 한꺼번에 터뜨리기","남의 말 옮기기"],
  3:["내용을 확인하지 않은 서명","퇴근 직전에 떠안는 새 일","급하게 서두르다 생기는 실수"],
  4:["기름진 음식과 과식","찬바람과 갑작스러운 체온 변화","계단과 미끄러운 길","늦은 밤까지 휴대폰 보기"]
};
const D_ADV = {
  good:["먼저 손 내밀면 오늘은 반드시 닿아요.","좋은 기운일수록 감사 인사를 아끼지 마세요.","미뤄 둔 일 하나를 오늘 끝내 보세요.","오늘 받은 도움은 내일 누군가에게 나눠 주세요.","기회는 가볍게 와요. 오늘은 한 번 잡아 보세요.","좋은 날일수록 건강 챙기기를 잊지 마세요."],
  mid:["오늘은 새로 벌이기보다 지키는 날이에요.","작은 약속 하나를 정확히 지키세요.","따뜻한 차 한 잔으로 마음을 쉬게 하세요.","정리정돈이 좋은 기운을 불러요.","남과 견주지 말고 어제의 나와 견주세요.","천천히 가도 도착해요."],
  bad:["한 박자 쉬고 말하면 반은 해결돼요.","오늘의 결정은 내일 아침에 한 번 더 보세요.","화가 날 땐 물 한 잔, 그다음에 대답하세요.","무리하지 말고 일찍 쉬는 것이 오늘의 개운법이에요.","돈과 서류는 두 번 확인하세요.","조용히 보내면 무사히 넘어가는 날이에요."]
};
/* 띠와 오늘 일지의 관계별 기본 점수 */
const D_BASE = {"합":84,"삼합":80,"같음":70,"평":68,"해":58,"형":56,"충":52};
const D_REL = {
  "합":["good","오늘 일진과 내 띠가 합을 이루는 날"],
  "삼합":["good","오늘 일진과 내 띠가 힘을 합치는 날"],
  "같음":["mid","오늘 일진이 내 띠와 같은 날"],
  "평":["mid","오늘 일진과 내 띠가 무난한 날"],
  "해":["bad","오늘 일진과 내 띠가 살짝 어긋나는 날"],
  "형":["bad","오늘 일진과 내 띠가 신경 쓰이는 날"],
  "충":["bad","오늘 일진과 내 띠가 부딪히는 날"]
};
const WEEK = ["일","월","화","수","목","금","토"];

function seeded(seed){
  let t = seed >>> 0;
  return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
}
function dayRel(a, b){
  if (HAP[a]===b) return "합";
  if (a!==b && SAM.some(g => g.includes(a) && g.includes(b))) return "삼합";
  if ((a+6)%12===b) return "충";
  const pair = L => L.some(p => p.includes(a) && p.includes(b) && a!==b);
  if (pair([[2,5,8],[1,7,10],[0,3]])) return "형";
  if (pair([[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]])) return "해";
  if (a===b) return "같음";
  return "평";
}
function dailyFortune(animal, date){
  const y = date.getFullYear(), m = date.getMonth()+1, d = date.getDate();
  const idx = ((((jdn(y,m,d)-2451545)+54)%60)+60)%60;       // 오늘 일진(60갑자)
  const ds = idx%10, db = idx%12;
  const rel = dayRel(animal, db);                           // 띠와 오늘 일지: 합·삼합·같음·평·해·형·충
  const [kind, relTxt] = D_REL[rel];
  const rnd = seeded((y*10000 + m*100 + d) * 31 + animal * 7919);
  const pick = L => L[Math.floor(rnd()*L.length)];
  const jit = n => Math.round((rnd()*2 - 1) * n);
  const myEl = BR_EL[animal];
  const g = groupOf(myEl, STEM_EL[ds]);                     // 0비겁 1식상 2재성 3관성 4인성
  const clampS = v => clamp(v, 35, 98);
  /* 총운 점수: 띠와 일지의 관계가 바탕, 일간의 십성이 가감 */
  const score = clampS(D_BASE[rel] + [-2,2,3,-3,4][g] + jit(3));
  const bad = kind === "bad", good = kind === "good";
  const cs = {
    1: clampS(score + [-7,3,9,0,0][g] + (rel==="충" ? -4 : 0) + jit(4)),
    2: clampS(score + (good ? 8 : 0) + (bad ? -7 : 0) + [0,5,2,-2,0][g] + jit(4)),
    3: clampS(score + [-3,0,0,4,6][g] + (bad ? -4 : 0) + jit(4)),
    4: clampS(score + [2,0,0,-4,6][g] + (rel==="충"||rel==="형" ? -8 : 0) + jit(4))
  };
  const tier = s => s >= 76 ? 0 : s >= 60 ? 1 : 2;
  const cats = [1,2,3,4].map(k => ({k:CATS[k], s:cs[k], t:pick(D_CAT_TXT[k][tier(cs[k])])}));
  const weak = [1,2,3,4].reduce((w,k) => cs[k] < cs[w] ? k : w, 1);
  const line = pick(kind==="good"?D_GOOD:kind==="mid"?D_MID:D_BAD);
  const care = D_CARE_REL[rel] ? pick(D_CARE_REL[rel]) : pick(D_CARE_CAT[weak]);
  const advice = pick(D_ADV[kind]);
  /* 행운 오행: 나쁜 날은 나를 낳는 인성 오행, 무난한 날은 내 오행, 좋은 날은 내 기운을 쓰는 식상 오행 */
  const luckEl = bad ? (myEl+4)%5 : good ? (myEl+1)%5 : myEl;
  const L = LUCKY_EL[luckEl];
  const nums = L.num.split(",").map(s => +s.trim());
  const time = HOURS[HAP[animal]];                           // 육합 지지의 시간
  const stars = clamp(Math.round(score/20), 1, 5);
  const basis = `오늘은 ${STEMS[ds]}${BR[db]}일이고, ${ANIMALS[animal]}띠와 오늘 일지(${BR[db]})는 '${rel}' 관계예요. 오늘 천간 ${STEMS[ds]}(${EL_S[STEM_EL[ds]]}) 기운은 ${ANIMALS[animal]}띠 오행(${EL_S[myEl]}) 기준으로 ${D_GRP[g]}이라서 ${D_GRP_TXT[g]}. 행운의 색·숫자·방향은 ${EL_S[luckEl]} 오행을 따랐고, 행운의 시간은 ${ANIMALS[animal]}띠와 육합인 ${BR[HAP[animal]]}시예요.`;
  return {y,m,d,w:WEEK[date.getDay()],ilj:STEMS[ds]+BR[db],rel,relTxt,line,stars,score,cats,nums,color:L.color,dir:L.dir,time,care,advice,basis,grp:D_GRP[g]};
}
function ttiYears(a){
  const now = new Date().getFullYear();
  return [...Array(130).keys()].map(i=>1900+i).filter(y => (y-4)%12===a && now-y>=40 && now-y<=80).slice(-3).map(y=>String(y).slice(2)).join("·");
}
