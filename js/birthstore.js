/* 생년월일을 이 기기의 localStorage 에만 저장하고 다시 불러옵니다. 서버로는 보내지 않습니다.
   모든 언어·모든 입력 화면이 같은 키("birth")를 써서, 어느 페이지에서 입력해도 다른 페이지가 채워집니다.
   저장 모양: {cal:"S"|"L", leap:bool, ymd:"YYYYMMDD"(입력한 그대로, 음력이면 음력), hb:-1..11, gd:""|"M"|"F"} */
(function(w){
"use strict";
var KEY = "birth";

function rd(k){ try { return JSON.parse(localStorage.getItem(k) || "null"); } catch(e){ return null; } }
function wr(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } }

/* 저장된 값이 깨졌거나 예전 모양이어도 안전한 값으로 맞춥니다. 날짜가 없으면 null. */
function clean(o){
  if (!o || typeof o !== "object" || !/^\d{8}$/.test(String(o.ymd))) return null;
  var cal = o.cal === "L" ? "L" : "S";
  var hb = parseInt(o.hb, 10);
  return {
    cal: cal,
    leap: cal === "L" && o.leap === true,
    ymd: String(o.ymd),
    hb: hb >= 0 && hb <= 11 ? hb : -1,
    gd: o.gd === "M" || o.gd === "F" ? o.gd : ""
  };
}

w.BirthStore = {
  load: function(key){ return clean(rd(key || KEY)); },
  save: function(o, key){ var c = clean(o); return c ? wr(key || KEY, c) : false; },
  clear: function(key){ try { localStorage.removeItem(key || KEY); } catch(e){} },
  /* 입력칸 값(년·월·날)을 ymd 8자리로 */
  ymd: function(y, m, d){ return String(+y).padStart(4, "0") + String(+m).padStart(2, "0") + String(+d).padStart(2, "0"); }
};
})(window);
