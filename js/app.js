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
  document.querySelectorAll("#wrap, .sheet-in").forEach(el => el.style.zoom = Z);
  document.querySelectorAll(".fsbar button").forEach(b => { const on = +b.dataset.z === Z; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
  try { localStorage.setItem("fz", String(Z)); } catch(e) {}
  layout();
}
document.querySelectorAll(".fsbar button").forEach(b => b.addEventListener("click", () => setZoom(b.dataset.z)));

function layout(){
  const hdr = document.querySelector(".top").getBoundingClientRect().height;
  const pw = $("progWrap");
  if (pw) pw.style.top = (hdr / Z) + "px";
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
const S = Object.assign({cal:"S", leap:false, ymd:"", hb:-1, gd:""}, ls.get("birth") || {}, ss.get("input") || {});
function currentInput(){ return S.ymd ? S : null; }
function saveSession(){ ss.set("input", {cal:S.cal, leap:S.leap, ymd:S.ymd, hb:S.hb, gd:S.gd}); }
function saveRemember(){ if ($("remember").checked && resolve(S).y) { ls.set("birth", {cal:S.cal, leap:S.leap, ymd:S.ymd}); } refreshForget(); }
function refreshForget(){ $("forget").classList.toggle("hidden", !ls.get("birth")); }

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
  $("sumText").innerHTML = `${ANIMALS[r.yb]}띠 · <b>${r.totalScore}점</b>`;
  $("tiles").innerHTML = PAGES.map(([k,id,name],i) =>
    `<a class="tile${i===0?" wide":""}" href="#/r/${k}"><b>${name}</b><p>${prev[k]}</p><small>읽는 시간 약 ${readMin(id)}분</small></a>`).join("");
}

/* ---------- 화면 전환 ---------- */
const VIEWS = ["v-gate","v-birth","v-load","v-result","v-answer","v-today","v-dream"];
function show(id){ VIEWS.forEach(v => $(v).classList.toggle("on", v === id)); }
function setNav(k){ document.querySelectorAll("#bnav a").forEach(a => a.classList.toggle("on", a.dataset.nav === k)); }
function setAct(on, birth){
  $("actbar").classList.toggle("hidden", !on);
  $("birthBar").classList.toggle("hidden", !birth);
  document.body.classList.toggle("has-act", !!(on || birth));
  document.body.classList.toggle("has-birth", !!birth);
}
function closeSheet(id){ $(id).classList.add("hidden"); }
let actMode = "";   // "answer" | "today"

function route(){
  stopSpeak();
  closeSheet("shareSheet");
  const h = (location.hash.replace(/^#/,"") || "/").split("?")[0];
  const inp = currentInput();
  if (h === "/tojeong") return location.replace(compute(inp) ? "#/r/tojeong" : "#/");
  if (h === "/year")    return location.replace(compute(inp) ? "#/result" : "#/birth");
  if (h !== "/birth/more") closeSheet("moreSheet");
  setAct(false); actMode = "";

  if (h === "/" ){ show("v-gate"); setNav("tojeong"); }
  else if (h === "/birth" || h === "/birth/more"){
    show("v-birth"); fillBirth(); setAct(false, true);
    if (h === "/birth/more"){
      if (resolve(S).err) return location.replace("#/birth");
      openMore();
    }
  }
  else if (h === "/result"){
    if (!compute(inp)) return location.replace("#/birth");
    show("v-result"); setNav("year");
  }
  else if (h.indexOf("/r/") === 0){
    const k = h.slice(3), pg = PAGES.find(p => p[0] === k);
    if (!pg) return location.replace("#/result");
    if (!compute(inp)) return location.replace("#/birth");
    show("v-answer"); setNav(k === "tojeong" ? "tojeong" : "year");
    PAGES.forEach(p => $(p[1]).classList.toggle("hidden", p[0] !== k));
    $("chips7").innerHTML = PAGES.map(p => `<a href="#/r/${p[0]}"${p[0]===k?' class="on" aria-current="page"':''}>${p[0]==="tojeong"?"토정비결":p[2]}</a>`).join("");
    setAct(true); actMode = "answer";
  }
  else if (h === "/today"){ todaySel = null; show("v-today"); setNav("today"); renderToday(); }
  else if (h === "/dream"){ show("v-dream"); setNav("today"); renderDreamChips(); }
  else return location.replace("#/");
  window.scrollTo(0,0);
  layout(); progress();
}
window.addEventListener("hashchange", route);

/* ---------- 생년월일 ---------- */
function fmtYmd(digits){
  const s = digits.slice(0,8);
  return s.length > 6 ? `${s.slice(0,4)}.${s.slice(4,6)}.${s.slice(6)}` : s.length > 4 ? `${s.slice(0,4)}.${s.slice(4)}` : s;
}
function paintRead(){
  const d = S.ymd || "";
  const set = (id, txt, ph) => { const el = $(id); el.textContent = txt || ph; el.classList.toggle("on", !!txt); };
  set("rY", d.slice(0,4), "0000"); set("rM", d.slice(4,6), "00"); set("rD", d.slice(6,8), "00");
}
function fillBirth(){
  document.querySelectorAll("#calSeg button").forEach(b => b.classList.toggle("on", b.dataset.cal === S.cal));
  $("leapRow").classList.toggle("hidden", S.cal !== "L");
  $("leap").setAttribute("aria-checked", S.cal === "L" && S.leap ? "true" : "false");
  $("ymd").value = fmtYmd(S.ymd);
  paintRead();
  $("remember").checked = !!ls.get("birth");
  refreshForget();
  checkYmd(false);
}
function checkYmd(showErr){
  $("err").textContent = "";
  if (S.ymd.length < 8){ $("ymdOk").textContent = ""; return false; }
  const v = resolve(S);
  if (v.err){ $("ymdOk").textContent = ""; if (showErr !== false) $("err").textContent = v.err; return false; }
  $("ymdOk").textContent = S.cal === "L"
    ? `음력 ${v.ly}년 ${v.lm}월 ${v.ld}일${S.leap?"(윤달)":""}, 양력 ${v.y}년 ${v.m}월 ${v.d}일 · ${ANIMALS[v.tti]}띠 · 맞나요?`
    : `${v.y}년 ${v.m}월 ${v.d}일 · ${ANIMALS[v.tti]}띠 · 맞나요?`;
  return true;
}
$("ymd").addEventListener("input", () => {
  const digits = $("ymd").value.replace(/\D/g,"").slice(0,8);
  S.ymd = digits; $("ymd").value = fmtYmd(digits);
  paintRead();
  checkYmd(true);
  if ($("remember").checked) saveRemember();
});
document.querySelectorAll("#calSeg button").forEach(b => b.addEventListener("click", () => {
  S.cal = b.dataset.cal; if (S.cal !== "L") S.leap = false;
  fillBirth(); checkYmd(true);
  if ($("remember").checked) saveRemember();
}));
$("leap").addEventListener("click", () => {
  S.leap = !S.leap; $("leap").setAttribute("aria-checked", S.leap ? "true" : "false");
  checkYmd(true);
  if ($("remember").checked) saveRemember();
});
$("remember").addEventListener("change", () => {
  if ($("remember").checked) saveRemember(); else { ls.del("birth"); refreshForget(); }
});
$("forget").addEventListener("click", () => {
  ls.del("birth"); $("remember").checked = false; refreshForget();
  toast("이 휴대폰에 기억한 생년월일을 지웠어요.");
});
$("next").addEventListener("click", () => {
  if (!checkYmd(true)){ if (!$("err").textContent) $("err").textContent = "생년월일 8자리를 눌러 주세요. 예: 19750510"; return; }
  saveSession(); saveRemember();
  location.hash = "#/birth/more";
});

/* ---------- 시간·성별 시트 ---------- */
(function(){
  const names = HOURS.map(t => { const [n, time] = t.split(" "); return [n, time.replace(/[()]/g,"")]; });
  $("hgrid").innerHTML = `<button type="button" class="wide" data-h="-1">모름</button>` +
    names.map(([n,t],i) => `<button type="button" data-h="${i}">${n}<small>${t}</small></button>`).join("");
  $("hgrid").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { S.hb = +b.dataset.h; paintMore(); }));
  document.querySelectorAll("#gdSeg button").forEach(b => b.addEventListener("click", () => { S.gd = b.dataset.gd; paintMore(); }));
})();
function paintMore(){
  $("hgrid").querySelectorAll("button").forEach(b => b.classList.toggle("on", +b.dataset.h === S.hb));
  document.querySelectorAll("#gdSeg button").forEach(b => b.classList.toggle("on", b.dataset.gd === S.gd));
}
function openMore(){ paintMore(); $("moreSheet").classList.remove("hidden"); }
$("moreSheet").addEventListener("click", e => { if (e.target.id === "moreSheet") history.back(); });
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (!$("shareSheet").classList.contains("hidden")) closeSheet("shareSheet");
  else if (!$("moreSheet").classList.contains("hidden")) history.back();
  else if (!$("imgModal").classList.contains("hidden")) $("imgModal").classList.add("hidden");
});
function startLoading(){
  saveSession();
  closeSheet("moreSheet");
  show("v-load");
  const msgs = ["사주 네 기둥을 세우는 중…","토정비결 괘를 뽑는 중…","2027년 정미년의 기운과 맞춰 보는 중…"];
  let i = 0; $("loadMsg").textContent = msgs[0];
  const timer = setInterval(() => { i++; if (i < msgs.length) $("loadMsg").textContent = msgs[i]; }, 600);
  setTimeout(() => { clearInterval(timer); compute(S); location.replace("#/result"); }, 1800);
}
$("go").addEventListener("click", startLoading);
$("skip").addEventListener("click", () => { S.hb = -1; S.gd = ""; startLoading(); });

