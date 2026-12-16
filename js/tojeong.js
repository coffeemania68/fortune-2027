/* 2027 토정비결 작괘 (서버 없이 브라우저 안에서 계산)
   상괘 = (2027년 세는 나이 + 2027년 태세수) ÷ 8 의 나머지 (0이면 8)
   중괘 = (2027년 음력 생월의 날수 30·29 + 그 달 월건수) ÷ 6 의 나머지 (0이면 6)
   하괘 = (음력 생일 + 2027년 그날 일진수) ÷ 3 의 나머지 (0이면 3)
   태세수·월건수·일진수는 간지의 선천수(甲己子午 9, 乙庚丑未 8, 丙辛寅申 7, 丁壬卯酉 6, 戊癸辰戌 5, 巳亥 4)를 더한 값 */
(function(){
  const TG_YEAR = 2027;
  const SC_STEM = [9,8,7,6,5,9,8,7,6,5];          // 갑을병정무기경신임계
  const SC_BR   = [9,8,7,6,5,4,9,8,7,6,5,4];      // 자축인묘진사오미신유술해
  const fmt = new Intl.DateTimeFormat("en-u-ca-chinese",{year:"numeric",month:"numeric",day:"numeric"});

  function parts(date){
    const o = {};
    fmt.formatToParts(date).forEach(p => o[p.type] = p.value);
    return { ly: +(o.relatedYear || o.year), lm: parseInt(o.month,10), ld: +o.day, leap: /bis/.test(o.month||"") };
  }
  function jdnOf(y,m,d){
    const a = Math.floor((14-m)/12), yy = y+4800-a, mm = m+12*a-3;
    return d + Math.floor((153*mm+2)/5) + 365*yy + Math.floor(yy/4) - Math.floor(yy/100) + Math.floor(yy/400) - 32045;
  }
  // 양력 → 음력
  function solarToLunar(y,m,d){ return parts(new Date(y, m-1, d, 12)); }

  // 2027년 음력 lm월(평달)의 1일 양력 날짜와 그 달 날수
  function lunarMonthIn(year, lm){
    let t = new Date(year, 0, 1, 12), first = null;
    const end = new Date(year+1, 2, 1, 12);
    for (; t < end; t.setDate(t.getDate()+1)){
      const p = parts(t);
      if (p.ly === year && p.lm === lm && !p.leap){
        if (!first) first = new Date(t);
      } else if (first) break;
    }
    if (!first) return null;
    const days = Math.round((t - first) / 86400000);
    return { first, days };
  }

  function calc(y, m, d){
    const L = solarToLunar(y, m, d);
    const age = TG_YEAR - L.ly + 1;                                     // 세는 나이
    const ys = ((TG_YEAR-4)%10+10)%10, yb = ((TG_YEAR-4)%12+12)%12;     // 정미
    const taese = SC_STEM[ys] + SC_BR[yb];

    const mon = lunarMonthIn(TG_YEAR, L.lm);
    const days = mon.days;                                              // 30 또는 29
    const mb = (L.lm + 1) % 12;                                         // 1월=인(寅)
    const ms = ((ys%5)*2 + 2 + ((mb-2+12)%12)) % 10;                    // 연상기월
    const wolgeon = SC_STEM[ms] + SC_BR[mb];

    const dd = Math.min(L.ld, days);                                    // 그해에 30일이 없으면 그믐날
    const sol = new Date(mon.first); sol.setDate(sol.getDate() + dd - 1);
    const idx = ((((jdnOf(sol.getFullYear(), sol.getMonth()+1, sol.getDate()) - 2451545) + 54) % 60) + 60) % 60;
    const iljin = SC_STEM[idx%10] + SC_BR[idx%12];

    const up  = ((age + taese) % 8) || 8;
    const mid = ((days + wolgeon) % 6) || 6;
    const low = ((L.ld + iljin) % 3) || 3;
    return { code: `${up}${mid}${low}`, up, mid, low, age, lunar: L, days, taese, wolgeon, iljin };
  }

  window.Tojeong = { calc, solarToLunar };
})();
