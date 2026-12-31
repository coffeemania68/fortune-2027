#!/usr/bin/env python3
"""꿈해몽 블로그 글 목록(dreams.json) 생성기.

dream-talisman-pages(꿈부적 배포본)의 blog/*/index.html 에서
제목, 주소, 날짜, 검색용 핵심 단어를 뽑아 저장소 루트의 dreams.json 으로 저장합니다.
오늘(한국 시간) 이후 날짜의 글은 넣지 않습니다.

사용법 (저장소 루트에서):
  python3 tools/build_dreams.py                 # 배포본을 임시 폴더에 내려받아 사용
  python3 tools/build_dreams.py --src ../dream-talisman-pages   # 이미 받아 둔 폴더 사용
표준 라이브러리만 씁니다. 내려받기에는 git 이 필요합니다.
"""
import argparse
import html
import json
import os
import re
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta, timezone

REPO = "https://github.com/coffeemania68/dream-talisman-pages.git"
BLOG = "https://dream.mypawstory.com/blog/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KST = timezone(timedelta(hours=9))

# 제목만으로는 잘 안 잡히는 말(사람들이 실제로 입력하는 말)을 글 주소별로 보탭니다.
# 새 글이 생겨도 여기에 없으면 제목에서 뽑은 단어만으로 검색됩니다.
EXTRA = {
    "authority-dream": ["상사", "선생님", "직장", "회사", "어른", "스승", "윗사람"],
    "baby-dream": ["아기", "아이", "갓난아기", "새끼"],
    "bird-dream": ["새", "까치", "까마귀", "참새"],
    "blood-dream": ["피", "코피"],
    "broken-phone-dream": ["휴대폰", "핸드폰", "전화", "폰"],
    "butterfly-dream": ["나비"],
    "cant-run-dream": ["뛰는데 안 나가는", "발이 안 떨어지는", "다리가 안 움직이는"],
    "car-accident-dream": ["교통사고", "사고", "차 사고"],
    "cat-dream": ["고양이"],
    "celebrity-dream": ["연예인", "아이돌", "대통령", "유명인", "가수", "무대", "노래"],
    "chase-dream": ["쫓기는", "도망", "쫓아오는"],
    "chicken-dream": ["닭", "달걀", "계란", "알"],
    "clothes-dream": ["옷", "상복", "흰 옷", "새 옷", "한복", "제복"],
    "cow-dream": ["소", "황소", "젖소"],
    "crush-dream": ["좋아하는 사람", "짝사랑", "고백"],
    "crying-dream": ["우는", "울다", "눈물"],
    "death-dream": ["죽는", "죽음", "내가 죽는", "가족이 죽는"],
    "deceased-dream": ["죽은 사람", "돌아가신 분", "고인", "조상", "돌아가신"],
    "deceased-parent-dream": ["돌아가신 부모님", "돌아가신 엄마", "돌아가신 아버지", "돌아가신 어머니", "죽은 사람"],
    "dog-dream": ["개", "강아지"],
    "dragon-dream": ["용", "이무기"],
    "driving-dream": ["운전", "자동차", "차", "브레이크"],
    "drowning-dream": ["물에 빠지는", "익사", "빠지는"],
    "earthquake-dream": ["지진", "땅이 흔들리는"],
    "eating-dream": ["밥", "먹는", "음식", "잔칫상"],
    "elevator-dream": ["엘리베이터", "승강기"],
    "exam-dream": ["시험", "면접", "합격", "수능"],
    "ex-lover-dream": ["옛 애인", "전 애인", "옛 연인", "전남친", "전여친"],
    "falling-dream": ["떨어지는", "추락"],
    "family-dream": ["가족", "부모님", "형제", "엄마", "아빠"],
    "feces-dream": ["똥", "대변", "변"],
    "fight-dream": ["싸우는", "싸움"],
    "fire-dream": ["불", "화재", "불나는", "불 끄는"],
    "fish-dream": ["물고기", "잉어", "생선"],
    "flower-dream": ["꽃"],
    "flying-dream": ["날아가는", "나는", "하늘을 나는"],
    "friend-dream": ["친구"],
    "fruit-dream": ["과일", "사과", "복숭아", "감"],
    "funeral-dream": ["장례식", "상여"],
    "ghost-dream": ["귀신", "유령"],
    "gold-dream": ["금", "금반지", "황금", "보물"],
    "grave-dream": ["무덤", "산소", "성묘"],
    "haircut-dream": ["머리카락", "머리 자르는", "머리 빠지는"],
    "horse-dream": ["말", "백마"],
    "house-collapse-dream": ["집 무너지는", "무너지는"],
    "house-dream": ["집", "옛날 집", "모르는 집"],
    "insect-dream": ["벌레", "거미", "구더기", "지네"],
    "lost-belongings-dream": ["물건 잃어버리는", "지갑", "가방", "열쇠", "잃어버리는"],
    "lost-dream": ["길 잃는", "길을 잃는", "갈림길"],
    "lucid-dream": ["자각몽"],
    "mirror-dream": ["거울"],
    "missing-flight-dream": ["비행기", "공항"],
    "missing-train-dream": ["기차", "버스", "놓치는"],
    "money-dream": ["돈", "지폐", "동전", "돈 줍는", "통장", "지갑"],
    "monkey-dream": ["원숭이"],
    "moon-dream": ["달", "보름달"],
    "mountain-dream": ["산", "산에 오르는", "정상"],
    "new-house-dream": ["새 집", "이사", "집 사는"],
    "pig-dream": ["돼지", "돼지꿈", "멧돼지"],
    "pregnancy-dream": ["태몽", "임신"],
    "public-embarrassment-dream": ["망신", "알몸", "벌거벗은"],
    "rabbit-dream": ["토끼"],
    "rain-dream": ["비", "소나기"],
    "rat-dream": ["쥐", "흰쥐"],
    "recurring-dream": ["반복되는", "같은 꿈"],
    "ring-dream": ["반지"],
    "sea-dream": ["바다", "파도"],
    "sheep-dream": ["양", "양 떼"],
    "shoes-dream": ["신발", "맨발", "구두"],
    "sky-dream": ["하늘"],
    "sleep-paralysis": ["가위눌림", "가위"],
    "snake-dream": ["뱀", "구렁이"],
    "star-dream": ["별", "별똥별"],
    "stranger-dream": ["모르는 사람", "낯선 사람"],
    "teeth-falling-out-dream": ["이빨", "이", "치아", "이 빠지는", "앞니", "어금니"],
    "tiger-dream": ["호랑이"],
    "travel-dream": ["여행"],
    "tree-dream": ["나무"],
    "turtle-dream": ["거북이", "거북"],
    "typhoon-dream": ["태풍", "바람"],
    "unlocked-door-dream": ["문", "문이 안 잠기는", "도둑", "침입"],
    "voiceless-dream": ["목소리", "말이 안 나오는"],
    "water-dream": ["물", "맑은 물", "흙탕물", "강"],
    "wedding-dream": ["결혼", "결혼식", "웨딩"],
}

