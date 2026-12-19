/* 대문 금 동전 효과: 빙글빙글 뒤집히며 떨어져 바닥에 쌓이고, 다 쌓이면 천천히 사라졌다가 다시 시작해요.
   바닥 = 그림 아래쪽 가장자리. 쌓이는 높이는 그림 높이의 70%까지만이라 제목·버튼(그림 아래)은 가리지 않아요. */
(function(){
  "use strict";
  var box = document.getElementById("gateCoins");
  var API = window.GateFx = { timeScale: 1, setActive: function(){}, state: function(){ return null; } };
  if (!box || !document.createElement("canvas").getContext) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches){ box.style.display = "none"; return; }

  var LW = 390, LH = 488, FLOOR = LH - 4;
  var CAP = Math.round(LH * 0.70);          // 쌓이는 최대 높이(논리 px)
  var RATE = 9;                              // 초당 떨어지는 동전 수
  var HOLD = 3, MAX_FILL = 150;              // 다 쌓인 뒤 머무는 시간 / 최대 쌓는 시간(초)
  var sc = Math.min(window.devicePixelRatio || 1, 2);

  function mk(cls){
    var c = document.createElement("canvas");
    c.width = Math.round(LW * sc); c.height = Math.round(LH * sc); c.className = cls;
    c.getContext("2d").setTransform(sc, 0, 0, sc, 0, 0);
    box.appendChild(c); return c.getContext("2d");
  }
  var gBase = mk("cb"), gSet = mk("cs"), gFall = mk("cf");

  // 동전 모양(옆으로 누운 타원) 미리 그려 두기
  var sprites = [];
  (function(){
    var tones = [["#fff1b0", "#f4c542", "#b9800f"], ["#ffe58a", "#e8b22e", "#a56f0a"], ["#fff7c8", "#f9d35a", "#c48a14"]];
    tones.forEach(function(t){
      var w = 64, h = 40, c = document.createElement("canvas"); c.width = w; c.height = h;
      var g = c.getContext("2d"), rx = 28, ry = 12, cx = 32, cy = 15;
      g.fillStyle = t[2]; g.beginPath(); g.ellipse(cx, cy + 5, rx, ry, 0, 0, 7); g.fill();
      g.fillRect(cx - rx, cy, rx * 2, 5);
      g.beginPath(); g.ellipse(cx, cy + 5, rx, ry, 0, 0, 7); g.fill();
      var gr = g.createRadialGradient(cx - 9, cy - 4, 2, cx, cy, rx);
      gr.addColorStop(0, t[0]); gr.addColorStop(.55, t[1]); gr.addColorStop(1, t[2]);
      g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill();
      g.strokeStyle = "rgba(110,70,5,.7)"; g.lineWidth = 1.6; g.stroke();
      g.strokeStyle = "rgba(255,244,190,.55)"; g.lineWidth = 1;
      g.beginPath(); g.ellipse(cx, cy, rx * .72, ry * .72, 0, 0, 7); g.stroke();
      g.fillStyle = "rgba(90,55,5,.45)"; g.fillRect(cx - 4, cy - 2, 8, 4);
      sprites.push(c);
    });
  })();

  var H = new Float32Array(LW);              // 열마다 쌓인 높이
  var coins = [], count = 0, t = 0, phase = "fill", ph0 = 0, spawnAcc = 0, dirty = true, lastBase = 0, fadeTimer = 0;

  function rnd(a, b){ return a + Math.random() * (b - a); }
  function winMax(x, r){
    var a = Math.max(0, Math.floor(x - r)), b = Math.min(LW - 1, Math.ceil(x + r)), m = 0;
    for (var i = a; i <= b; i++) if (H[i] > m) m = H[i];
    return m;
  }
  function surface(x){ return winMax(x, 8); }

  function spawn(){
    coins.push({ x: rnd(0, LW), y: -16, vy: rnd(120, 190), r: rnd(12, 15), ph: rnd(0, 6.3), w: rnd(3, 7) * (Math.random() < .5 ? -1 : 1),
                 tilt: rnd(-.5, .5), tw: rnd(.8, 1.8), sw: rnd(8, 22), sp: rnd(1.2, 2.4), x0: 0, tone: (Math.random() * 3) | 0, age: rnd(0, 6) });
    coins[coins.length - 1].x0 = coins[coins.length - 1].x;
  }

  function land(c){
    var r = c.r, x = c.x, dh = r * .5, i, steps = 0;
    while (steps++ < 40){                      // 더 낮은 쪽으로 미끄러져 내려가요
      var here = winMax(x, r * .6), L = winMax(x - 5, r * .6), Rr = winMax(x + 5, r * .6);
      if (L < here - dh * .8 && L <= Rr) x -= 2; else if (Rr < here - dh * .8) x += 2; else break;
      if (x < 0) x = 0; if (x > LW) x = LW;
    }
    var top = winMax(x, r * .6);
    if (top >= CAP) return;                    // 높이 제한: 넘치는 동전은 버려요
    var nt = top + dh;
    var a = Math.max(0, Math.floor(x - r)), b = Math.min(LW - 1, Math.ceil(x + r));
    for (i = a; i <= b; i++){ var v = nt - Math.abs(i - x) / r * dh * 1.4; if (v > H[i]) H[i] = v; }
    var s = r / 28 * 2 * .96, rot = rnd(-.3, .3);
    gSet.save(); gSet.translate(x, FLOOR - nt + 1); gSet.rotate(rot); gSet.scale(s, s);
    gSet.drawImage(sprites[c.tone], -32, -15); gSet.restore();
    count++; dirty = true;
  }

  function drawBase(){
    gBase.clearRect(0, 0, LW, LH);
    gBase.beginPath(); gBase.moveTo(0, LH);
    for (var i = 0; i < LW; i += 2) gBase.lineTo(i, FLOOR - Math.max(0, H[i] - 3));
    gBase.lineTo(LW, LH); gBase.closePath();
    var g = gBase.createLinearGradient(0, FLOOR - CAP, 0, LH);
    g.addColorStop(0, "#d9a52a"); g.addColorStop(1, "#7a4d08");
    gBase.fillStyle = g; gBase.fill();
  }

  function drawFall(){
    var g = gFall; g.clearRect(0, 0, LW, LH);
    for (var k = 0; k < coins.length; k++){
      var c = coins[k], cs = Math.cos(c.ph), a = Math.abs(cs), sy = Math.max(.1, a), th = c.r * .2 * (1 - a);
      g.save(); g.translate(c.x, c.y); g.rotate(c.tilt);
      g.fillStyle = "#9a6609"; g.beginPath(); g.ellipse(0, th, c.r, c.r * sy, 0, 0, 7); g.fill();
      var back = cs < 0, gr = g.createRadialGradient(-c.r * .3, -c.r * sy * .3, 1, 0, 0, c.r);
      gr.addColorStop(0, back ? "#ffe9a0" : "#fff5c0"); gr.addColorStop(.55, back ? "#e5ad2a" : "#f6c844"); gr.addColorStop(1, "#b9800f");
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, c.r, c.r * sy, 0, 0, 7); g.fill();
      g.strokeStyle = "rgba(110,70,5,.7)"; g.lineWidth = 1.3; g.stroke();
      if (a > .35){ g.strokeStyle = "rgba(255,244,190,.5)"; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, c.r * .7, c.r * sy * .7, 0, 0, 7); g.stroke(); }
      if (a < .22){ g.fillStyle = "rgba(255,255,230,.85)"; g.fillRect(-c.r * .6, -1, c.r * 1.2, 2); }   // 옆면이 번쩍
      g.restore();
    }
  }

  function reset(){
    H.fill(0); coins.length = 0; count = 0; spawnAcc = 0; t = 0; dirty = true;
    gBase.clearRect(0, 0, LW, LH); gSet.clearRect(0, 0, LW, LH); gFall.clearRect(0, 0, LW, LH);
  }
  function avg(){ var s = 0; for (var i = 0; i < LW; i++) s += H[i]; return s / LW; }

  function step(dt){
    t += dt;
    if (phase === "fill"){
      spawnAcc += dt * RATE;
      while (spawnAcc >= 1){ spawnAcc -= 1; spawn(); }
      if (t > 3 && (avg() >= CAP * .86 || t > MAX_FILL)){ phase = "hold"; ph0 = t; }
    } else if (phase === "hold" && t - ph0 >= HOLD){
      phase = "fade"; box.classList.add("fade");
      clearTimeout(fadeTimer); fadeTimer = setTimeout(function(){ reset(); box.classList.remove("fade"); phase = "fill"; }, 3200);
    }
    for (var k = coins.length - 1; k >= 0; k--){
      var c = coins[k]; c.age += dt;
      c.y += c.vy * dt; c.x = c.x0 + Math.sin(c.age * c.sp) * c.sw; c.ph += c.w * dt; c.tilt += Math.sin(c.age * c.tw) * dt * .6;
      var sf = FLOOR - surface(c.x), near = sf - c.y;
      if (near < 40){                           // 닿기 직전엔 납작하게 눕혀요
        var tgt = Math.round(c.ph / Math.PI) * Math.PI; c.ph += (tgt - c.ph) * Math.min(1, dt * 14); c.tilt *= (1 - Math.min(1, dt * 8));
      }
      if (c.y + c.r * .3 >= sf){ land(c); coins.splice(k, 1); }
    }
  }

  var raf = 0, active = false, last = 0;
  function frame(now){
    raf = 0; if (!active || document.hidden) return;
    var dt = Math.min(.1, (now - last) / 1000); last = now;
    var tot = dt * API.timeScale;
    while (tot > 0){ var s = Math.min(tot, .033); step(s); tot -= s; }
    drawFall();
    if (dirty && now - lastBase > 250){ drawBase(); dirty = false; lastBase = now; }
    raf = requestAnimationFrame(frame);
  }
  function kick(){ if (active && !document.hidden && !raf){ last = performance.now(); raf = requestAnimationFrame(frame); } }

  API.setActive = function(v){ active = !!v; if (active) kick(); else if (raf){ cancelAnimationFrame(raf); raf = 0; } };
  API.state = function(){ return { phase: phase, t: t, count: count, avg: avg(), max: Math.max.apply(null, H), cap: CAP, falling: coins.length, running: !!raf }; };
  document.addEventListener("visibilitychange", function(){ if (document.hidden && raf){ cancelAnimationFrame(raf); raf = 0; } else kick(); });
})();
