/* 쿠팡 파트너스 카드. 모든 페이지가 함께 써요. 상품을 바꿀 때는 아래 CP_ITEMS 와 CP_PAGE 만 고치면 됩니다.
   - link: 버튼 링크, imgLink·img: 파트너스 '블로그용 태그'의 링크와 그림(자르거나 고치지 않아요). 가격은 적지 않아요.
   - 말투: 상품 이름보다 건네는 사람·받는 사람의 상황을 앞세우고, 버튼은 "구경해 보기"처럼 부담 없이 써요.
   - 확인하지 못한 "인기", "난리"와 효험을 장담하는 말("액운을 막아 줘요", "돈이 들어와요")은 쓰지 않아요. */
const CP_ITEMS = {
  clover: {title:"“이런 걸 다 챙겨 줘?” 소리 듣는 작은 선물", text:"생화로 만든 네잎클로버 카드 20장, 가족과 친구에게 한 장씩", btn:"네잎클로버 구경해 보기", link:"https://link.coupang.com/a/jRyk3AKEZo", imgLink:"https://link.coupang.com/a/jRynbZiGI0",
    img:"https://img1a.coupangcdn.com/image/affiliate/banner/554dc45e6063c3c8858ff4e3987d2369@2x.jpg", alt:"리드홈 생화 네잎클로버 코팅 카드, 그린, 20개"},
  cloverPhone: {title:"휴대폰 뒤에 쏙, 나만 아는 작은 행운", text:"하나는 내가 갖고, 나머지는 가족에게 나눠 주기 좋은 네잎클로버 카드", btn:"행운 카드 구경해 보기", link:"https://link.coupang.com/a/jRypKGQ9eK", imgLink:"https://link.coupang.com/a/jRyrnMBQnk",
    img:"https://image7.coupangcdn.com/image/affiliate/banner/d489816ed370dbb96e8d2907e6f645bf@2x.jpg", alt:"푸드클로버 네잎클로버 코팅카드 투명10장, 10개+황금봉투10개"},
  cloverGold: {title:"세뱃돈만 건네기 심심할 때 봉투에 같이 쏙", text:"황금 봉투에 담긴 네잎클로버 카드, 부담 없이 건네기 좋아요", btn:"황금 네잎클로버 구경하기", link:"https://link.coupang.com/a/jRyt13lYyW", imgLink:"https://link.coupang.com/a/jRyvG0OpA4",
    img:"https://img4a.coupangcdn.com/image/affiliate/banner/1155c56f609a281e5b692c4886e1e718@2x.jpg", alt:"럭키심볼 행운의 네잎클로버생화 황금 코팅카드 +봉투, 혼합색상, 5개"},
  diary: {title:"좋은 달은 미리 적어 두는 사람이 챙겨요", text:"약속, 병원, 제사 날까지 한 권에 적는 2027년 양지사 다이어리", btn:"다이어리 구경해 보기", link:"https://link.coupang.com/a/jRyC1zp10C", imgLink:"https://link.coupang.com/a/jRyEeh2xO0",
    img:"https://image10.coupangcdn.com/image/affiliate/banner/bd5004220dcadfc84d498680db358e8a@2x.jpg", alt:"양지사 2027 유즈어리 25A 다이어리, 탄, 1개"},
  myeongtae: {title:"운전하는 가족에게 “조심히 다녀” 대신 건네는 선물", text:"차 안에 거는 액막이 명태, 무탈한 한 해를 바라는 마음이에요", btn:"액막이 명태 구경해 보기", link:"https://link.coupang.com/a/jRABRlR0ge", imgLink:"https://link.coupang.com/a/jRADmR5Qpo",
    img:"https://img2a.coupangcdn.com/image/affiliate/banner/b95f41443cd1a9730147a8e0f9209e08@2x.jpg", alt:"마켓유니버스 차량용 액막이 명태 룸미러 걸이형, 무사기원 메이플 원목 순면실, 1개"},
  samjaeCard: {title:"“올해 삼재라며?” 마음 쓰일 때 지갑에 한 장", text:"토끼띠·양띠·돼지띠 가운데 고르는 삼재부 금카드", btn:"금카드 살짝 구경하기", link:"https://link.coupang.com/a/jRAMQSCn8K", imgLink:"https://link.coupang.com/a/jRAQfA8VcO",
    img:"https://img5a.coupangcdn.com/image/affiliate/banner/46cd99503d892fb052b50cbe243d5d1e@2x.jpg", alt:"삼재부 금카드(뒷면 만다라)(양띠 토끼띠 돼지띠 중 택1), 1개"},
  bracelet: {title:"“내 띠는 또 어떻게 알았어?” 소리 듣는 선물", text:"열두 띠 가운데 골라서 건네는 호안석 팔찌", btn:"띠별 팔찌 구경해 보기", link:"https://link.coupang.com/a/jRA72a4a4W", imgLink:"https://link.coupang.com/a/jRA9he9ZAW",
    img:"https://img4c.coupangcdn.com/image/affiliate/banner/47e495f470f44caae09d311c937b0a00@2x.jpg", alt:"노바 12지신 띠별 호안석 팔찌 천연 원석 삼재액막이 수호신 염주"},
  memoCalendar: {title:"용돈만 주기 심심할 때 같이 건네기 좋은 선물", text:"한 장씩 뜯으면 성이 나타나는 2027년 해리포터 달력, 자녀·조카 책상 위에", btn:"얼마인지 살짝 확인하기", link:"https://link.coupang.com/a/jRBl4rD4c8", imgLink:"https://link.coupang.com/a/jRBnjcPmbB",
    img:"https://image13.coupangcdn.com/image/affiliate/banner/ac511a1c2a2243a73ef378b910f7be06@2x.jpg", alt:"글로넥트 2027년 해리포터 매직캐슬 3D 입체 메모지 캘린더, 1개, 170매, LED (건전지포함)"},
  toad: {title:"손님마다 “이거 어디서 샀어?” 묻게 되는 현관 소품", text:"예부터 복을 부른다고 여긴 두꺼비 모양 소금단지", btn:"두꺼비 소금단지 구경하기", link:"https://link.coupang.com/a/jRBpN8u18K", imgLink:"https://link.coupang.com/a/jRBq8qPURM",
    img:"https://img4c.coupangcdn.com/image/affiliate/banner/ef7b0d1fea5925e9b0bf6f0dba5b426d@2x.jpg", alt:"친집선 국산 청자 두꺼비 소금단지 현관 풍수 도자기 집들이 개업 선물, 1세트"},
  moonJar: {title:"빈손으로 가기 뭐할 때 센스 있는 집들이 선물", text:"현관에 두는 달항아리 소금단지, 개업 선물로도 좋아요", btn:"달항아리 구경해 보기", link:"https://link.coupang.com/a/jRByuNckRo", imgLink:"https://link.coupang.com/a/jRBzMIu0c0",
    img:"https://image15.coupangcdn.com/image/affiliate/banner/7fcce029bc07bbaa7198ca14caa7bf1e@2x.jpg", alt:"친집선 국산 달항아리 현관 소금단지 재물운 집들이 개업선물, 1세트"}
};
/* 화면마다 보여 줄 상품 */
const CP_PAGE = {
  tojeong:"toad", total:"myeongtae", fields:"memoCalendar", monthly:"diary", daeun:"moonJar", lucky:"cloverGold", dream:"clover",
  today:"cloverPhone", gunghap:"bracelet", tti:"bracelet", samjae:"samjaeCard", jeongmi:"memoCalendar"
};
const CP_SAMJAE = [3, 7, 11];   // 2027년 날삼재: 토끼띠, 양띠, 돼지띠
/* tti(0 쥐 ~ 11 돼지)를 주면 종합·띠별 화면에서 삼재 띠에게는 삼재부 금카드를 보여 줘요 */
function cpCard(page, tti){
  const id = (page === "total" || page === "tti") && CP_SAMJAE.includes(tti) ? "samjaeCard" : CP_PAGE[page], c = CP_ITEMS[id];
  const attr = `target="_blank" rel="sponsored noopener" referrerpolicy="unsafe-url" data-cp="${id}" data-page="${page}"`;
  return `
    <div class="cpcard">
      <small>마음 전하는 새해 선물</small>
      <b>${c.title}</b>
      <p>${c.text}</p>
      <a class="cpbtn" href="${c.link}" ${attr}>${c.btn}</a>
      <a class="cpimg" href="${c.imgLink}" ${attr}><img src="${c.img}" alt="${c.alt}" width="120" height="240" loading="lazy" referrerpolicy="unsafe-url"></a>
    </div>`;
}
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a[data-cp]");
  if (a && typeof gtag === "function") gtag("event", "coupang_click", {item: a.dataset.cp, cp_page: a.dataset.page, page_path: location.pathname + location.hash});
});
/* 쿠팡 링크가 화면에 보일 때만 맨 위 공정위 문구 띠(body.has-cp)를 켜고, 헤더 높이를 아래 고정 줄(진행 막대)에 알려 줘요 */
const CP_NOTE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
function syncCpBar(){
  if (!document.querySelector(".cpbar"))
    document.body.insertAdjacentHTML("afterbegin", `<div class="cpbar" role="note" aria-label="${CP_NOTE}"><div class="cpbar-track" aria-hidden="true">${`<span>${CP_NOTE}</span>`.repeat(4)}</div></div>`);
  document.body.classList.toggle("has-cp", [...document.querySelectorAll("a[data-cp]")].some(a => a.offsetParent));
  document.documentElement.style.setProperty("--hdrH", document.querySelector(".top").offsetHeight + "px");
}
window.addEventListener("resize", syncCpBar);
/* 띠별·삼재·정미년처럼 글이 처음부터 있는 페이지: <div data-cpslot="tti"></div> 자리에 카드를 넣어요 */
document.querySelectorAll("[data-cpslot]").forEach(s => { s.innerHTML = cpCard(s.dataset.cpslot, s.dataset.tti ? +s.dataset.tti : undefined); });
if (document.querySelector("[data-cpslot]")) syncCpBar();