/* ---------- 오늘 운세 + 오늘의 행운 번호 ---------- */
let todaySel = null, lastDaily = null;
function myBirth(){ const inp = currentInput(); if (!inp) return null; const v = resolve(inp); return v.err ? null : v; }
function renderToday(){
  const t = new Date();
  $("todayDate").textContent = `${t.getFullYear()}년 ${t.getMonth()+1}월 ${t.getDate()}일 ${WEEK[t.getDay()]}요일 · 내 띠를 눌러 보세요`;
  const b = myBirth();
  const sel = todaySel;          // 직접 누르기 전에는 아무 띠도 미리 고르지 않음
  $("tgrid").innerHTML = ANIMALS.map((n,i) => `<button type="button" data-a="${i}"${i===sel?' class="last" aria-pressed="true"':''}>${n}띠<small><span style="white-space:nowrap">${ttiYears(i)}</span><br>년생</small></button>`).join("");
  $("tgrid").querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
    todaySel = +btn.dataset.a; renderToday();
    $("dailyBox").scrollIntoView({block:"start"});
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
  $("dailyOut").innerHTML = `
    <h2>${ANIMALS[a]}띠 오늘의 운세</h2>
    <div class="date">${f.m}월 ${f.d}일 ${f.w}요일 · ${f.ilj}일</div>
    <div class="dstars">${"★".repeat(f.stars)}${"☆".repeat(5-f.stars)}</div>
    <p class="hint" style="margin:0">${f.relTxt}</p>
    <p class="dline">${f.line}</p>
    <div class="lucky3">
      <div><small>행운의 숫자</small>${f.nums.join(", ")}</div>
      <div><small>행운의 색</small>${f.color}</div>
      <div><small>조심할 것</small>${f.care}</div>
    </div>`;
  $("lottoOut").innerHTML = `
    <h3 style="margin-bottom:4px">오늘의 행운 번호</h3>
    <div class="balls">${nums.map(n => `<span>${n}</span>`).join("")}</div>
    <p style="margin:8px 0 0">재미로 보는 번호예요.</p>
    <p class="hint" style="margin-top:2px">${useBirth ? "생년월일" : ANIMALS[a]+"띠"} 기준이고, 오늘 하루 동안 같은 번호가 나와요.</p>`;
  $("dailyBox").classList.remove("hidden");
  setAct(true); actMode = "today";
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
  const all = `<a class="linkbtn" href="${blogUrl(BLOG_URL)}" target="_blank" rel="noopener">꿈해몽 블로그 전체 보기</a>`;
  $("qres").innerHTML = res.length
    ? `<h3>'${esc(q)}' 꿈 해몽 글</h3><div class="rlist">${res.map(x => `<a href="${blogUrl(x.p.url)}" target="_blank" rel="noopener">${esc(x.p.title)}</a>`).join("")}</div><p style="margin-top:10px">${all}</p>`
    : `<h3>'${esc(q)}' 꿈은 아직 글이 없어요</h3><p>다른 낱말로 찾아보거나 블로그 전체 목록에서 골라 보세요.</p><p>${all}</p>`;
  $("qres").classList.remove("hidden");
}
$("qform").addEventListener("submit", e => { e.preventDefault(); $("q").blur(); doSearch($("q").value); });

