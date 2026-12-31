/* 쿠팡 파트너스 카드. 모든 페이지가 함께 써요.
   - 상품 사진·파트너스 링크: data/coupang_products.json (scripts/sync_coupang.py 가 공식 API에서 받아 저장). 사진 주소는 손대지 않고 그대로 써요.
   - 아래 link 는 JSON에 상품이 없을 때 쓰는 예비 링크예요(화면에 주소 글자는 안 보여요).
   - 제목(설명 한 줄)은 상품 그림 바로 위에 작은 글씨로, 폰(360 폭)에서 두 줄을 넘지 않게. 따옴표는 \" 로.
   - 가격은 적지 않아요. 말투: 상품 이름보다 건네는 사람·받는 사람의 상황을 앞세워요.
   - 확인하지 못한 "인기", "난리"와 효험을 장담하는 말("액운을 막아 줘요", "돈이 들어와요")은 쓰지 않아요. */
const CP_ITEMS = {
  clover: {title:"\"이런 걸 다 챙겨 줘?\" 소리 듣는 작은 선물", name:"네잎클로버", link:"https://link.coupang.com/a/jRyk3AKEZo"},
  cloverPhone: {title:"휴대폰 뒤에 쏙, 나만 아는 작은 행운", name:"휴대폰 네잎클로버 카드", link:"https://link.coupang.com/a/jRypKGQ9eK"},
  cloverGold: {title:"세뱃돈만 건네기 심심할 때 봉투에 같이 쏙", name:"황금 봉투 네잎클로버", link:"https://link.coupang.com/a/jRyt13lYyW"},
  diary: {title:"좋은 달은 미리 적어 두는 사람이 챙겨요", name:"양지사 2027 다이어리", link:"https://link.coupang.com/a/jRyC1zp10C"},
  myeongtae: {title:"운전하는 가족에게 \"조심히 다녀\" 대신 건네는 선물", name:"차량용 액막이 명태", link:"https://link.coupang.com/a/jRABRlR0ge"},
  bracelet: {title:"\"내 띠는 또 어떻게 알았어?\" 소리 듣는 선물", name:"띠별 호안석 팔찌", link:"https://link.coupang.com/a/jRA72a4a4W"},
  memoCalendar: {title:"용돈만 주기 심심할 때 같이 건네기 좋은 선물", name:"해리포터 입체 달력", link:"https://link.coupang.com/a/jRBl4rD4c8"},
  toad: {title:"손님마다 \"이거 어디서 샀어?\" 묻게 되는 현관 소품", name:"두꺼비 소금단지", link:"https://link.coupang.com/a/jRBpN8u18K"},
  moonJar: {title:"빈손으로 가기 뭐할 때 센스 있는 집들이 선물", name:"달항아리 소금단지", link:"https://link.coupang.com/a/jRByuNckRo"}
};
/* 화면마다 보여 줄 상품 */
const CP_PAGE = {
  tojeong:"memoCalendar", total:"myeongtae", fields:"toad", monthly:"diary", daeun:"moonJar", lucky:"cloverGold", dream:"clover",
  today:"cloverPhone", gunghap:"bracelet", tti:"bracelet", samjae:"myeongtae", jeongmi:"memoCalendar"
};
const CP_SAMJAE = [3, 7, 11];   // 2027년 날삼재: 토끼띠, 양띠, 돼지띠
const CP_NOTE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
let cpData = {};                // 공식 API에서 받아 둔 상품
const cpBroken = new Set();     // 사진을 못 불러온 상품은 글 카드로
const cpEsc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cpHttps = u => /^https:\/\//.test(u || "");

/* 스레드에 쿠파스 올린 모양: 설명 한 줄(눌러 보게 하는 말) → 바로 아래 미리보기 그림(사진 + coupang.com + 상품명).
   링크 주소 글자는 보이지 않고, 설명·그림 어디를 눌러도 쿠팡으로 넘어가요. 수수료 안내는 맨 위 띠(.cpbar)가 맡아요 */