DATE_RE = re.compile(r"(20\d\d-\d\d-\d\d) · 읽는 시간")
TITLE_RE = re.compile(r"<title>(.*?)</title>", re.S)
DESC_RE = re.compile(r'<meta name="description" content="([^"]*)"')


def clean(phrase):
    p, prev = phrase.strip(), None
    while p != prev:
        prev = p
        p = re.sub(r"\s*(까지|상황별로|등|해몽|의미|꿈)$", "", p).strip()
    return p


def keywords(slug, title):
    head, _, tail = title.partition("—")
    words = [clean(head)]
    m = re.match(r"^(.+?)꿈$", head.replace(" 해몽", "").strip())
    if m:
        words.append(m.group(1).strip())
    for part in tail.split(","):
        w = clean(part)
        if w and len(w) <= 20 and not w.endswith("다") and "?" not in w:
            words.append(w)
    words += EXTRA.get(slug, [])
    out = []
    for w in words:
        if w and w not in out:
            out.append(w)
    return out


def merge_kw(base, extra):
    out = list(base)
    for w in extra:
        if w not in out:
            out.append(w)
    return out


def fetch_source():
    tmp = tempfile.mkdtemp(prefix="dream-pages-")
    subprocess.run(["git", "clone", "--depth", "1", "--quiet", REPO, tmp], check=True)
    return tmp


LANG_DIRS = ("ja", "es", "zh-tw")


