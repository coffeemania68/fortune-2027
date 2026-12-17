#!/usr/bin/env python3
"""토정비결 문구 검사기.  실행: python3 tools/check_tojeong.py

검사 항목
- 2027년에 나오는 120괘(상 1~8 × 중 1·2·3·5·6 × 하 1~3)가 모두 있는지, 남는 괘는 없는지
- 괘마다 제목, 흐름(좋음·보통·조심), 한 해 운세, 12달 풀이가 있는지
- 쓰지 않기로 한 말 (윗사람, 돈·건강 단정 표현)
- '조심' 괘의 한 해 운세가 안심시키는 문장으로 끝나는지
- 너무 짧은 달 풀이, 같은 문장 반복
"""
import json, os, re, subprocess, sys, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "js", "tojeong-data.js")

def load():
    js = ("global.window={};require(%s);"
          "process.stdout.write(JSON.stringify(window.TOJEONG));") % json.dumps(SRC)
    out = subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)

BANNED = [
    (r"윗사람", "'윗사람' 대신 '어른'이나 '가까운 사람'"),
    (r"수입이 늘어요|돈이 들어와요|재물이 들어와요|이득이 생겨요|횡재해요|목돈이 생겨요|부자가 돼요", "돈 단정 표현"),
    (r"건강이 좋아져요|병이 나아요|병이 낫|아프지 않아요|병이 없어요", "건강 단정 표현"),
    (r"반드시 (성공|합격|당첨)", "단정 표현"),
]
CALM = re.compile(r"(괜찮아요|놓여요|가벼워져요|밝아요|밝아져요|풀려요|돌아와요|든든해요|든든해져요|지나가는 비|떠내려가지 않아요|넘어지지 않아요|편해져요|좋아져요|살아나요|기대해도|지나가요|닿아요|이겨 낼|이겨 내요|넉넉해져요|웃을 수 있어요|따뜻해져요|안심|무사히|걱정 없어요|충분해요|열려요)")
FLOWS = {"좋음", "보통", "조심"}
SENT = re.compile(r"[^.!?]+[.!?]")

def main():
    data = load()
    want = {f"{u}{m}{l}" for u in range(1, 9) for m in (1, 2, 3, 5, 6) for l in range(1, 4)}
    have = set(data)
    errs, warns = [], []
    for c in sorted(want - have): errs.append(f"{c}: 괘가 없어요")
    for c in sorted(have - want): warns.append(f"{c}: 2027년에는 나오지 않는 괘예요")

    sent_count = collections.Counter()
    titles = collections.Counter()
    flows = collections.Counter()
    for c in sorted(have):
        g = data[c]
        t, f, y, m = g.get("t"), g.get("f"), g.get("y", ""), g.get("m", [])
        titles[t] += 1; flows[f] += 1
        if not t: errs.append(f"{c}: 제목 없음")
        if f not in FLOWS: errs.append(f"{c}: 흐름 '{f}'")
        if len(m) != 12: errs.append(f"{c}: 달 풀이 {len(m)}개")
        if len(y) < 120: warns.append(f"{c}: 한 해 운세가 짧아요 ({len(y)}자)")
        texts = [("y", y)] + [(f"{i+1}월", x) for i, x in enumerate(m)]
        for where, x in texts:
            for pat, why in BANNED:
                if re.search(pat, x): errs.append(f"{c} {where}: {why} → {x}")
            for s in SENT.findall(x):
                sent_count[s.strip()] += 1
        for i, x in enumerate(m):
            if len(x) < 18: warns.append(f"{c} {i+1}월: 짧아요 → {x}")
        if f == "조심":
            last = (SENT.findall(y) or [y])[-1]
            if not CALM.search(last): errs.append(f"{c}: '조심' 괘인데 마지막 문장이 안심 문장이 아니에요 → {last.strip()}")

    for t, n in titles.items():
        if n > 1: errs.append(f"제목 중복 {n}번: {t}")
    reps = [(s, n) for s, n in sent_count.items() if n >= 3]
    for s, n in sorted(reps, key=lambda x: -x[1])[:30]:
        warns.append(f"같은 문장 {n}번: {s}")

    print(f"괘 {len(have)}/120 · 흐름 {dict(flows)} · 문장 {sum(sent_count.values())}개 (서로 다른 문장 {len(sent_count)}개)")
    for w in warns: print("  주의:", w)
    for e in errs: print("  오류:", e)
    sys.exit(1 if errs else 0)

if __name__ == "__main__":
    main()
