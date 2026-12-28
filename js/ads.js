/* 수동 광고 자리. index.html 과 gunghap.html 이 함께 써요.
   한 화면에 하나만, 버튼·입력칸과 떨어진 풀이 글 사이에 둡니다.
   크기는 각 페이지 <style> 의 .ad-result(300x250)로 고정합니다. data-ad-format 의 horizontal 은 PC에서만 먹히고,
   data-full-width-responsive 를 켜면 폰에서 화면 절반까지 커지므로 둘 다 넣지 않아요. */
const AD_SLOT = `
    <div class="adzone" aria-label="광고 자리">
      <p class="adlbl">광고</p>
      <div class="adslot"></div>
    </div>`;
/* 광고 단위(saju-result)를 화면에 보이는 자리마다 딱 한 번만 요청합니다.
   - <ins>는 자리가 보일 때 만들어 넣어요. push({})는 자리를 고르지 못하고 문서에서 맨 앞의 빈 <ins>를 채우기 때문에,
     숨은 탭에 <ins>가 미리 있으면 보이는 화면 대신 그쪽에 광고가 들어가 버려요.
   - 탭을 다시 열어 내용을 새로 그리면 새 자리라 다시 한 번 요청해요.
   - 광고가 안 채워지거나(unfilled) 6초 안에 응답이 없으면(광고 차단 등) 자리를 접어요. 나중에 채워지면 다시 펼쳐요. */
function fillAds(){
  document.querySelectorAll(".adslot").forEach(slot => {
    if (slot.firstElementChild || !slot.offsetWidth) return;
    const ins = document.createElement("ins");
    ins.className = "adsbygoogle ad-result";
    ins.dataset.adClient = "ca-pub-7488656479974609";
    ins.dataset.adSlot = "4452913457";
    slot.appendChild(ins);
    const zone = slot.closest(".adzone");
    const off = v => { if (zone) zone.classList.toggle("adzone-off", v); };
    const sync = () => { const st = ins.getAttribute("data-ad-status"); if (st === "unfilled") off(true); else if (st === "filled") off(false); };
    new MutationObserver(sync).observe(ins, {attributes: true, attributeFilter: ["data-ad-status"]});
    setTimeout(() => { if (!ins.getAttribute("data-ad-status")) off(true); }, 6000);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch(e) { off(true); }
  });
}