function cpInner(id, page, tti){
  const c = CP_ITEMS[id], d = cpData[id] || {}, link = cpHttps(d.productUrl) ? d.productUrl : c.link;
  /* 오늘 운세 화면: 카드 위 문구를 띠별로 ('닭띠 선물 추천') */
  const gift = page === "today" && tti !== undefined && typeof ANIMALS !== "undefined" ? ` data-gift="${cpEsc(ANIMALS[tti])}띠 선물 추천"` : "";
  const pic = cpHttps(d.productImage) && !cpBroken.has(id);
  return `<a class="cplink${pic ? "" : " cpnopic"}" href="${cpEsc(link)}" target="_blank" rel="sponsored noopener" referrerpolicy="unsafe-url" data-cp="${id}" data-page="${page}"${gift}>
      <span class="cpsay">${c.title}</span>
      <span class="cpcard">` + (pic ? `<img class="cpimg" src="${cpEsc(d.productImage)}" alt="${c.name}" width="300" height="300" loading="lazy">` : "") + `
        <span class="cptxt"><small>coupang.com</small><b>${c.name}</b></span>
      </span>
    </a>`;
}
/* tti(0 쥐 ~ 11 돼지)를 주면 띠별 화면에서 삼재 띠에게는 액막이 명태를 보여 줘요 */
function cpCard(page, tti){
  const id = page === "tti" && CP_SAMJAE.includes(tti) ? CP_PAGE.samjae : CP_PAGE[page];
  return `<div class="cpbox" data-cpid="${id}" data-cppage="${page}"${tti !== undefined ? ` data-tti="${tti}"` : ""}>${cpInner(id, page, tti !== undefined ? +tti : undefined)}</div>`;
}
const cpRedraw = id => document.querySelectorAll(id ? `[data-cpid="${id}"]` : "[data-cpid]").forEach(b => { b.innerHTML = cpInner(b.dataset.cpid, b.dataset.cppage, b.dataset.tti !== undefined ? +b.dataset.tti : undefined); });
/* 사진이 안 열리면 깨진 그림 대신 글 카드로 바꿔요 */
document.addEventListener("error", e => {
  if (!e.target.classList || !e.target.classList.contains("cpimg")) return;
  const id = e.target.closest("[data-cpid]").dataset.cpid;
  cpBroken.add(id); cpRedraw(id);
}, true);
fetch(new URL("../data/coupang_products.json", document.currentScript.src), {cache:"no-cache"})
  .then(r => r.ok ? r.json() : {}).then(j => { cpData = j.items || {}; cpRedraw(); }).catch(() => {});
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a[data-cp]");
  if (a && typeof gtag === "function") gtag("event", "coupang_click", {item: a.dataset.cp, cp_page: a.dataset.page, page_path: location.pathname + location.hash});
});
/* 카드 자리: 화면마다 전체 글의 3분의 2 지점에 가장 가까운 칸 사이로 옮겨요.
   카드(.card) 안 3분의 2 지점이면 그 안의 줄(.month·.sec·소제목) 앞에서 카드를 둘로 나눠 그 사이에 넣어요.
   탭처럼 처음엔 숨어 있는 화면은 보이게 될 때 한 번 자리를 잡아요. */
const cpSplitRows = card => [...card.children].filter((r, i) => i > 0 && r.matches(".month,.sec,h2,h3"));
function cpPlace(box){
  if (box.dataset.cpPlaced) return;
  const el = box.parentElement.childElementCount === 1 && box.parentElement.parentElement ? box.parentElement : box;
  const C = el.parentElement;
  if (!C || !C.offsetHeight) return;
  el.style.display = "none";
  const kids = [...C.children].filter(k => k !== el && k.offsetHeight);
  if (kids.length){
    const top = kids[0].getBoundingClientRect().top, bottom = kids[kids.length - 1].getBoundingClientRect().bottom;
    const target = top + (bottom - top) * 2 / 3;
    let best = null;
    const tryAt = (y, act) => { const d = Math.abs(y - target); if (!best || d < best.d) best = {d, act}; };
    kids.forEach((k, i) => {
      if (i > 0) tryAt(k.getBoundingClientRect().top, () => k.before(el));
      if (k.classList.contains("card")) cpSplitRows(k).forEach(r => tryAt(r.getBoundingClientRect().top, () => {
        const rest = document.createElement("div"); rest.className = "card";
        while (r.nextSibling) rest.appendChild(r.nextSibling);
        rest.prepend(r); k.after(rest); k.after(el);
      }));
    });
    if (best) best.act();
  }
  el.style.display = "";
  box.dataset.cpPlaced = "1";
}
const cpRO = new ResizeObserver(es => es.forEach(e => e.target.querySelectorAll(".cpbox:not([data-cp-placed])").forEach(cpPlace)));
new MutationObserver(() => document.querySelectorAll(".cpbox:not([data-cp-placed])").forEach(b => {
  const C = (b.parentElement.childElementCount === 1 ? b.parentElement : b).parentElement;
  if (C){ cpRO.observe(C); cpPlace(b); }
})).observe(document.body, {childList: true, subtree: true});
/* 쿠팡 링크가 화면에 보일 때만 맨 위 안내 띠(쿠팡 전체 문구)(body.has-cp)를 켜고, 헤더 높이를 아래 고정 줄(진행 막대)에 알려 줘요 */
function syncCpBar(){
  if (!document.querySelector(".cpbar"))
    { const bar = `<div class="cpbar" role="note">${CP_NOTE}</div>`, nt = document.querySelector(".navtop");   // 이동줄은 항상 맨 위, 안내 띠는 그 바로 아래
      if (nt) nt.insertAdjacentHTML("afterend", bar); else document.body.insertAdjacentHTML("afterbegin", bar); }
  document.body.classList.toggle("has-cp", [...document.querySelectorAll("a[data-cp]")].some(a => a.offsetParent));
  document.documentElement.style.setProperty("--hdrH", document.querySelector(".top").offsetHeight + "px");
}
window.addEventListener("resize", syncCpBar);
/* 띠별·삼재·정미년처럼 글이 처음부터 있는 페이지: <div data-cpslot="tti"></div> 자리에 카드를 넣어요 */
document.querySelectorAll("[data-cpslot]").forEach(s => { s.innerHTML = cpCard(s.dataset.cpslot, s.dataset.tti ? +s.dataset.tti : undefined); });
if (document.querySelector("[data-cpslot]")) syncCpBar();