def build_lang_lists(src, today):
    """언어별 꿈 글 목록 dreams-{ja,es,zh-tw}.json. 배포본의 {lang}/blog/search-index.json(공개된 글만)에서 만든다."""
    for lang in LANG_DIRS:
        idx = os.path.join(src, lang, "blog", "search-index.json")
        if not os.path.isfile(idx):
            print(f"dreams-{lang}.json: 배포본에 {lang}/blog/search-index.json 없음(아직 공개 전) - 건너뜀")
            continue
        data = json.loads(open(idx, encoding="utf8").read())
        posts = []
        for p in data.get("posts", []):
            if p.get("date", "") > today:
                continue
            page = os.path.join(src, lang, "blog", p["slug"], "index.html")
            desc = ""
            if os.path.isfile(page):
                m = DESC_RE.search(open(page, encoding="utf8").read())
                desc = html.unescape(m.group(1)).strip() if m else ""
            k = [w for w in p.get("keywords", []) if w]
            if p.get("head") and p["head"] not in k:
                k.append(p["head"])
            posts.append({"slug": p["slug"], "title": p.get("title", ""), "url": f"https://dream.mypawstory.com/{lang}/blog/{p['slug']}/",
                          "date": p.get("date", ""), "k": k, "d": desc})
        posts.sort(key=lambda x: (x["date"], x["slug"]), reverse=True)
        out = {"generated": today, "lang": lang, "count": len(posts), "posts": posts}
        path = os.path.join(ROOT, f"dreams-{lang}.json")
        new = json.dumps(out, ensure_ascii=False, indent=1) + "\n"
        old = open(path, encoding="utf8").read() if os.path.exists(path) else ""
        strip = lambda s: re.sub(r'"generated": "[^"]*"', "", s)
        if strip(old) != strip(new):
            open(path, "w", encoding="utf8").write(new)
            print(f"dreams-{lang}.json 갱신: 글 {len(posts)}개")
        else:
            print(f"dreams-{lang}.json 변경 없음: 글 {len(posts)}개")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", help="dream-talisman-pages 폴더 경로 (없으면 내려받음)")
    ap.add_argument("--today", help="기준 날짜 YYYY-MM-DD (기본: 오늘, 한국 시간)")
    args = ap.parse_args()
    src = args.src or fetch_source()
    today = args.today or datetime.now(KST).strftime("%Y-%m-%d")
    blog = os.path.join(src, "blog")
    if not os.path.isdir(blog):
        sys.exit(f"blog 폴더를 찾을 수 없어요: {blog}")

    # 배포본의 blog/search-index.json 키워드(글 작성 때 정한 검색어, 예: 복권·당첨)를 합칩니다.
    index_kw = {}
    idx = os.path.join(blog, "search-index.json")
    if os.path.isfile(idx):
        for ip in json.loads(open(idx, encoding="utf8").read()).get("posts", []):
            index_kw[ip["slug"]] = [w for w in ip.get("keywords", []) if w] + ([ip["head"]] if ip.get("head") else [])

    posts, skipped_future, skipped_nodate = [], [], []
    for slug in sorted(os.listdir(blog)):
        f = os.path.join(blog, slug, "index.html")
        if not os.path.isfile(f):
            continue
        text = open(f, encoding="utf8").read()
        t = TITLE_RE.search(text)
        d = DATE_RE.search(text)
        if not t:
            continue
        if not d:
            skipped_nodate.append(slug)
            continue
        date = d.group(1)
        if date > today:
            skipped_future.append(f"{slug} ({date})")
            continue
        title = html.unescape(t.group(1)).strip()
        desc = DESC_RE.search(text)
        posts.append({
            "slug": slug,
            "title": title,
            "url": f"{BLOG}{slug}/",
            "date": date,
            "k": merge_kw(keywords(slug, title), index_kw.get(slug, [])),
            "d": html.unescape(desc.group(1)).strip() if desc else "",
        })

    posts.sort(key=lambda p: (p["date"], p["slug"]), reverse=True)
    out = {"generated": today, "count": len(posts), "posts": posts}
    path = os.path.join(ROOT, "dreams.json")
    new = json.dumps(out, ensure_ascii=False, indent=1) + "\n"
    old = open(path, encoding="utf8").read() if os.path.exists(path) else ""
    # 날짜만 바뀌고 글이 그대로면 파일을 건드리지 않습니다 (불필요한 커밋 방지)
    strip = lambda s: re.sub(r'"generated": "[^"]*"', "", s)
    if strip(old) != strip(new):
        open(path, "w", encoding="utf8").write(new)
        print(f"dreams.json 갱신: 글 {len(posts)}개")
    else:
        print(f"변경 없음: 글 {len(posts)}개")
    build_lang_lists(src, today)
    if skipped_future:
        print("예약(미래 날짜)이라 뺀 글:", ", ".join(skipped_future))
    if skipped_nodate:
        print("날짜를 못 찾아 뺀 글:", ", ".join(skipped_nodate))


if __name__ == "__main__":
    main()
