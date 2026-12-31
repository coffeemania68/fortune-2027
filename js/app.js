/* 화면 이동(#/주소), 입력, 시트, 오늘 운세, 행운 번호, 꿈 검색.
   계산(analyze, render, dailyFortune, Tojeong.calc)은 saju.js·tojeong.js 를 그대로 씁니다. */
(function(){
"use strict";

/* ---------- 공통 ---------- */
const FROM = "from=saju";
window.blogUrl = u => u + (u.indexOf("?") >= 0 ? "&" : "?") + FROM;
let toastTimer = null;
window.toast = msg => {
  const t = $("toast"); t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add("hidden"), 2600);
};
const pad = n => String(n).padStart(2,"0");
function hashStr(s){ let h = 2166136261; for (let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const ss = { get(k){ try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch(e){ return null; } },
             set(k,v){ try { sessionStorage.setItem(k, JSON.stringify(v)); } catch(e){} } };
const ls = { get(k){ try { return JSON.parse(localStorage.getItem(k) || "null"); } catch(e){ return null; } },
             set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} },
             del(k){ try { localStorage.removeItem(k); } catch(e){} } };

/* ---------- 꿈 목록 (dreams.json) ---------- */
let DREAMS = [];
const dreamsReady = fetch("dreams.json", {cache:"no-cache"})
  .then(r => r.ok ? r.json() : {posts:[]}).then(j => { DREAMS = j.posts || []; }).catch(() => { DREAMS = []; });
const norm = s => String(s||"").toLowerCase().replace(/\s+/g,"").replace(/해몽|꿈/g,"");
const PARTICLE = /^(이|가|을|를|에|의|은|는|도|과|와|에서|이나|나)$/;
function dreamSearch(q){
  const nq = norm(q);
  if (!nq) return [];
  const out = [];
  for (const p of DREAMS){
    let sc = 0;
    for (const k of p.k){
      const nk = norm(k);
      if (!nk) continue;
      if (nk === nq) { sc = 100; break; }
      if (nq.length === 1){
        const first = k.trim().split(/\s+/)[0];
        if (first.startsWith(q.trim()) && PARTICLE.test(first.slice(q.trim().length))) sc = Math.max(sc, 60);
      } else {
        if (nk.startsWith(nq) || (nq.startsWith(nk) && nk.length >= 2)) sc = Math.max(sc, 60);
        else if (nk.includes(nq)) sc = Math.max(sc, 40);
      }
    }
    if (nq.length >= 2){
      if (sc < 30 && norm(p.title).includes(nq)) sc = 30;
      if (sc < 10 && norm(p.d).includes(nq)) sc = 10;
    }
    if (sc > 0) out.push({p, sc});
  }
  out.sort((a,b) => b.sc - a.sc || (a.p.date < b.p.date ? 1 : -1));
  return out;
}
window.dreamHref = q => {
  if (!q) return null;
  const r = dreamSearch(q);
  return r.length && r[0].sc >= 60 ? blogUrl(r[0].p.url) : null;
};

/* ---------- 글자 크기 (모든 화면) ---------- */
let Z = 1;
function setZoom(z){
  Z = +z || 1;
  document.body.dataset.z = String(Z);
  document.documentElement.style.setProperty("--zoom", String(Z));
  document.querySelectorAll("#wrap, .sheet-in").forEach(el => el.style.zoom = Z);
  document.querySelectorAll(".fsbar button").forEach(b => { const on = +b.dataset.z === Z; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
  try { localStorage.setItem("fz", String(Z)); } catch(e) {}
  layout();
}
document.querySelectorAll(".fsbar button").forEach(b => b.addEventListener("click", () => setZoom(b.dataset.z)));

function layout(){
  fitTiles();
}
function fitTiles(){
  const t = $("tiles");
  if (!$("v-result").classList.contains("on")) return;
  t.style.minHeight = "";
  const top = t.getBoundingClientRect().top + window.scrollY;
  const nav = $("bnav").getBoundingClientRect().height;
  const yt = $("ytBtn").getBoundingClientRect().height + 12 * Z;
  const avail = window.innerHeight - top - nav - yt - 12;
  t.style.minHeight = Math.max(0, avail / Z) + "px";
}
window.addEventListener("resize", layout);

/* ---------- 입력 상태 ---------- */
// cal: S 양력 / L 음력, leap: 윤달, ymd: 8자리, hb: 시(-1 모름), gd: ""|M|F
const S = Object.assign({cal:"", leap:false, ymd:"", hb:-1, gd:""}, BirthStore.load() || {}, ss.get("input") || {});
function currentInput(){ return S.ymd ? S : null; }
function saveSession(){ ss.set("input", {cal:S.cal, leap:S.leap, ymd:S.ymd, hb:S.hb, gd:S.gd}); }
/* 생년월일·시간·성별은 바꿀 때마다 이 기기(localStorage)에만 자동 저장해요. 서버로 보내지 않아요. */
function saveRemember(){ if (resolve(S).y) BirthStore.save(S); refreshForget(); }
function refreshForget(){ $("forget").classList.toggle("hidden", !BirthStore.load()); }

const RES = {};
function resolve(inp){
  const key = [inp.cal, inp.leap, inp.ymd].join("|");
  if (RES[key]) return RES[key];
  const s = inp.ymd || "";
  if (!/^\d{8}$/.test(s)) return {err:"생년월일 8자리를 눌러 주세요. 예: 19750510"};
  let y = +s.slice(0,4), m = +s.slice(4,6), d = +s.slice(6,8), note = "";
  const ly = y, lm = m, ld = d;
  if (inp.cal === "L"){
    if (!(y>=1900 && y<=2026 && m>=1 && m<=12 && d>=1 && d<=30)) return {err:"음력 생년월일을 정확히 입력해 주세요."};
    let c = null; try { c = lunarToSolar(y,m,d,inp.leap); } catch(e) {}
    if (!c || c[0] > 2026) return {err:"없는 음력 날짜예요. 날짜와 '윤달'을 다시 확인해 주세요."};
    note = `음력 ${y}.${m}.${d}${inp.leap?"(윤달)":""} → 양력 ${c[0]}.${c[1]}.${c[2]}`;
    [y,m,d] = c;
  }
  const dt = new Date(y, m-1, d);
  if (!(y>=1900 && y<=2026 && dt.getFullYear()===y && dt.getMonth()===m-1 && dt.getDate()===d) || dt > new Date())
    return {err:"생년월일을 정확히 입력해 주세요."};
  const sy = (m < 2 || (m === 2 && d < 4)) ? y-1 : y;
  return RES[key] = {y, m, d, note, tti: ((sy-4)%12+12)%12, ly, lm, ld};
}

/* ---------- 결과 계산 (같은 입력이면 다시 계산하지 않음) ---------- */
let R = null, RKEY = "";
function compute(inp){
  if (!inp) return null;
  const key = JSON.stringify([inp.cal, inp.leap, inp.ymd, inp.hb, inp.gd]);
  if (R && key === RKEY) return R;
  const v = resolve(inp);
  if (v.err) return null;
  const r = analyze(v.y, v.m, v.d, inp.hb, inp.gd);
  r.lunarNote = v.note;
  r.tj = Tojeong.calc(v.y, v.m, v.d);
  render(r);
  renderTojeong(r);
  lastR = r; R = r; RKEY = key;
  renderTiles(r);
  return r;
}

const MONTH_NAMES = ["1월(정월)","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월(섣달)"];
function renderTojeong(r){
  const T = r.tj, G = (window.TOJEONG || {})[T.code];
  const how = `<div class="card"><h3>어떻게 뽑았나요</h3><p class="sub">음력 생일 ${T.lunar.lm}월 ${T.lunar.ld}일과 2027년 세는 나이 ${T.age}세로 상괘 ${T.up}, 중괘 ${T.mid}, 하괘 ${T.low}${T.low===2?"를":"을"} 얻었어요. 상괘는 나이와 2027년 태세수(${T.taese}), 중괘는 2027년 생월의 날수(${T.days}일)와 월건수(${T.wolgeon}), 하괘는 생일과 그날 일진수(${T.iljin})로 계산해요. 풀이 문장은 이 사이트에서 새로 쓴 것이에요.</p></div>`;
  $("t0").innerHTML = G ? `
    <div class="card hero">
      <span class="badge">${ANIMALS[r.yb]}띠</span><span class="badge">2027년 ${T.age}세(세는 나이)</span>
      <h2>${G.t}</h2>
      <p class="tj-code">${T.code}괘<span class="tj-flow">${G.f}</span></p>
    </div>
    <div class="card"><h3>2027년 한 해 운세</h3><p>${G.y}</p></div>
    <div class="card"><h3>달마다 보는 운세 (음력)</h3>${G.m.map((t,i)=>`<div class="month"><div class="mh"><b>${MONTH_NAMES[i]}</b></div><p>${t}</p></div>`).join("")}</div>
    ${cpCard("tojeong")}
    ${how}` : `
    <div class="card hero"><h2>${T.code}괘</h2><p>이 괘의 풀이는 아직 준비 중이에요.</p></div>${how}`;
}

/* ---------- 결과 요약 화면: 토정비결 1칸 + 신년운세 6칸 ---------- */
const PAGES = [
  ["tojeong","t0","2027 토정비결"], ["total","t1","종합"], ["fields","t2","분야별"], ["monthly","t3","월별"],
  ["daeun","t6","10년 흐름"], ["lucky","t4","행운"], ["dream","t5","올해의 꿈"]
];
const readMin = id => Math.max(1, Math.round($(id).textContent.replace(/\s/g,"").length / 500));
const firstSentence = s => (String(s).match(/^[^.!?]*[.!?]/) || [s])[0];
function renderTiles(r){
  const f = r.f, G = (window.TOJEONG || {})[r.tj.code];
  const cur = r.daeun && r.daeun.list.find(x => x.cur);
  const L = LUCKY_EL[r.luckEl];
  const prev = {
    tojeong: G ? `${r.tj.code}괘 · ${G.t}. ${firstSentence(G.y)}` : `${r.tj.code}괘 풀이를 준비하고 있어요.`,
    total: `${f.title}. ${f.summary}`,
    fields: `재물 ${r.catScores[1]} · 애정 ${r.catScores[2]} · 일 ${r.catScores[3]} · 건강 ${r.catScores[4]}점. 재물·투자는 ${r.timing.money}이 좋아요.`,
    monthly: `가장 좋은 달 ${r.best.map(m=>m.label).join(", ")} · 조심할 달 ${r.worst.map(m=>m.label).join(", ")}`,
    daeun: r.daeun ? (cur ? `지금은 ${STEMS[cur.st]}${BR[cur.brn]} 대운, ${SIP_KEY[cur.sp]}의 10년이에요. ${DAEUN_TXT[cur.sp]}` : "아직 첫 대운이 시작되기 전이에요.") : "성별을 고르면 10년마다 바뀌는 큰 흐름을 볼 수 있어요.",
    lucky: `행운의 색 ${L.color} · 숫자 ${L.num} · 방향 ${L.dir}`,
    dream: f.dream.slice(0,2).map(t => t.split(":")[0]).join(", ")
  };
  const ZOD = ["rat","ox","tiger","rabbit","dragon","snake","horse","goat","monkey","rooster","dog","pig"];
  $("zimg").src = "img/zodiac/" + ZOD[r.yb] + ".webp";
  $("zimg").alt = ANIMALS[r.yb] + "띠";
  $("wpBtn").href = "img/wall/" + ZOD[r.yb] + ".jpg";
  $("wpBtn").setAttribute("download", ZOD[r.yb] + "-najeon-wallpaper.jpg");
  $("sumText").innerHTML = `${ANIMALS[r.yb]}띠 · <b>${r.totalScore}점</b>`;
  const bv = resolve(S);
  $("editBirthNow").textContent = bv.err ? "" : `저장된 생일 ${bv.ly}.${bv.lm}.${bv.ld} (${S.cal === "L" ? "음력" : "양력"})`;
  $("tiles").innerHTML = PAGES.map(([k,id,name],i) =>
    `<a class="tile${i===0?" wide":""}" href="#/r/${k}"><b>${name}</b><p>${prev[k]}</p><small>읽는 시간 약 ${readMin(id)}분</small></a>`).join("");
}

/* ---------- 화면 전환 ---------- */
const VIEWS = ["v-gate","v-birth","v-load","v-result","v-answer","v-today","v-dream"];
function show(id){
  VIEWS.forEach(v => $(v).classList.toggle("on", v === id));
  /* 맨 위 줄(글자 크기)은 첫 화면(대문)과 두 번째 화면(생년월일)까지만 보여 줘요 */
  document.querySelector(".top").classList.toggle("hidden", id !== "v-gate" && id !== "v-birth");
}
function setNav(k){ document.querySelectorAll("#bnav a").forEach(a => a.classList.toggle("on", a.dataset.nav === k)); }
function syncBars(){
  document.body.classList.toggle("has-act", !$("birthBar").classList.contains("hidden"));
}
function closeMore(){
  $("moreMenu").classList.add("hidden");
  $("moreBtn").setAttribute("aria-expanded", "false");
}
function setAct(on, mode){
  /* 소리 듣기·처음으로·공유는 별도 줄 대신 아래 탭 줄의 ☰ 더보기 메뉴로 */
  $("moreBtn").classList.toggle("hidden", !on);
  if (!on) closeMore();
  $("aShare").textContent = mode === "answer" ? "공유하기" : "결과 공유하기";
  syncBars();
}
$("moreBtn").addEventListener("click", () => {
  const open = $("moreMenu").classList.toggle("hidden") === false;
  $("moreBtn").setAttribute("aria-expanded", open ? "true" : "false");
});
$("moreClose").addEventListener("click", closeMore);
function setBirthBar(on){ $("birthBar").classList.toggle("hidden", !on); document.body.classList.toggle("has-birth", !!on); syncBars(); }
function closeSheet(id){ $(id).classList.add("hidden"); }
let actMode = "";   // "answer" | "today" | "result"
let curPage = "";

function route(){
  stopSpeak();
  document.body.classList.remove("has-cp");
  if (window.GateFx) GateFx.setActive((location.hash.replace(/^#/,"") || "/").split("?")[0] === "/");
  document.body.classList.toggle("is-gate", (location.hash.replace(/^#/,"") || "/").split("?")[0] === "/");
  closeSheet("shareSheet"); closeSheet("pageSheet");
  const h = (location.hash.replace(/^#/,"") || "/").split("?")[0];
  const inp = currentInput();
  if (h === "/tojeong") return location.replace(compute(inp) ? "#/r/tojeong" : "#/");
  if (h === "/year")    return location.replace(compute(inp) ? "#/result" : "#/birth");
  closePick();
  setAct(false); setBirthBar(false); actMode = "";
  /* 생일을 고치다 그만둬도 저장된 생일은 그대로예요: 입력이 비어 있으면 저장된 값으로 되돌려요 */
  const saved = BirthStore.load();
  if (!S.ymd && saved && h.indexOf("/birth") !== 0) Object.assign(S, saved);
  $("gateEdit").classList.toggle("hidden", !(saved || S.ymd));

  if (h === "/" ){ show("v-gate"); setNav("tojeong"); }
  else if (h === "/birth" || h === "/birth/more" || h === "/birth/edit"){
    if (h === "/birth/edit"){      // 저장된 생일을 입력 칸에 채워 두고 바로 고칠 수 있게
      if (!S.ymd && saved) Object.assign(S, saved);
      F.y = F.m = F.d = ""; B.m = B.d = false; fromYmd();
    }
    show("v-birth"); fillBirth();
    if (h === "/birth/more" && resolve(S).err) return location.replace("#/birth");
  }
  else if (h === "/result"){
    if (!compute(inp)) return location.replace("#/birth");
    show("v-result"); setNav("year"); curPage = ""; actMode = "result";
  }
  else if (h.indexOf("/r/") === 0){
    const k = h.slice(3), pg = PAGES.find(p => p[0] === k);
    if (!pg) return location.replace("#/result");
    if (!compute(inp)) return location.replace("#/birth");
    show("v-answer"); setNav(k === "tojeong" ? "tojeong" : "year");
    PAGES.forEach(p => $(p[1]).classList.toggle("hidden", p[0] !== k));
    $("chips7").innerHTML = PAGES.map(p => `<a href="#/r/${p[0]}"${p[0]===k?' class="on" aria-current="page"':''}>${p[0]==="tojeong"?"토정비결":p[2]}</a>`).join("");
    setAct(true, "answer"); actMode = "answer"; curPage = k;
    syncCpBar();
  }
  else if (h === "/today"){
    const q = new URLSearchParams(location.hash.split("?")[1] || ""), a = TTI_SLUG.indexOf(q.get("tti"));
    todaySel = a >= 0 ? a : null;   // 공유받은 링크(#/today?tti=rat)면 그 띠를 바로 보여 줌
    show("v-today"); setNav("today"); renderToday();
    if (todaySel !== null) setTimeout(() => $("dailyBox").scrollIntoView({block:"start"}), 0);
  }
  else if (h === "/dream"){ show("v-dream"); setNav("today"); renderDreamChips(); }
  else return location.replace("#/");
  window.scrollTo(0,0);
  if (h === "/birth/more") $("st3").scrollIntoView({block:"start"});
  if (h === "/birth/edit") setTimeout(focusBirth, 60);
  layout(); progress(); resetBars();
}
window.addEventListener("hashchange", route);

/* ---------- 생년월일: 1단계(양력/음력) → 2단계(해·달·날) → 3단계(시간·성별, 선택) ---------- */
const F = {y:"", m:"", d:""};      // 입력칸에 적힌 글자
const B = {m:false, d:false};      // 칸을 벗어났는지 (한 자리 달·날을 확정할 때 씀)
const inRange = (v, a, b) => v !== "" && +v >= a && +v <= b;
const yDone = () => F.y.length === 4;
const mDone = () => inRange(F.m,1,12) && (F.m.length === 2 || +F.m >= 2 || B.m);
const dDone = () => inRange(F.d,1,31) && (F.d.length === 2 || +F.d >= 4 || B.d);
let st3Open = false;

function fromYmd(){
  const d = S.ymd || "";
  if (/^\d{8}$/.test(d)){ F.y = d.slice(0,4); F.m = String(+d.slice(4,6)); F.d = String(+d.slice(6,8)); B.m = B.d = true; }
}
function fillBirth(){
  if (!F.y && !F.m && !F.d) fromYmd();
  $("fy").value = F.y; $("fm").value = F.m; $("fd").value = F.d;
  refreshForget();
  paintMore();
  refreshBirth({scroll:false});
}
function refreshBirth(o){
  o = o || {};
  const chosen = !!S.cal;
  document.querySelectorAll("#calSeg button").forEach(b => { const on = b.dataset.cal === S.cal; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
  $("leapRow").classList.toggle("hidden", S.cal !== "L");
  $("leap").setAttribute("aria-checked", S.cal === "L" && S.leap ? "true" : "false");
  const st2Was = !$("st2").classList.contains("hidden");
  $("st2").classList.toggle("hidden", !chosen);
  if (chosen && !st2Was && o.scroll) $("st2").scrollIntoView({block:"nearest"});

  let err = "", msg = "", ok = false;
  S.ymd = "";
  if (chosen){
    if (F.m.length === 2 && !inRange(F.m,1,12)) err = "달은 1부터 12까지 눌러 주세요.";
    else if (F.d.length === 2 && !inRange(F.d,1,31)) err = "날은 1부터 31까지 눌러 주세요.";
    else if (yDone() && (+F.y < 1900 || +F.y > 2026)) err = "해는 1900년부터 2026년까지예요.";
    else if (yDone() && mDone() && dDone()){
      S.ymd = F.y + String(+F.m).padStart(2,"0") + String(+F.d).padStart(2,"0");
      const v = resolve(S);
      if (v.err){ err = v.err; S.ymd = ""; }
      else {
        ok = true;
        msg = S.cal === "L"
          ? `음력 ${v.ly}년 ${v.lm}월 ${v.ld}일${S.leap?"(윤달)":""}, 양력 ${v.y}년 ${v.m}월 ${v.d}일 · ${ANIMALS[v.tti]}띠 · 맞나요?`
          : `${v.y}년 ${v.m}월 ${v.d}일 · ${ANIMALS[v.tti]}띠 · 맞나요?`;
      }
    }
  }
  $("ymdOk").textContent = msg;
  $("err").textContent = err;
  $("go").classList.toggle("hidden", !ok);
  setBirthBar(ok || !!err);
  $("st3").classList.toggle("hidden", !ok);
  if (ok && !st3Open && o.scroll) { closePick(); $("st3").scrollIntoView({block:"start"}); }
  st3Open = ok;
  if (ok){ saveSession(); saveRemember(); }
  return ok;
}

/* 해·달·날 직접 입력 */
["y","m","d"].forEach(k => {
  const el = $("f"+k), max = k === "y" ? 4 : 2;
  el.addEventListener("input", () => {
    const v = el.value.replace(/\D/g,"").slice(0,max);
    el.value = v; F[k] = v; if (k !== "y") B[k] = false;
    refreshBirth({scroll:true});
    if (k === "y" && yDone()) $("fm").focus();
    else if (k === "m" && inRange(F.m,1,12) && (F.m.length === 2 || +F.m >= 2)) $("fd").focus();
    else if (k === "d" && dDone()) el.blur();
  });
  el.addEventListener("blur", () => { if (k !== "y"){ B[k] = true; refreshBirth({scroll:true}); } });
  el.addEventListener("focus", () => closePick());
  el.addEventListener("keydown", e => { if (e.key === "Backspace" && el.value === "" && k !== "y"){ e.preventDefault(); $(k === "m" ? "fy" : "fm").focus(); } });
});

/* 화살표 → 숫자 목록 */
let pickKind = "";
const PICK_TITLE = {y:"태어난 해를 눌러 주세요", m:"태어난 달을 눌러 주세요", d:"태어난 날을 눌러 주세요"};
function closePick(){
  pickKind = "";
  $("pick").classList.add("hidden");
  document.querySelectorAll(".arrow").forEach(b => b.setAttribute("aria-expanded","false"));
}
function openPick(k){
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  pickKind = k;
  const sel = +F[k] || 0;
  const btn = n => `<button type="button" data-v="${n}"${n === sel ? ' class="on" aria-pressed="true"' : ''}>${n}</button>`;
  const rng = (a, b) => { let h = ""; for (let n = a; n <= b; n++) h += btn(n); return h; };
  let html;
  if (k === "y") html = `<div class="ph">자주 쓰는 해 · 1950~1989년</div>${rng(1950,1989)}<div class="ph">1990~2026년</div>${rng(1990,2026)}<div class="ph">1900~1949년</div>${rng(1900,1949)}`;
  else if (k === "m") html = rng(1,12);
  else html = rng(1,31);
  $("pickTitle").textContent = PICK_TITLE[k];
  $("pickGrid").className = "pgrid" + (k === "d" ? " dd" : "");
  $("pickGrid").innerHTML = html;
  $("pick").classList.remove("hidden");
  document.querySelectorAll(".arrow").forEach(b => b.setAttribute("aria-expanded", b.dataset.pick === k ? "true" : "false"));
  const on = $("pickGrid").querySelector(".on");
  $("pickBody").scrollTop = on ? Math.max(0, on.offsetTop - 70) : 0;
  $("pick").scrollIntoView({block:"nearest"});
}
document.querySelectorAll(".arrow").forEach(b => b.addEventListener("click", () => {
  const k = b.dataset.pick;
  if (pickKind === k) closePick(); else openPick(k);
}));
$("pickClose").addEventListener("click", closePick);
$("pickGrid").addEventListener("click", e => {
  const b = e.target.closest("button[data-v]");
  if (!b || !pickKind) return;
  const k = pickKind;
  F[k] = b.dataset.v; $("f"+k).value = F[k];
  if (k !== "y") B[k] = true;
  const next = ["y","m","d"].find(x => !F[x]);      // 비어 있는 다음 칸 목록을 이어서 펼침
  refreshBirth({scroll:true});
  if (next) openPick(next); else closePick();
});

/* 1단계 */
document.querySelectorAll("#calSeg button").forEach(b => b.addEventListener("click", () => {
  S.cal = b.dataset.cal; if (S.cal !== "L") S.leap = false;
  refreshBirth({scroll:true});
  saveRemember();
}));
$("leap").addEventListener("click", () => {
  S.leap = !S.leap;
  refreshBirth({scroll:true});
  saveRemember();
});
$("forget").addEventListener("click", () => {
  BirthStore.clear(); refreshForget();
  toast("이 휴대폰에 기억한 생년월일을 지웠어요.");
});

/* 생년월일 수정: 저장된 생일은 그대로 두고 해 입력 칸으로 바로 가서 글자를 선택해 둬요 */
function focusBirth(){
  const el = S.cal ? $("fy") : document.querySelector("#calSeg button");
  if (!el) return;
  el.scrollIntoView({block:"center"});
  try { el.focus({preventScroll:true}); } catch(e) { el.focus(); }
  if (el.select) el.select();
}

/* 3단계: 시간·성별 */
(function(){
  const names = HOURS.map(t => { const [n, time] = t.split(" "); return [n, time.replace(/[()]/g,"")]; });
  $("hgrid").innerHTML = `<button type="button" class="wide" data-h="-1">모름</button>` +
    names.map(([n,t],i) => `<button type="button" data-h="${i}">${n}<small>${t}</small></button>`).join("");
  $("hgrid").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { S.hb = +b.dataset.h; paintMore(); saveSession(); saveRemember(); }));
  document.querySelectorAll("#gdSeg button").forEach(b => b.addEventListener("click", () => { S.gd = b.dataset.gd; paintMore(); saveSession(); saveRemember(); }));
})();
function paintMore(){
  $("hgrid").querySelectorAll("button").forEach(b => b.classList.toggle("on", +b.dataset.h === S.hb));
  document.querySelectorAll("#gdSeg button").forEach(b => b.classList.toggle("on", b.dataset.gd === S.gd));
}
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (!$("shareSheet").classList.contains("hidden")) closeSheet("shareSheet");
  else if (!$("pageSheet").classList.contains("hidden")) closeSheet("pageSheet");
  else closePick();
});
function startLoading(){
  saveSession(); saveRemember();
  show("v-load");
  setBirthBar(false);
  const msgs = ["사주 네 기둥을 세우는 중…","토정비결 괘를 뽑는 중…","2027년 정미년의 기운과 맞춰 보는 중…"];
  let i = 0; $("loadMsg").textContent = msgs[0];
  const timer = setInterval(() => { i++; if (i < msgs.length) $("loadMsg").textContent = msgs[i]; }, 600);
  setTimeout(() => { clearInterval(timer); compute(S); location.replace("#/result"); }, 1800);
}
$("go").addEventListener("click", startLoading);

/* ---------- 오늘 운세 + 오늘의 행운 번호 ---------- */
let todaySel = null, lastDaily = null, popBusy = false;
/* 띠 버튼을 누르면 그림이 버튼 자리에서 화면 가운데로 살짝 커졌다가(0.4초) 잠깐 머문 뒤 사라지고, 그 사이에 해설 칸으로 부드럽게 스크롤해요.
   움직임 줄이기 설정이면 팝업 없이 바로 이동해요. */
function zodiacPop(btn, label, scrollTo){
  const r = btn.getBoundingClientRect(), zi = btn.querySelector(".zi");
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !zi || !r.width || !Element.prototype.animate){ scrollTo(false); return; }
  const vw = window.innerWidth, vh = window.innerHeight;
  const w = Math.min(vw * 0.74, 300), h = Math.min(w * r.height / r.width, vh * 0.6);
  const bg = document.createElement("div"); bg.className = "zpop-bg";
  const c = document.createElement("div"); c.className = "zpop";
  c.style.cssText = `--img:${zi.style.getPropertyValue("--img")};left:${(vw - w) / 2}px;top:${(vh - h) / 2}px;width:${w}px;height:${h}px`;
  c.innerHTML = `<span>${label}</span>`;
  document.body.append(bg, c);
  const from = `translate(${r.left + r.width/2 - vw/2}px,${r.top + r.height/2 - vh/2}px) scale(${r.width / w})`;
  popBusy = true;
  c.animate([{transform:from, opacity:.85}, {transform:"none", opacity:1}], {duration:400, easing:"cubic-bezier(.2,.9,.3,1.15)", fill:"forwards"});
  bg.animate([{opacity:0}, {opacity:1}], {duration:400, fill:"forwards"});
  setTimeout(() => {
    scrollTo(true);
    c.animate([{transform:"none", opacity:1}, {transform:"scale(.9)", opacity:0}], {duration:450, easing:"ease-in", fill:"forwards"});
    bg.animate([{opacity:1}, {opacity:0}], {duration:450, fill:"forwards"});
  }, 800);
  setTimeout(() => { c.remove(); bg.remove(); popBusy = false; }, 1300);
}
function myBirth(){ const inp = currentInput(); if (!inp) return null; const v = resolve(inp); return v.err ? null : v; }
function renderToday(){
  const t = new Date();
  $("todayDate").textContent = `${t.getFullYear()}년 ${t.getMonth()+1}월 ${t.getDate()}일`;
  const b = myBirth();
  const sel = todaySel;          // 직접 누르기 전에는 아무 띠도 미리 고르지 않음
  const ZSLUG = ["rat","ox","tiger","rabbit","dragon","snake","horse","goat","monkey","rooster","dog","pig"];
  $("tgrid").innerHTML = ANIMALS.map((n,i) => { const yy = ttiYears(i); return `<button type="button" data-a="${i}" aria-label="${n}띠 ${yy}년생"${i===sel?' class="last" aria-pressed="true"':''}><span class="zi" style="--img:url(img/zodiac-bright/${ZSLUG[i]}.webp)" aria-hidden="true"></span><span class="zt">${yy}년생</span></button>`; }).join("");
  $("tgrid").querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
    if (popBusy) return;
    const a = +btn.dataset.a;
    todaySel = a;
    /* 그림을 살짝 키워 보여 준 뒤, 해설 칸으로 부드럽게 스크롤해요 */
    zodiacPop(btn, `${ANIMALS[a]}띠`, smooth => $("dailyBox").scrollIntoView(smooth ? {behavior:"smooth", block:"start"} : {block:"start"}));
    renderToday();
  }));
  if (sel === null){ $("dailyBox").classList.add("hidden"); setAct(false); return; }
  showDaily(sel, b);
}
function lottoNumbers(seedKey){
  const rnd = seeded(hashStr(seedKey));
  const pool = Array.from({length:45}, (_,i) => i+1);
  for (let i=0;i<6;i++){ const j = i + Math.floor(rnd()*(45-i)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0,6).sort((a,b) => a-b);
}
function showDaily(a, b){
  const f = dailyFortune(a, new Date());
  const dkey = `${f.y}-${pad(f.m)}-${pad(f.d)}`;
  const useBirth = b && b.tti === a;
  const nums = lottoNumbers(useBirth ? `${dkey}|${b.y}${pad(b.m)}${pad(b.d)}` : `${dkey}|tti${a}`);
  lastDaily = {a, f, nums};
  const catHtml = f.cats.map(c => `<div class="sec dcat"><div class="sec-h"><b>${c.k}</b><span>${c.s}점</span></div><div class="bar ${cls(c.s)}"><i style="width:${c.s}%"></i></div><p>${c.t}</p></div>`).join("");
  $("dailyOut").innerHTML = `
    <h2>${ANIMALS[a]}띠 오늘의 운세</h2>
    <div class="date">${f.m}월 ${f.d}일 ${f.w}요일 · ${f.ilj}일</div>
    <div class="date" style="margin-top:-8px">${ttiYears(a)}년생</div>
    <div class="dscore" role="img" aria-label="오늘의 총운 100점 만점에 ${f.score}점"><span class="sc">${f.score}<small>점</small></span><span class="dg-b">${[1,2,3,4,5].map(i => `<i${i<=f.stars?' class="on"':''}></i>`).join("")}</span></div>
    <p class="hint" style="margin:0">${f.relTxt}</p>
    <p class="dline">${f.line}</p>
    ${catHtml}
    <div class="lucky3">
      <div><small>행운의 숫자</small>${f.nums.join(", ")}</div>
      <div><small>행운의 색</small>${f.color}</div>
      <div><small>행운의 방향</small>${f.dir}</div>
      <div><small>행운의 시간</small>${f.time}</div>
      <div><small>조심할 것</small>${f.care}</div>
    </div>
    <div class="dadv"><small>오늘의 한 줄 조언</small>${f.advice}</div>
    <p class="dbasis">풀이 근거: ${f.basis}</p>`;
  $("lottoOut").innerHTML = `
    <h3 style="margin-bottom:4px">오늘의 행운 번호</h3>
    <div class="balls">${nums.map(n => `<span>${n}</span>`).join("")}</div>
    <p style="margin:8px 0 0">재미로 보는 번호예요.</p>
    <p class="hint" style="margin-top:2px">${useBirth ? "생년월일" : ANIMALS[a]+"띠"} 기준이고, 오늘 하루 동안 같은 번호가 나와요.</p>`;
  $("dailyBox").classList.remove("hidden");
  $("todayCp").innerHTML = cpCard("today", a); syncCpBar();
  setAct(true, "today"); actMode = "today"; resetBars();
}

/* ---------- 꿈 검색 ---------- */
const QCHIPS = ["돼지","물","뱀","이빨","돈","불","죽은 사람","똥"];
function renderDreamChips(){
  $("qchips").innerHTML = QCHIPS.map(q => `<button type="button" data-q="${q}">${q}</button>`).join("");
  $("qchips").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { $("q").value = b.dataset.q; doSearch(b.dataset.q); }));
  if ($("q").value) doSearch($("q").value);
}
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function doSearch(q){
  q = String(q||"").trim();
  $("qchips").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.q === q));
  if (!q){ $("qres").classList.add("hidden"); return; }
  const res = dreamSearch(q).slice(0, 12);
  const all = `<a class="linkbtn" href="${blogUrl(BLOG_URL)}" target="_blank" rel="noopener">다른 꿈 풀이 더 보기 ›</a>`;
  $("qres").innerHTML = res.length
    ? `<h3>'${esc(q)}' 꿈, 이런 뜻이에요</h3><div class="rlist">${res.map(x => `<a href="${blogUrl(x.p.url)}" target="_blank" rel="noopener">${esc(x.p.title)}</a>`).join("")}</div><p style="margin-top:10px">${all}</p>`
    : `<h3>'${esc(q)}' 꿈은 아직 글이 없어요</h3><p>다른 낱말로 찾아보거나 블로그 전체 목록에서 골라 보세요.</p><p>${all}</p>`;
  $("qres").classList.remove("hidden");
}
$("qform").addEventListener("submit", e => { e.preventDefault(); $("q").blur(); doSearch($("q").value); });

/* ---------- 소리로 듣기 · 공유 ---------- */
function visibleAnswer(){ const p = PAGES.find(p => !$(p[1]).classList.contains("hidden")); return p; }
function shareInfo(){
  if (actMode === "today" && lastDaily){
    const {a, f, nums} = lastDaily;
    return {title:"오늘의 운세", url:`${SITE_URL}?from=share#/today?tti=${TTI_SLUG[a]}`, text:`[${f.m}월 ${f.d}일 ${ANIMALS[a]}띠 오늘의 운세] 총운 ${f.score}점 · ${f.line} 행운의 숫자 ${f.nums.join(", ")} · 행운의 색 ${f.color} · 조심할 것: ${f.care} · 한 줄 조언: ${f.advice} · 오늘의 행운 번호 ${nums.join(" ")}`};
  }
  const p = actMode === "answer" ? visibleAnswer() : null;
  if (p && p[0] === "tojeong" && R){
    const G = (window.TOJEONG || {})[R.tj.code];
    return {title:"2027 토정비결", url:ttiShareUrl(R.yb), text:`[2027 토정비결] ${ANIMALS[R.yb]}띠 ${R.tj.code}괘${G ? " · " + G.t : ""}`};
  }
  return {title:"2027 정미년 신년 운세", url:R ? ttiShareUrl(R.yb) : SITE_URL, text:$("shareText").value};
}
/* 신년운세·토정비결 공유 → 받은 사람은 같은 띠의 2027년 운세 페이지를 바로 봄 (생년월일은 주소에 넣지 않음) */
function ttiShareUrl(yb){ return `${SITE_URL}tti/${TTI_SLUG[yb]}/?from=share`; }
$("aSpeak").addEventListener("click", () => {
  if (actMode === "today"){
    const {a, f, nums} = lastDaily;
    speakText(`${ANIMALS[a]}띠 오늘의 운세. ${f.m}월 ${f.d}일. 오늘의 총운은 ${f.score}점이에요. ${f.line} ${f.cats.map(c => `${c.k} ${c.s}점. ${c.t}`).join(" ")} 행운의 숫자는 ${f.nums.join(", ")}. 행운의 색은 ${f.color}. 행운의 방향은 ${f.dir}. 행운의 시간은 ${f.time}. 오늘 조심할 것은 ${f.care}. 한 줄 조언. ${f.advice} 오늘의 행운 번호는 ${nums.join(", ")}. 재미로 보는 번호예요.`, $("aSpeak"));
  } else {
    const p = visibleAnswer(); if (p) speakText([...$(p[1]).children].filter(e => !e.classList.contains("cpbox")).map(e => e.innerText).join("\n"), $("aSpeak"));   // 쿠팡 카드는 읽지 않음
  }
});
function openShare(){ closeMore(); $("shareSheet").classList.remove("hidden"); }
$("aShare").addEventListener("click", openShare);
document.querySelectorAll(".sharebtn").forEach(b => b.addEventListener("click", openShare));
$("shareSheet").addEventListener("click", e => { if (e.target.id === "shareSheet") closeSheet("shareSheet"); });
$("sClose").addEventListener("click", () => closeSheet("shareSheet"));
$("sKakao").addEventListener("click", () => { const s = shareInfo(); closeSheet("shareSheet"); shareResult(s.title, s.text, s.url); });
$("sCopy").addEventListener("click", async () => {
  closeSheet("shareSheet");
  try { await navigator.clipboard.writeText(shareInfo().url || SITE_URL); toast("링크를 복사했어요"); }
  catch(e){ toast("복사하지 못했어요. 주소창의 주소를 길게 눌러 복사해 주세요."); }
});
$("sMore").addEventListener("click", () => { const s = shareInfo(); closeSheet("shareSheet"); shareResult(s.title, s.text, s.url); });

/* ---------- 다른 풀이 보기 (아래 고정 줄 버튼 → 목록) ---------- */
const PAGE_DESC = {
  tojeong:"옛 방식으로 풀어 보는 올해 운",
  total:"올해 전체 운을 한눈에",
  fields:"돈·사랑·일·건강은 어떤지",
  monthly:"달마다 어떤지 (2월부터)",
  daeun:"앞으로 10년의 큰 흐름",
  lucky:"행운의 색·숫자·방향",
  dream:"올해 꾸면 좋은 꿈"
};
function openPages(){
  stopSpeak();
  $("plist").innerHTML = PAGES.map(p => {
    const on = p[0] === curPage;
    return `<a href="#/r/${p[0]}"${on ? ' class="on" aria-current="page"' : ''}><b>${p[0]==="tojeong"?"토정비결":p[2]}${on ? " · 지금 보는 풀이" : ""}</b><span>${PAGE_DESC[p[0]]}</span></a>`;
  }).join("");
  $("pageSheet").classList.remove("hidden");
}
document.querySelectorAll(".pagesbtn").forEach(b => b.addEventListener("click", openPages));
$("plist").addEventListener("click", e => { if (e.target.closest("a")) closeSheet("pageSheet"); });
$("pClose").addEventListener("click", () => closeSheet("pageSheet"));
$("pageSheet").addEventListener("click", e => { if (e.target.id === "pageSheet") closeSheet("pageSheet"); });

/* ---------- 읽은 만큼 차는 막대 ---------- */
function progress(){
  if (!$("v-answer").classList.contains("on")) return;
  const el = document.documentElement, max = el.scrollHeight - window.innerHeight;
  $("progBar").style.width = (max > 0 ? Math.min(100, window.scrollY / max * 100) : 100) + "%";
}
window.addEventListener("scroll", progress, {passive:true});

/* ---------- 읽는 동안 아래 메뉴 숨기기 ----------
   내리면 메뉴가 숨고, 살짝 올리거나 끝에 닿으면 다시 나와요. */
let lastY = 0;
function hideNav(on){ document.body.classList.toggle("nav-off", on); }
function atEnd(){ return document.documentElement.scrollHeight - window.innerHeight - window.scrollY < 60; }
function resetBars(){ hideNav(false); lastY = window.scrollY; }
function onScrollBars(){
  const y = window.scrollY;
  if (!actMode || atEnd() || y < 80) { hideNav(false); lastY = y; return; }
  if (Math.abs(y - lastY) < 12) return;
  if (y > lastY) closeMore();
  hideNav(y > lastY);
  lastY = y;
}
window.addEventListener("scroll", onScrollBars, {passive:true});
$("bnav").addEventListener("focusin", () => hideNav(false));

/* 숫자 입력 중에는 하단 메뉴를 숨겨 '다음' 버튼이 키보드 바로 위에 보이게 */
const DATE_IDS = ["fy","fm","fd"];
document.addEventListener("focusin", e => { if (DATE_IDS.includes(e.target.id)) document.body.classList.add("kb"); });
document.addEventListener("focusout", e => { if (DATE_IDS.includes(e.target.id)) setTimeout(() => { if (!DATE_IDS.includes(document.activeElement && document.activeElement.id)) document.body.classList.remove("kb"); }, 120); });

/* ---------- 대문: 금가루·금 동전이 꽃잎처럼 살랑살랑 떨어짐 (가볍게: 16개, 움직임 줄이기 설정이면 안 만듦) ---------- */
(function initGateFx(){
  const box = $("gateFx");
  if (!box || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  const R = (a, b) => a + Math.random() * (b - a);
  const frag = document.createDocumentFragment();
  const add = (kind, n) => {
    for (let k = 0; k < n; k++){
      const i = document.createElement("i");
      const d = kind === "coin" ? R(11, 16) : R(8, 14);        // 떨어지는 데 걸리는 시간(초)
      i.className = "p " + kind;
      i.style.cssText = `--x:${R(3,97).toFixed(1)}%;--d:${d.toFixed(1)}s;--dl:-${R(0,d).toFixed(1)}s;--s:${R(2.4,4.2).toFixed(1)}s;--a:${R(10,28).toFixed(0)}px;--z:${(kind === "coin" ? R(15,24) : R(5,10)).toFixed(0)}px;--f:${R(1.1,2).toFixed(1)}s`;
      if (kind === "coin") i.appendChild(document.createElement("u"));
      frag.appendChild(i);
    }
  };
  add("dust", 10);
  box.appendChild(frag);
  document.addEventListener("visibilitychange", () => box.classList.toggle("paused", document.hidden));
})();

/* ---------- 홈: 띠 얼굴 12개 (누르면 그 띠 오늘 운세) ----------
   얼굴 위치(cx,cy)와 크기(d)는 그림 가로세로 대비 %, 얼굴이 원에 꽉 차고 귀·뿔은 원 밖으로 살짝 나와요 */
(function renderHome(){
  const box = $("hmFaces");
  if (!box) return;
  const SL = ["rat","ox","tiger","rabbit","dragon","snake","horse","goat","monkey","rooster","dog","pig"];
  const FC = [[47,36,48],[51,36,48],[51,32,52],[50,44,46],[49,38,46],[53,46,58],[49,45,58],[51,42,44],[49,42,48],[50,38,50],[51,39,48],[49,42,48]];
  box.innerHTML = ANIMALS.map((n,i) => `<a class="hm-f" href="#/today?tti=${TTI_SLUG[i]}" aria-label="${n}띠 오늘의 운세"><span class="hm-c" style="--cx:${FC[i][0]};--cy:${FC[i][1]};--d:${FC[i][2]}"><i></i><span class="hm-a"><img src="img/zodiac-bright/${SL[i]}.webp" alt="" width="700" height="700" decoding="async"></span><span class="hm-x"><img src="img/zodiac-bright/${SL[i]}.webp" alt="" width="700" height="700" decoding="async"></span></span><span>${ttiYears(i)}년생</span></a>`).join("");
})();

/* ---------- 시작 ---------- */
try { localStorage.removeItem("lastTti"); } catch(e) {}
let z0 = "1"; try { z0 = localStorage.getItem("fz") || "1"; } catch(e) {}
setZoom(z0);
dreamsReady.then(route);
})();
