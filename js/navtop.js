/* 모든 화면 맨 위 [← 뒤로] [⌂ 홈] 줄의 동작 (한국어·ja·es·zh-tw 공통).
   - 뒤로: 이 사이트 안에서 온 길이 있으면 한 단계 뒤로, 없으면 홈으로.
   - 홈: 이미 홈이면 눌러도 제자리라서 흐리게 표시해요.
   이동 기록은 세션 저장소의 숫자 하나뿐이고 서버로 보내지 않아요. */
(function(){
"use strict";
var nav = document.querySelector(".navtop");
if (!nav) return;
var back = nav.querySelector("[data-back]"), home = nav.querySelector("[data-home]");
var K = "navN";
function get(){ try { return parseInt(sessionStorage.getItem(K), 10) || 0; } catch(e){ return 0; } }
function set(n){ try { sessionStorage.setItem(K, String(Math.max(0, n))); } catch(e){} }
var homePath = (home.getAttribute("href") || "/").split("#")[0];
function norm(p){ return p.replace(/index\.html$/, ""); }
function isHome(){
  var h = location.hash.replace(/^#/, "");
  return norm(location.pathname) === norm(homePath) && (h === "" || h === "/");
}
function refresh(){
  var on = isHome();
  home.classList.toggle("on", on);
  if (on) home.setAttribute("aria-current", "page"); else home.removeAttribute("aria-current");
  var off = on && get() <= 1;
  back.classList.toggle("off", off);
  if (off) back.setAttribute("aria-disabled", "true"); else back.removeAttribute("aria-disabled");
}
set(get() + 1);          // 이 화면에 들어올 때마다 1 늘림
window.addEventListener("hashchange", function(){ set(get() + 1); refresh(); });
back.addEventListener("click", function(e){
  e.preventDefault();
  if (back.classList.contains("off")) return;
  if (get() > 1){
    var before = location.href;
    set(get() - 2);      // 뒤로 간 화면이 다시 1을 더해요
    history.back();
    setTimeout(function(){ if (location.href === before) location.href = home.href; }, 450);
  } else {
    location.href = home.href;
  }
});
home.addEventListener("click", function(e){
  if (home.classList.contains("on")){ e.preventDefault(); window.scrollTo({top:0, behavior:"smooth"}); }
});
refresh();
})();
