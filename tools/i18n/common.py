"""언어 페이지(ja/es/zh-tw) 공통 부품: 주소 규칙, hreflang, 머리글/하단 메뉴, 사이트맵.

주소는 한국어 사이트와 같은 구조를 /ja/, /es/, /zh-tw/ 아래에 둔다.
  home      /{p}/                    (한국어: /)
  gunghap   /{p}/gunghap.html        (한국어: /gunghap.html)
  tti       /{p}/tti/, /{p}/tti/{slug}/
  samjae    /{p}/2027-samjae/
  jeongmi   /{p}/2027-jeongmi/
"""
import html
import json

BASE = "https://saju.mypawstory.com"
DREAM = "https://dream.mypawstory.com"
OG_IMG = BASE + "/img/og-share.jpg"
# 띠별 자개 공유카드(img/og/*.jpg)와 폰 배경화면(img/wall/*.jpg). 파일명은 img/zodiac 와 같다.
ZIMG = {"cow": "ox", "sheep": "goat", "chicken": "rooster"}


def og_for(slug):
    return BASE + "/img/og/" + ZIMG.get(slug, slug) + ".jpg"


def wall_for(slug):
    return "/img/wall/all12.jpg"


WP_LABEL = {
    "ko": "내 띠 자개 배경화면 받기",
    "ja": "干支の螺鈿壁紙をダウンロード",
    "es": "Descargar mi fondo de pantalla de nácar",
    "zh-tw": "下載我的生肖螺鈿手機桌布",
}
ASSET_V = "2026123102"

import re as _re
_TACTILE_RE = _re.compile(r'[ \t]*<link rel="stylesheet" href="/css/tactile\.css(\?v=\d+)?">\r?\n?')


def with_tactile(t):
    """택타일·벤토·글래스 스타일(css/tactile.css)을 </head> 바로 앞(각 페이지 <style> 뒤)에 한 번만 넣는다. 이미 있으면 그 ?v= 값을 지킨다(bump_version.py 와 맞물림)."""
    m = _TACTILE_RE.search(t)
    v = (m.group(1) if m and m.group(1) else "?v=" + ASSET_V)
    t = _TACTILE_RE.sub("", t)
    return t.replace("</head>", f'<link rel="stylesheet" href="/css/tactile.css{v}">\n</head>', 1)

LANGS = {
    "ja": dict(code="ja", prefix="/ja", html="ja", hreflang="ja", og="ja_JP", label="日本語", ld="ja-JP", cur="JPY",
               font='"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP","Yu Gothic",Meiryo,sans-serif'),
    "es": dict(code="es", prefix="/es", html="es", hreflang="es", og="es_ES", label="Español", ld="es-ES", cur="EUR",
               font='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif'),
    "zh-tw": dict(code="zh-tw", prefix="/zh-tw", html="zh-Hant-TW", hreflang="zh-TW", og="zh_TW", label="繁體中文", ld="zh-TW", cur="TWD",
                  font='"PingFang TC","Noto Sans TC","Microsoft JhengHei","Heiti TC",sans-serif'),
}
ORDER = ["ko", "ja", "es", "zh-tw"]
KO_LABEL = "한국어"
HREFLANG = {"ko": "ko", "ja": "ja", "es": "es", "zh-tw": "zh-TW"}
LABEL = {"ko": KO_LABEL, **{k: v["label"] for k, v in LANGS.items()}}
ANIMAL_SLUGS = ["rat", "cow", "tiger", "rabbit", "dragon", "snake", "horse", "sheep", "monkey", "chicken", "dog", "pig"]

# 페이지 키 -> 한국어 사이트 기준 주소(루트 기준, 앞 슬래시 포함)
KO_PATH = {"home": "/", "gunghap": "/gunghap.html", "tti": "/tti/", "samjae": "/2027-samjae/", "jeongmi": "/2027-jeongmi/"}
for _s in ANIMAL_SLUGS:
    KO_PATH["tti/" + _s] = f"/tti/{_s}/"


def path(lang, key):
    """lang 의 페이지 key 의 사이트 내 경로(슬래시로 시작)."""
    p = KO_PATH[key]
    if lang == "ko":
        return p
    return LANGS[lang]["prefix"] + p


