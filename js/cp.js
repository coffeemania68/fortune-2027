/* 쿠팡 파트너스 카드. 모든 페이지가 함께 써요. 상품을 바꿀 때는 아래 CP_ITEMS 만 고치면 됩니다.
   - link: 파트너스 링크, img: 파트너스가 준 상품 그림 주소(없으면 그림 없이 나와요). 가격은 적지 않아요.
   - CP_PAGE: 화면마다 보여 줄 상품. 적지 않은 화면에는 calendar 가 나와요. */
const CP_ITEMS = {
  calendar: {title:"음력까지 크게 보이는 2027 벽걸이 달력", text:"좋은 날, 제사 날, 병원 가는 날까지 한눈에 적어두세요", btn:"달력 보러 가기", link:"https://link.coupang.com/a/jJW777TvC9", img:""}
};
const CP_PAGE = {};   // 화면 이름: tojeong total fields monthly daeun lucky dream today gunghap tti samjae jeongmi
function cpCard(page){
  const id = CP_ITEMS[CP_PAGE[page]] ? CP_PAGE[page] : "calendar", c = CP_ITEMS[id];
  const a = `href="${c.link}" target="_blank" rel="sponsored noopener" data-cp="${id}" data-page="${page}"`;
  return `
    <div class="cpcard">
      <b>${c.title}</b>
      <p>${c.text}</p>
      <a class="cpbtn" ${a}>${c.btn}</a>${c.img ? `
      <a class="cpimg" ${a}><img src="${c.img}" alt="${c.title}" loading="lazy" referrerpolicy="unsafe-url"></a>` : ""}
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
document.querySelectorAll("[data-cpslot]").forEach(s => { s.innerHTML = cpCard(s.dataset.cpslot); });
if (document.querySelector("[data-cpslot]")) syncCpBar();
