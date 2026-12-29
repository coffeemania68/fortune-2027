/* 쿠팡 파트너스 카드. 모든 페이지가 함께 써요. 상품을 바꿀 때는 아래 CP_ITEMS 와 CP_PAGE 만 고치면 됩니다.
   - 스레드 링크 미리보기처럼 카드 전체가 링크예요(버튼 없음). img 는 파트너스 블로그용 태그의 그림(120x240)이고, CSS(.cpimg)로 가운데 상품 사진만 보여 줘요. 가격은 적지 않아요.
   - 말투: 상품 이름보다 건네는 사람·받는 사람의 상황을 앞세워요.
   - 확인하지 못한 "인기", "난리"와 효험을 장담하는 말("액운을 막아 줘요", "돈이 들어와요")은 쓰지 않아요. */
const CP_ITEMS = {
  clover: {title:"“이런 걸 다 챙겨 줘?” 소리 듣는 작은 선물", name:"네잎클로버 카드 20장", link:"https://link.coupang.com/a/jRyk3AKEZo",
    img:"https://img1a.coupangcdn.com/image/affiliate/banner/554dc45e6063c3c8858ff4e3987d2369@2x.jpg"},
  cloverPhone: {title:"휴대폰 뒤에 쏙, 나만 아는 작은 행운", name:"휴대폰용 네잎클로버 카드", link:"https://link.coupang.com/a/jRypKGQ9eK",
    img:"https://image7.coupangcdn.com/image/affiliate/banner/d489816ed370dbb96e8d2907e6f645bf@2x.jpg"},
  cloverGold: {title:"세뱃돈만 건네기 심심할 때 봉투에 같이 쏙", name:"황금 봉투 네잎클로버", link:"https://link.coupang.com/a/jRyt13lYyW",
    img:"https://img4a.coupangcdn.com/image/affiliate/banner/1155c56f609a281e5b692c4886e1e718@2x.jpg"},
  diary: {title:"좋은 달은 미리 적어 두는 사람이 챙겨요", name:"양지사 2027 다이어리", link:"https://link.coupang.com/a/jRyC1zp10C",
    img:"https://image10.coupangcdn.com/image/affiliate/banner/bd5004220dcadfc84d498680db358e8a@2x.jpg"},
  myeongtae: {title:"운전하는 가족에게 “조심히 다녀” 대신 건네는 선물", name:"차량용 액막이 명태", link:"https://link.coupang.com/a/jRABRlR0ge",
    img:"https://img2a.coupangcdn.com/image/affiliate/banner/b95f41443cd1a9730147a8e0f9209e08@2x.jpg"},
  samjaeCard: {title:"“올해 삼재라며?” 마음 쓰일 때 지갑에 한 장", name:"삼재부 금카드", link:"https://link.coupang.com/a/jRAMQSCn8K",
    img:"https://img5a.coupangcdn.com/image/affiliate/banner/46cd99503d892fb052b50cbe243d5d1e@2x.jpg"},
  bracelet: {title:"“내 띠는 또 어떻게 알았어?” 소리 듣는 선물", name:"띠별 호안석 팔찌", link:"https://link.coupang.com/a/jRA72a4a4W",
    img:"https://img4c.coupangcdn.com/image/affiliate/banner/47e495f470f44caae09d311c937b0a00@2x.jpg"},
  memoCalendar: {title:"용돈만 주기 심심할 때 같이 건네기 좋은 선물", name:"해리포터 입체 달력", link:"https://link.coupang.com/a/jRBl4rD4c8",
    img:"https://image13.coupangcdn.com/image/affiliate/banner/ac511a1c2a2243a73ef378b910f7be06@2x.jpg"},
  toad: {title:"손님마다 “이거 어디서 샀어?” 묻게 되는 현관 소품", name:"두꺼비 소금단지", link:"https://link.coupang.com/a/jRBpN8u18K",
    img:"https://img4c.coupangcdn.com/image/affiliate/banner/ef7b0d1fea5925e9b0bf6f0dba5b426d@2x.jpg"},
  moonJar: {title:"빈손으로 가기 뭐할 때 센스 있는 집들이 선물", name:"달항아리 소금단지", link:"https://link.coupang.com/a/jRByuNckRo",
    img:"https://image15.coupangcdn.com/image/affiliate/banner/7fcce029bc07bbaa7198ca14caa7bf1e@2x.jpg"}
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
    <a class="cpcard" href="${c.link}" ${attr}>
      <span class="cpimg"><img src="${c.img}" alt="${c.name}" width="120" height="240" loading="lazy" referrerpolicy="unsafe-url"></span>
      <span class="cptxt"><b>${c.title}</b><small>쿠팡 · ${c.name} ›</small></span>
    </a>`;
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
