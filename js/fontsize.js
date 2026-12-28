/* 궁합·띠별 페이지용 글자 크기 (보통/크게/아주 크게). 메인과 같은 저장값(fz)을 씁니다. */
(function(){
  function set(z){
    z = +z || 1;
    document.querySelectorAll(".wrap").forEach(el => el.style.zoom = z);
    document.documentElement.style.setProperty("--zoom", String(z));   // 광고 자리는 확대하지 않으려고 씀
    document.querySelectorAll(".fsbar button").forEach(b => b.classList.toggle("on", +b.dataset.z === z));
    try { localStorage.setItem("fz", String(z)); } catch(e) {}
  }
  document.querySelectorAll(".fsbar button").forEach(b => b.addEventListener("click", () => set(b.dataset.z)));
  let z = "1"; try { z = localStorage.getItem("fz") || "1"; } catch(e) {}
  set(z);
})();