def url(lang, key):
    return BASE + path(lang, key)


def alternates(key):
    out = [(HREFLANG[l], url(l, key)) for l in ORDER]
    out.append(("x-default", url("ko", key)))
    return out


def hreflang_tags(key):
    return "\n".join(f'<link rel="alternate" hreflang="{h}" href="{u}">' for h, u in alternates(key))


def lang_links(cur, key, cls="langbar"):
    """같은 페이지의 다른 언어 주소로 가는 링크 줄."""
    items = []
    for l in ORDER:
        if l == cur:
            items.append(f'<span class="on" aria-current="true">{LABEL[l]}</span>')
        else:
            lang_attr = HREFLANG[l]
            items.append(f'<a href="{path(l, key)}" hreflang="{lang_attr}" lang="{lang_attr}">{LABEL[l]}</a>')
    return f'<nav class="{cls}" aria-label="Language">' + "".join(items) + "</nav>"


LANGBAR_CSS = (".langbar{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:8px 10px;background:var(--bg);border-bottom:1px solid var(--line);font-size:15px}"
               ".langbar a,.langbar span{padding:4px 12px;border-radius:999px;border:1px solid var(--line);text-decoration:none;color:var(--sub);background:#fff}"
               ".langbar .on{background:var(--accent);border-color:var(--accent);color:#fff;font-weight:700}"
               ".bnav.five a{font-size:14px;overflow-wrap:normal}")

BNAV_CSS = (".bnav{box-shadow:0 -8px 14px -6px rgba(90,60,20,.22);position:fixed;left:0;right:0;bottom:0;z-index:24;display:grid;grid-template-columns:repeat(4,1fr);background:#fff;border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}"
            ".bnav a{display:flex;align-items:center;justify-content:center;min-height:64px;padding:4px 2px;text-align:center;text-decoration:none;color:var(--sub);font-weight:700;line-height:1.25}"
            ".bnav a.on{color:var(--accent);background:var(--card2)}.bnav.five{grid-template-columns:repeat(5,1fr)}"
            "body.has-bnav{padding-bottom:calc(80px + env(safe-area-inset-bottom))}"
            ".pfoot{margin:24px 0 8px;text-align:center;font-size:15px}.pfoot a{color:var(--sub);display:inline-block;padding:10px 12px}"
            ".fsbar{display:flex;align-items:center;gap:6px;font-size:16px;font-weight:700;color:var(--sub)}.fsbar button{flex:1;min-height:48px;border-radius:14px;border:2px solid var(--line);background:#fff;color:var(--text);font-size:17px;font-weight:700;font-family:inherit;cursor:pointer}.fsbar button.on{background:var(--accent);border-color:var(--accent);color:#fff}")


# ── 모든 화면 공통 이동줄: 위쪽 [뒤로][홈](+ 더보기), 아래쪽 고정 메뉴. 모양·자리는 css/tactile.css 의 .navtop / .bnav 하나로 맞춘다. ──
NAVT = {
    "ko": ("뒤로", "홈", "이동", "더보기"),
    "ja": ("戻る", "ホーム", "移動", "メニュー"),
    "es": ("Atrás", "Inicio", "Navegación", "Más"),
    "zh-tw": ("返回", "首頁", "導覽", "更多"),
}
ICON_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
ICON_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8M5.5 9.5V20h4.5v-6h4v6h4.5V9.5"/></svg>'


def navtop(lang, more=False):
    """모든 화면 맨 위 [← 뒤로] [⌂ 홈] 줄. more=True 면 오른쪽에 ☰ 더보기 자리(한국어 SPA 전용, 평소엔 숨김)."""
    back, home, aria, more_l = NAVT[lang]
    href = "/#/" if lang == "ko" else path(lang, "home")
    more_html = (f'<button type="button" class="nt-btn nt-more hidden" id="moreBtn" aria-expanded="false" aria-controls="moreMenu">'
                 f'<span class="bars" aria-hidden="true">☰</span>{more_l}</button>') if more else ""
    return (f'<div class="navtop" role="navigation" aria-label="{aria}">'
            f'<a class="nt-btn nt-back" href="{href}" data-back>{ICON_BACK}<span>{back}</span></a>'
            f'<a class="nt-btn nt-home" href="{href}" data-home>{ICON_HOME}<span>{home}</span></a>{more_html}</div>'
            f'<script src="/js/navtop.js?v={ASSET_V}" defer></script>')