/* ---------- 소리로 듣기 · 공유 ---------- */
function visibleAnswer(){ const p = PAGES.find(p => !$(p[1]).classList.contains("hidden")); return p; }
function shareInfo(){
  if (actMode === "today" && lastDaily){
    const {a, f, nums} = lastDaily;
    return {title:"오늘의 운세", text:`[${f.m}월 ${f.d}일 ${ANIMALS[a]}띠 오늘의 운세] ${"★".repeat(f.stars)} ${f.line} 행운의 숫자 ${f.nums.join(", ")} · 행운의 색 ${f.color} · 조심할 것: ${f.care} · 오늘의 행운 번호 ${nums.join(" ")}`};
  }
  const p = visibleAnswer();
  if (p && p[0] === "tojeong" && R){
    const G = (window.TOJEONG || {})[R.tj.code];
    return {title:"2027 토정비결", text:`[2027 토정비결] ${ANIMALS[R.yb]}띠 ${R.tj.code}괘${G ? " · " + G.t : ""}`};
  }
  return {title:"2027 정미년 신년 운세", text:$("shareText").value};
}
$("aSpeak").addEventListener("click", () => {
  if (actMode === "today"){
    const {a, f, nums} = lastDaily;
    speakText(`${ANIMALS[a]}띠 오늘의 운세. ${f.m}월 ${f.d}일. ${f.line} 행운의 숫자는 ${f.nums.join(", ")}. 행운의 색은 ${f.color}. 오늘 조심할 것은 ${f.care}. 오늘의 행운 번호는 ${nums.join(", ")}. 재미로 보는 번호예요.`, $("aSpeak"));
  } else {
    const p = visibleAnswer(); if (p) speakText($(p[1]).innerText, $("aSpeak"));
  }
});
$("aShare").addEventListener("click", () => {
  $("sImg").classList.toggle("hidden", actMode === "today");
  $("shareSheet").classList.remove("hidden");
});
$("shareSheet").addEventListener("click", e => { if (e.target.id === "shareSheet") closeSheet("shareSheet"); });
$("sClose").addEventListener("click", () => closeSheet("shareSheet"));
$("sKakao").addEventListener("click", () => { const s = shareInfo(); closeSheet("shareSheet"); shareResult(s.title, s.text); });
$("sCopy").addEventListener("click", async () => {
  closeSheet("shareSheet");
  try { await navigator.clipboard.writeText(SITE_URL); toast("링크를 복사했어요"); }
  catch(e){ toast("복사하지 못했어요. 주소창의 주소를 길게 눌러 복사해 주세요."); }
});
$("sImg").addEventListener("click", () => {
  closeSheet("shareSheet");
  if (!lastR) return;
  $("cardImg").src = makeCard(lastR).toDataURL("image/png");
  $("imgModal").classList.remove("hidden");
});
$("sMore").addEventListener("click", async () => {
  const s = shareInfo(); closeSheet("shareSheet");
  if (actMode !== "today" && lastR && navigator.canShare){
    try {
      const blob = await (await fetch(makeCard(lastR).toDataURL("image/png"))).blob();
      const file = new File([blob], "fortune-2027.png", {type:"image/png"});
      if (navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:s.title, text:s.text + " " + SITE_URL}); return; }
    } catch(e){ if (e && e.name === "AbortError") return; }
  }
  shareResult(s.title, s.text);
});
$("cardClose").addEventListener("click", () => $("imgModal").classList.add("hidden"));
$("cardSave").addEventListener("click", async () => {
  const blob = await (await fetch($("cardImg").src)).blob();
  const file = new File([blob], "fortune-2027.png", {type:"image/png"});
  if (navigator.canShare && navigator.canShare({files:[file]})){
    try { await navigator.share({files:[file], title:"2027 신년 운세"}); return; }
    catch(e){ if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "fortune-2027.png";
  document.body.appendChild(a); a.click(); a.remove();
});

/* ---------- 읽은 만큼 차는 막대 ---------- */
function progress(){
  if (!$("v-answer").classList.contains("on")) return;
  const el = document.documentElement, max = el.scrollHeight - window.innerHeight;
  $("progBar").style.width = (max > 0 ? Math.min(100, window.scrollY / max * 100) : 100) + "%";
}
window.addEventListener("scroll", progress, {passive:true});

/* 숫자 입력 중에는 하단 메뉴를 숨겨 '다음' 버튼이 키보드 바로 위에 보이게 */
document.addEventListener("focusin", e => { if (e.target.id === "ymd") document.body.classList.add("kb"); });
document.addEventListener("focusout", e => { if (e.target.id === "ymd") setTimeout(() => document.body.classList.remove("kb"), 120); });

/* ---------- 시작 ---------- */
try { localStorage.removeItem("lastTti"); } catch(e) {}
let z0 = "1"; try { z0 = localStorage.getItem("fz") || "1"; } catch(e) {}
setZoom(z0);
dreamsReady.then(route);
})();