KO_BNAV_ITEMS = [("/#/tojeong", "토정비결", "tojeong"), ("/#/year", "신년운세", "year"), ("/#/today", "오늘 운세", "today"),
                 ("/2027-samjae/", "삼재", "samjae"), ("/gunghap.html", "궁합", "gunghap")]


def ko_bnav(cur=""):
    """한국어 아래 고정 메뉴(5칸). 정적 페이지용. SPA(index.html)의 같은 메뉴는 손으로 같은 모양으로 써 둔다."""
    a = "".join(f'<a href="{h}" data-nav="{k}"' + (' class="on" aria-current="page"' if k == cur else "") + f'>{l}</a>' for h, l, k in KO_BNAV_ITEMS)
    return f'<nav class="bnav five" id="bnav" aria-label="메뉴">{a}</nav>'


def bnav(lang, S, cur):
    """아래 고정 메뉴: 같은 언어의 다른 운세 페이지로 이동."""
    items = [("home", S["nav"]["home"]), ("gunghap", S["nav"]["gunghap"]), ("tti", S["nav"]["tti"]),
             ("samjae", S["nav"]["samjae"]), ("jeongmi", S["nav"]["jeongmi"])]
    cur_top = "tti" if cur.startswith("tti/") else cur
    a = []
    for k, label in items:
        on = ' class="on" aria-current="page"' if k == cur_top else ""
        a.append(f'<a href="{path(lang, k)}"{on}>{html.escape(label)}</a>')
    return f'<nav class="bnav five" aria-label="{html.escape(S["nav"]["aria"])}">' + "".join(a) + "</nav>"


def blog_url(lang):
    return f"{DREAM}/{lang}/blog/"


def footer(lang, S, cur):
    """하단: 꿈 블로그(같은 언어) 링크 + 개인정보처리방침(한국어 원문)."""
    return (f'<footer class="pfoot"><a href="{blog_url(lang)}?from=saju" target="_blank" rel="noopener">{html.escape(S["nav"]["blog"])}</a>'
            f' · <a href="/privacy.html" hreflang="ko">{html.escape(S["nav"]["privacy"])}</a></footer>')


def head_scripts():
    return """<script async src="https://www.googletagmanager.com/gtag/js?id=G-E436CS20H8"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-E436CS20H8');
</script>
<script>
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "1021iemvlri");
</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7488656479974609" crossorigin="anonymous"></script>"""


def head(lang, S, key, title, desc, og_type="website", ld=None, og_img=None):
    L = LANGS[lang]
    og_img = og_img or OG_IMG
    u = url(lang, key)
    ld_html = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (ld or []))
    e = html.escape
    return f"""<meta charset="UTF-8">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta name="theme-color" content="#b4440f">
<meta name="google-site-verification" content="0PxtSHCO-kM_0oYDDI884vRgh5XCi8vpqftYBDtsMJY" />
{head_scripts()}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{u}">
{hreflang_tags(key)}
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{u}">
<meta property="og:site_name" content="{e(S['site'])}">
<meta property="og:image" content="{og_img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{L['og']}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{og_img}">
{ld_html}"""


def fsbar(S):
    z = S["fs"]
    return (f'<div class="fsbar"><span>{html.escape(z[0])}</span><button data-z="1">{html.escape(z[1])}</button>'
            f'<button data-z="1.2">{html.escape(z[2])}</button><button data-z="1.4">{html.escape(z[3])}</button></div>')


def sitemap_xml(updated, ko_urls, lang_keys):
    """ko_urls: 한국어 전용 주소 목록(alt 없음). lang_keys: 4개 언어가 모두 있는 페이지 키."""
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for key in lang_keys:
        links = "".join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{u}" />' for h, u in alternates(key))
        for l in ORDER:
            out.append(f"  <url><loc>{url(l, key)}</loc><lastmod>{updated}</lastmod>{links}</url>")
    for u in ko_urls:
        out.append(f"  <url><loc>{u}</loc><lastmod>{updated}</lastmod></url>")
    out.append("</urlset>")
    return "\n".join(out) + "\n"
