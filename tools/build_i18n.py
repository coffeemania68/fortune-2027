#!/usr/bin/env python3
"""언어 페이지(ja / es / zh-tw) 생성기.

실행(저장소 루트에서):  python3 tools/build_i18n.py
만드는 것
  /{ja,es,zh-tw}/tti/ , /tti/{slug}/ , /2027-samjae/ , /2027-jeongmi/   (build_tti.py 의 ANIMALS 데이터 + 언어별 번역)
  /{ja,es,zh-tw}/gunghap.html                                          (tools/i18n/gunghap.tpl.html)
  /{es,zh-tw}/index.html                                               (tools/i18n/index.tpl.html)
  sitemap.xml (한국어 + 3개 언어, hreflang 4개 언어 연결)
건드리는 것(멱등): 한국어 index.html / gunghap.html 의 hreflang·언어 링크, ja/index.html 의 머리글·메뉴·hreflang.
계산 코드는 js/saju.js 와 같은 규칙을 그대로 쓰고, 문구만 tools/i18n/s_*.py 에 있다.
토정비결(오늘 운세·토정 풀이·월별 풀이 데이터)은 번역하지 않는다: js/tojeong-data.js 는 120괘 한국어 원문.
"""
import html
import importlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "i18n"))

import build_tti as K  # noqa: E402
import common as C  # noqa: E402

UPDATED = "2026-12-30"
STRINGS = {"ja": "s_ja", "es": "s_es", "zh-tw": "s_zh_tw"}
e = html.escape
SH = "甲乙丙丁戊己庚辛壬癸"
BH = "子丑寅卯辰巳午未申酉戌亥"


def load(lang):
    S = dict(importlib.import_module(STRINGS[lang]).S)
    S["gh"] = importlib.import_module("g_" + STRINGS[lang][2:]).GH
    try:
        S["ix"] = importlib.import_module("x_" + STRINGS[lang][2:]).IX
    except ImportError:  # ja 는 기존 ja/index.html 을 쓴다
        pass
    return S


def write(rel, text):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if p.endswith(".html") and "</head>" in text:
        text = C.with_tactile(text)
    with open(p, "w", encoding="utf8", newline="\n") as f:
        f.write(text)


def css(lang):
    font = C.LANGS[lang]["font"]
    base = K.CSS
    base = re.sub(r"body\{margin:0;font-family:[^;]+;", "body{margin:0;font-family:" + font + ";", base, count=1)
    extra = ".pfoot{margin-top:24px;text-align:center;font-size:15px;color:var(--sub)}.pfoot a{color:var(--sub)}"
    if lang != "es":
        extra += "body{word-break:normal;overflow-wrap:anywhere;line-break:strict}"
    return base + C.LANGBAR_CSS + ADZONE_CSS + extra


AD_LABEL = {"ja": "\u5e83\u544a", "es": "Publicidad", "zh-tw": "\u5ee3\u544a"}   # same wording as the AD key in g_*.py / x_*.py
ADZONE_CSS = ".adzone{margin:18px 0;min-height:100px}.adzone.adzone-off{display:none}.adlbl{font-size:12px;color:var(--sub);margin:0 0 4px}"
ADFILL_JS = """<script>
(function(){
  function adFill(){
    document.querySelectorAll("ins.adsbygoogle").forEach(function(ins){
      if (ins.dataset.adPushed || !ins.offsetWidth) return;
      ins.dataset.adPushed = "1";
      var zone = ins.closest(".adzone");
      function off(v){ if (zone) zone.classList.toggle("adzone-off", v); }
      new MutationObserver(function(){ var st = ins.getAttribute("data-ad-status"); if (st === "unfilled") off(true); else if (st === "filled") off(false); }).observe(ins, {attributes:true, attributeFilter:["data-ad-status"]});
      setTimeout(function(){ if (!ins.getAttribute("data-ad-status")) off(true); }, 6000);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch(e) { off(true); }
    });
  }
  adFill(); window.addEventListener("load", adFill);
})();
</script>"""


def ad_zone(lang):
    """AdSense slot at the same spot as the Korean pages' Coupang card; same slot id as the result screens of the home / gunghap pages."""
    lbl = e(AD_LABEL[lang])
    return (f'<div class="adzone" aria-label="{lbl}"><p class="adlbl">{lbl}</p>'
            '<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-7488656479974609" '
            'data-ad-slot="4452913457" data-ad-format="auto" data-full-width-responsive="true"></ins></div>')


def page(lang, S, key, title, desc, body, ld=None, og_type="article", note="", og_img=None):
    L = C.LANGS[lang]
    note_html = f'<p class="note">{e(note)}</p>' if note else ""
    return f"""<!DOCTYPE html>
<html lang="{L['html']}">
<head>
{C.head(lang, S, key, title, desc, og_type, ld, og_img)}<style>{css(lang)}</style>
<link rel="stylesheet" href="/css/common.css?v={C.ASSET_V}">
</head>
<body class="has-bnav">
{C.navtop(lang)}
<header class="top">
  {C.fsbar(S)}
</header>
{C.lang_links(lang, key)}
<div class="wrap">
{body}
{note_html}
</div>
{C.footer(lang, S, key)}
{C.bnav(lang, S, key)}
<script src="/js/fontsize.js?v={C.ASSET_V}"></script>
{ADFILL_JS}
</body>
</html>
"""


def crumbs(lang, S, *items):
    parts = [f'<a href="{C.path(lang, "home")}">{e(S["crumb_home"])}</a>'] + [
        (f'<a href="{h}">{e(t)}</a>' if h else e(t)) for t, h in items]
    return '<div class="crumb">' + " › ".join(parts) + "</div>"


def ld_crumbs(S, lang, *items):
    lst = [(S["crumb_home"], C.url(lang, "home"))] + list(items)
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(lst)]}


def ld_article(S, lang, title, desc, u):
    L = C.LANGS[lang]
    return {"@context": "https://schema.org", "@type": "Article", "headline": title, "description": desc, "url": u,
            "mainEntityOfPage": u, "image": C.OG_IMG, "inLanguage": L["ld"], "datePublished": "2026-12-30", "dateModified": UPDATED,
            "author": {"@type": "Organization", "name": S["site"], "url": C.BASE + L["prefix"] + "/"},
            "publisher": {"@type": "Organization", "name": S["site"], "url": C.BASE + L["prefix"] + "/"}}


def ld_faq(qas):
    return {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qas]}


def faq_card(S, qas, head):
    return f'<div class="card"><h2>{e(head)}</h2>' + "".join(
        f'<div class="sec"><h3>{e(q)}</h3><p>{e(a)}</p></div>' for q, a in qas) + "</div>"


def precise_card(lang, S, text, extra=""):
    return (f'<div class="card"><h2>{e(S["precise"]["h"])}</h2><p>{e(text)}</p>'
            f'<a class="btn" href="{C.path(lang, "home")}">{e(S["precise"]["btn"])}</a>{extra}</div>')


def stars(n):
    return "★" * n + "☆" * (5 - n)


def aname(S, i):
    return S["tag"].format(n=S["names"][i])


def rel_of(S, a):
    return S["rel"][a["rel"]]


def grid(lang, S, cur, hub=False):
    items = []
    for i, a in enumerate(K.ANIMALS):
        cls = ' class="on"' if i == cur else ""
        items.append(f'<a href="{C.path(lang, "tti/" + a["slug"])}"{cls}>{e(aname(S, i))}<small>{"★" * a["stars"]}</small></a>')
    return '<div class="grid">' + "".join(items) + "</div>"


def build_hub(lang, S):
    H = S["hub"]
    rows = "".join(
        f'<tr><th><a href="{C.path(lang, "tti/" + a["slug"])}">{e(aname(S, i))}</a></th><td>{stars(a["stars"])}'
        f'<small>{e(rel_of(S, a))}{e(H["sam_tag"]) if a["sanjae"] else ""} · {e(S["animals"][i]["advice"])}</small></td></tr>'
        for i, a in enumerate(K.ANIMALS))
    body = f"""
{crumbs(lang, S, (H['crumb'], None))}
<h1>{e(H['h1'])}</h1>
<p class="lead">{e(H['lead'])}</p>
<div class="card"><h2>{e(H['pick'])}</h2>{grid(lang, S, -1)}</div>
<div class="card"><h2>{e(H['overview'])}</h2><table>{rows}</table>
<p style="color:var(--sub);font-size:16px;margin-top:10px">{e(H['sam_note'])}</p></div>
{ad_zone(lang)}
{precise_card(lang, S, H['precise_p'], f'<a class="btn ghost" href="{C.path(lang, "gunghap")}">{e(H["btn_gh"])}</a>')}
<div class="card"><h2>{e(H['more'])}</h2>
<a class="btn ghost" href="{C.path(lang, "samjae")}">{e(H['t_samjae'])}</a>
<a class="btn ghost" href="{C.path(lang, "jeongmi")}">{e(H['t_jeongmi'])}</a></div>
"""
    u = C.url(lang, "tti")
    ld = [ld_crumbs(S, lang, (H["crumb"], u)),
          {"@context": "https://schema.org", "@type": "ItemList", "name": H["title"],
           "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": aname(S, i), "url": C.url(lang, "tti/" + a["slug"])}
                               for i, a in enumerate(K.ANIMALS)]}]
    return page(lang, S, "tti", H["title"], H["desc"], body, ld, note=S["note_tti"])


def build_animal(lang, S, i):
    a = K.ANIMALS[i]
    T = S["an"]
    A = S["animals"][i]
    n = aname(S, i)
    rel = rel_of(S, a)
    helpers = [aname(S, x) for x in next(g for g in K.SAM if i in g) if x != i] + [aname(S, K.HAP[i])]
    years = [y for y in range(1900, 2027) if (y - 4) % 12 == i and 4 <= 2027 - y <= 90]
    rows = []
    for y in sorted(years):
        s = (y - 4) % 10
        sip = K.sip_of(s, 3)
        ca = S["ca_fmt"].format(c=S["colors"][s], n=S["names"][i])
        rows.append(f'<tr><th>{e(S["age_fmt"].format(y=K.y2(y)))}<small style="font-weight:400;color:var(--sub);display:block;font-size:17px">'
                    f'{e(S["age_sub"].format(a=2027 - y))}</small></th>'
                    f'<td><b>{SH[s]}{BH[i]}{e(S["year_word"])} · {e(ca)}</b><small>{e(S["year_line"][sip])}</small></td></tr>')
    sam = ""
    if a["sanjae"]:
        sam = (f'<div class="card"><h2>{e(T["sam_h"])}</h2><p>{e(T["sam_p"].format(n=n))}</p>'
               f'<a class="btn ghost" href="{C.path(lang, "samjae")}">{e(T["sam_btn"])}</a></div>')
    old = S["age_fmt"].format(y="·".join(K.y2(y) for y in sorted(years) if 2027 - y >= 40))
    title = T["title"].format(n=n)
    desc = T["desc"].format(n=n, rel=rel, ages=old)
    snake = ""
    if a["slug"] == "snake":
        snake = f'<a class="btn ghost" href="{C.blog_url(lang)}snake-dream/?from=saju" target="_blank" rel="noopener">{e(T["dream_snake"])}</a>'
    body = f"""
{crumbs(lang, S, (T['crumb_tti'], C.path(lang, 'tti')), (n, None))}
<h1>{e(T['h1'].format(n=n))}</h1>
<p class="lead">{e(A['advice'])}</p>
<div class="card zcard" style="text-align:center">
  {K.zodiac_img(a['slug'])}
  <div class="zb"><span class="badge">{e(n)}({BH[i]})</span><span class="badge">{e(T['badge_rel'].format(rel=rel))}</span>{'<span class="badge">' + e(T['badge_sam']) + '</span>' if a['sanjae'] else ''}</div>
  <div class="stars">{stars(a['stars'])}</div>
</div>
<a class="btn ghost wpbtn" href="{C.wall_for(a['slug'])}" download="{a['slug']}-najeon-wallpaper.jpg">{e(C.WP_LABEL[lang])}</a>
<div class="card"><h2>{e(T['self_h'].format(n=n))}</h2><p>{e(A['self'])}</p></div>
<div class="card">
  <div class="sec"><h3>{e(T['h_total'])}</h3><p>{e(A['total'])}</p></div>
  <div class="sec"><h3>{e(T['h_money'])}</h3><p>{e(A['money'])}</p></div>
  <div class="sec"><h3>{e(T['h_work'])}</h3><p>{e(A['work'])}</p></div>
  <div class="sec"><h3>{e(T['h_home'])}</h3><p>{e(A['home'])}</p></div>
  <div class="sec"><h3>{e(T['h_health'])}</h3><p>{e(A['health'])}</p></div>
</div>
{sam}
<div class="card"><h2>{e(T['help_h'])}</h2><p>{e(", ".join(helpers))}</p><p style="color:var(--sub);font-size:16px">{e(T['help_p'])}</p></div>
<div class="card"><h2>{e(T['age_h'].format(n=n))}</h2>
<p style="color:var(--sub);font-size:16px">{e(T['age_note'].format(n=n))}</p>
<table>{''.join(rows)}</table></div>
{ad_zone(lang)}
{precise_card(lang, S, T['precise_p'])}
<div class="card"><h2>{e(T['dream_h'].format(n=n))}</h2>
<p>{e(T['dream_p'])}</p>
<a class="btn ghost" href="{C.blog_url(lang)}?from=saju" target="_blank" rel="noopener">{e(T['dream_btn'])}</a>{snake}</div>
<div class="card"><h2>{e(T['others'])}</h2>{grid(lang, S, i)}</div>
"""
    u = C.url(lang, "tti/" + a["slug"])
    ld = [ld_article(S, lang, title, desc, u),
          ld_crumbs(S, lang, (T["crumb_tti"], C.url(lang, "tti")), (n, u))]
    return page(lang, S, "tti/" + a["slug"], title, desc, body, ld, note=S["note_tti"], og_img=C.og_for(a["slug"]))


def build_samjae(lang, S):
    J = S["sj"]
    sam = [11, 3, 7]
    rows = "".join(
        f'<tr><th><a href="{C.path(lang, "tti/" + K.ANIMALS[i]["slug"])}">{e(aname(S, i))}</a></th>'
        f'<td>{e(J["born"].format(y="·".join(K.y2(y) for y in K.birth_years(i))))}<small>{e(J["years_note"])}</small></td></tr>'
        for i in sam)
    groups = [("2025~2027", [11, 3, 7], 0), ("2028~2030", [2, 6, 10], 1), ("2031~2033", [5, 9, 1], None), ("2034~2036", [8, 0, 4], None)]
    crow = "".join(
        f'<tr><th>{y}</th><td>{e(", ".join(aname(S, i) for i in idx))}'
        f'{"<small>" + e(J["cycle_notes"][nk]) + "</small>" if nk is not None else ""}</td></tr>' for y, idx, nk in groups)
    how = "".join(f'<div class="sec"><h3>{e(h)}</h3><p>{e(p)}</p></div>' for h, p in J["how"])
    badges = "".join(f'<span class="badge">{e(aname(S, i))}</span>' for i in sam)
    body = f"""
{crumbs(lang, S, (S['hub']['crumb'], C.path(lang, 'tti')), (J['crumb'], None))}
<h1>{e(J['h1'])}</h1>
<p class="lead">{e(J['lead'])}</p>
<div class="card" style="text-align:center">{badges}<p style="margin-top:10px">{J['sam_line']}</p></div>
<div class="card"><h2>{e(J['what_h'])}</h2><p>{e(J['what_p1'])}</p><p>{e(J['what_p2'])}</p></div>
<div class="card"><h2>{e(J['years_h'])}</h2><table>{rows}</table></div>
<div class="card"><h2>{e(J['how_h'])}</h2>{how}<p style="color:var(--sub);font-size:16px">{e(J['how_note'])}</p></div>
<div class="card"><h2>{e(J['cycle_h'])}</h2><table>{crow}</table></div>
{faq_card(S, J['faq'], J['faq_h'])}
{ad_zone(lang)}
{precise_card(lang, S, J['precise_p'], f'<a class="btn ghost" href="{C.path(lang, "tti")}">{e(J["btn_tti"])}</a>')}
"""
    u = C.url(lang, "samjae")
    ld = [ld_article(S, lang, J["title"], J["desc"], u), ld_crumbs(S, lang, (J["crumb"], u)), ld_faq(J["faq"])]
    return page(lang, S, "samjae", J["title"], J["desc"], body, ld)


def build_jeongmi(lang, S):
    J = S["jm"]
    rows = "".join(
        f'<tr><th><a href="{C.path(lang, "tti/" + a["slug"])}">{e(aname(S, i))}</a></th><td>{stars(a["stars"])}<small>{e(S["animals"][i]["advice"])}</small></td></tr>'
        for i, a in enumerate(K.ANIMALS))
    mean = "".join(f'<div class="sec"><h3>{e(h)}</h3><p>{e(p)}</p></div>' for h, p in J["mean"])
    start = "".join(f'<tr><th>{e(a)}</th><td>{e(b)}<small>{e(c)}</small></td></tr>' for a, b, c in J["start"])
    body = f"""
{crumbs(lang, S, (J['crumb'], None))}
<h1>{e(J['h1'])}</h1>
<p class="lead">{e(J['lead'])}</p>
<div class="card" style="text-align:center">
  <span class="badge">{e(J['badge1'])}</span><span class="badge">{e(J['badge2'])}</span>
  <div class="stars" style="letter-spacing:0">{e(J['big'])}</div>
</div>
<div class="card"><h2>{e(J['mean_h'])}</h2>{mean}</div>
<div class="card"><h2>{e(J['start_h'])}</h2><table>{start}</table></div>
<div class="card"><h2>{e(J['energy_h'])}</h2><p>{e(J['energy_p'])}</p>
<p style="color:var(--sub);font-size:16px">{e(J['energy_note'])} <a href="{C.path(lang, 'samjae')}">{e(J['energy_link'])}</a></p></div>
<div class="card"><h2>{e(J['tti_h'])}</h2><table>{rows}</table></div>
{faq_card(S, J['faq'], J['faq_h'])}
{ad_zone(lang)}
{precise_card(lang, S, J['precise_p'])}
"""
    u = C.url(lang, "jeongmi")
    ld = [ld_article(S, lang, J["title"], J["desc"], u), ld_crumbs(S, lang, (J["crumb"], u)), ld_faq(J["faq"])]
    return page(lang, S, "jeongmi", J["title"], J["desc"], body, ld, note=J["note"])


# ───────────────────────── 궁합 · 홈(es, zh-tw) ─────────────────────────
def build_template_page(lang, S, key, tpl_name, data_key):
    """tools/i18n/{tpl_name} 의 {{...}} 자리를 채운다. data_key 문구는 S[data_key] 사전(JSON)으로 페이지에 들어간다."""
    L = C.LANGS[lang]
    with open(os.path.join(HERE, "i18n", tpl_name), encoding="utf8") as f:
        tpl = f.read()
    T = S[data_key]
    ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": T["title_short"], "url": C.url(lang, key),
           "description": T["desc"], "applicationCategory": "LifestyleApplication", "operatingSystem": "Web",
           "inLanguage": L["ld"], "image": C.OG_IMG, "offers": {"@type": "Offer", "price": "0", "priceCurrency": L["cur"]}}]
    ko_style = ""
    ja_style = ""
    if data_key == "gh":
        with open(os.path.join(ROOT, "gunghap.html"), encoding="utf8") as f:
            ko_style = re.search(r"<style>([\s\S]*?)</style>", f.read()).group(1)
        ko_style = re.sub(r"body\{margin:0;font-family:[^;]+;", "body{margin:0;font-family:" + L["font"] + ";", ko_style, count=1)
    else:
        with open(os.path.join(ROOT, "ja", "index.html"), encoding="utf8") as f:
            ja_style = re.search(r"<style>([\s\S]*?)</style>", f.read()).group(1)
        ja_style = re.sub(r"body\{margin:0;font-family:[^;]+;", "body{margin:0;font-family:" + L["font"] + ";", ja_style, count=1)
        if lang != "es":
            ja_style += "body{word-break:normal;overflow-wrap:anywhere;line-break:strict}"
    rep = {
        "KO_STYLE": ko_style,
        "JA_STYLE": ja_style,
        "BNAV_CSS": C.BNAV_CSS,
        "MENU_CSS": NAV_CSS,
        "MENU_LINKS": menu_links(lang, S),
        "MENU_H": e(S["nav"]["menu"]),
        "CRUMB_HOME": e(S["crumb_home"]),
        "BRAND": e(S["crumb_home"]),
        "LANG_HTML": L["html"],
        "HEAD": C.head(lang, S, key, T["title"], T["desc"], "website", ld),
        "FONT": L["font"],
        "LANGBAR_CSS": C.LANGBAR_CSS,
        "FSBAR": C.fsbar(S),
        "LANGBAR": C.lang_links(lang, key),
        "FOOTER": C.footer(lang, S, key),
        "BNAV": C.bnav(lang, S, key),
        "NAVTOP": C.navtop(lang),
        "HOME": C.path(lang, "home"),
        "GUNGHAP": C.path(lang, "gunghap"),
        "TTI": C.path(lang, "tti"),
        "SAMJAE": C.path(lang, "samjae"),
        "JEONGMI": C.path(lang, "jeongmi"),
        "BLOG": C.blog_url(lang),
        "LANG_CODE": lang,
        "WP_LABEL": e(C.WP_LABEL[lang]),
        "T_JSON": json.dumps(T["js"], ensure_ascii=False),
    }
    out = tpl
    for k, v in T["html"].items():
        out = out.replace("{{" + k + "}}", v)
    for k, v in rep.items():
        out = out.replace("{{" + k + "}}", v)
    left = re.findall(r"\{\{[A-Z_a-z0-9]+\}\}", out)
    if left:
        raise SystemExit(f"{lang}/{key}: unresolved placeholders {sorted(set(left))}")
    return out


# ───────────────────────── 한국어·ja 기존 파일 보정(멱등) ─────────────────────────
HREF_BLOCK = re.compile(r'(?:<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n?)+')


def patch_hreflang(rel, key, ko=True):
    p = os.path.join(ROOT, rel)
    with open(p, encoding="utf8", newline="") as f:
        t = f.read()
    nl = "\r\n" if "\r\n" in t else "\n"
    t = t.replace("\r\n", "\n")
    tags = C.hreflang_tags(key) + "\n"
    if HREF_BLOCK.search(t):
        t = HREF_BLOCK.sub(lambda m: tags, t, count=1)
    else:
        t = re.sub(r'(<link rel="canonical" href="[^"]+">\n)', lambda m: m.group(1) + tags, t, count=1)
    return t, nl, p


def patch_ko_footer(t, key):
    """한국어 하단에 언어 링크 줄을 한 번만 넣는다."""
    t = re.sub(r'\n?<nav class="langfoot"[\s\S]*?</nav>', "", t)
    links = " · ".join(f'<a href="{C.path(l, key)}" hreflang="{C.HREFLANG[l]}" lang="{C.HREFLANG[l]}">{C.LABEL[l]}</a>' for l in C.ORDER if l != "ko")
    nav = f'<nav class="langfoot" aria-label="Language" style="text-align:center;font-size:15px;margin:10px 0">{links}</nav>'
    return re.sub(r'(<footer class="pfoot">[\s\S]*?</footer>)', lambda m: m.group(1) + "\n" + nav, t, count=1)


def patch_ko_pages():
    for rel, key in (("index.html", "home"), ("gunghap.html", "gunghap")):
        t, nl, p = patch_hreflang(rel, key)
        t = patch_ko_footer(t, key)
        t = C.with_tactile(t)
        with open(p, "w", encoding="utf8", newline="") as f:
            f.write(t.replace("\n", nl))


def patch_tactile_only(rel):
    """손으로 쓴 페이지(privacy.html 등)에도 택타일 스타일 링크만 멱등하게 넣는다."""
    p = os.path.join(ROOT, rel)
    with open(p, encoding="utf8", newline="") as f:
        t = f.read()
    nl = "\r\n" if "\r\n" in t else "\n"
    t = C.with_tactile(t.replace("\r\n", "\n"))
    with open(p, "w", encoding="utf8", newline="") as f:
        f.write(t.replace("\n", nl))


def patch_ja_home():
    """ja/index.html: hreflang 4개 언어, 머리글(언어 링크), 다른 운세 페이지 메뉴·하단 메뉴."""
    S = load("ja")
    t, nl, p = patch_hreflang("ja/index.html", "home")
    t = t.replace('<header class="top"><b>2027年 四柱推命</b><a href="/" lang="ko" hreflang="ko">한국어</a></header>',
                  '<!--i18n-head-->')
    t = re.sub(r'<!--i18n-head-->[\s\S]*?<!--/i18n-head-->', '<!--i18n-head-->', t)
    t = t.replace('<!--i18n-head-->', '<!--i18n-head--><header class="top"><b>2027年 四柱推命</b></header>' + C.lang_links("ja", "home") + '<!--/i18n-head-->')
    t = re.sub(r'<style id="i18n-css">[\s\S]*?</style>', '', t)
    t = t.replace('</head>', '<style id="i18n-css">' + C.LANGBAR_CSS + C.BNAV_CSS + NAV_CSS + '</style>\n</head>', 1)
    menu = f'<!--i18n-menu--><div class="card"><h3>{S["nav"]["menu"]}</h3>{menu_links("ja", S)}</div><!--/i18n-menu-->'
    t = re.sub(r'<!--i18n-menu-->[\s\S]*?<!--/i18n-menu-->', '', t)
    t = t.replace('    <div class="card">\n      <h3>夢も気になったら</h3>', "    " + menu + '\n    <div class="card">\n      <h3>夢も気になったら</h3>', 1)
    # 入力画面の下にも同じメニュー(結果を見る前でも移動できる)
    t = re.sub(r'<!--i18n-menu2-->[\s\S]*?<!--/i18n-menu2-->', '', t)
    m2 = '    </form>\n    <!--i18n-menu2--><div class="card"><h3>' + S["nav"]["menu"] + '</h3>' + menu_links("ja", S) + '</div><!--/i18n-menu2-->\n  </section>'
    t = re.sub(r'    </form>\s*</section>', lambda m: m2, t, count=1)
    t = re.sub(r'<!--i18n-foot-->[\s\S]*?<!--/i18n-foot-->', '', t)
    t = t.replace('</main>', '<!--i18n-foot-->' + C.footer("ja", S, "home") + '<!--/i18n-foot--></main>', 1)
    t = re.sub(r'<!--i18n-nav-->[\s\S]*?<!--/i18n-nav-->', '', t)
    t = t.replace('<main class="wrap">', '<!--i18n-nav-->' + C.navtop("ja") + '<!--/i18n-nav-->\n<main class="wrap">', 1)
    t = re.sub(r'<!--i18n-bnav-->[\s\S]*?<!--/i18n-bnav-->', '', t)
    t = t.replace('<script src="../js/saju.js', '<!--i18n-bnav-->' + C.bnav("ja", S, "home") + '<!--/i18n-bnav-->\n<script src="../js/saju.js', 1)
    t = t.replace("<body>", '<body class="has-bnav">', 1)
    t = C.with_tactile(t)
    with open(p, "w", encoding="utf8", newline="") as f:
        f.write(t.replace("\n", nl))


NAV_CSS = ".menu-links{display:grid;gap:8px}.menu-links a{display:flex;align-items:center;justify-content:center;min-height:52px;padding:8px 12px;border-radius:12px;border:2px solid var(--accent);color:var(--accent);font-weight:700;text-decoration:none;text-align:center;background:#fff}"


def menu_links(lang, S):
    items = [("gunghap", S["nav"]["gunghap"]), ("tti", S["nav"]["tti"]), ("samjae", S["nav"]["samjae"]), ("jeongmi", S["nav"]["jeongmi"])]
    a = "".join(f'<a href="{C.path(lang, k)}">{e(v)}</a>' for k, v in items)
    a += f'<a href="{C.blog_url(lang)}?from=saju" target="_blank" rel="noopener">{e(S["nav"]["blog"])}</a>'
    return f'<div class="menu-links">{a}</div>'


def build_sitemap():
    ko_only = [C.BASE + "/privacy.html"]
    keys = ["home", "gunghap", "tti"] + ["tti/" + s for s in C.ANIMAL_SLUGS] + ["samjae", "jeongmi"]
    return C.sitemap_xml(UPDATED, ko_only, keys)


def main():
    patch_ko_pages()
    patch_tactile_only("privacy.html")
    for lang in ("ja", "es", "zh-tw"):
        S = load(lang)
        write(f"{C.LANGS[lang]['prefix'][1:]}/tti/index.html", build_hub(lang, S))
        for i, a in enumerate(K.ANIMALS):
            write(f"{C.LANGS[lang]['prefix'][1:]}/tti/{a['slug']}/index.html", build_animal(lang, S, i))
        write(f"{C.LANGS[lang]['prefix'][1:]}/2027-samjae/index.html", build_samjae(lang, S))
        write(f"{C.LANGS[lang]['prefix'][1:]}/2027-jeongmi/index.html", build_jeongmi(lang, S))
        write(f"{C.LANGS[lang]['prefix'][1:]}/gunghap.html", build_template_page(lang, S, "gunghap", "gunghap.tpl.html", "gh"))
        if lang != "ja":
            write(f"{C.LANGS[lang]['prefix'][1:]}/index.html", build_template_page(lang, S, "home", "index.tpl.html", "ix"))
    patch_ja_home()
    write("sitemap.xml", build_sitemap())
    print("built i18n pages + sitemap")


if __name__ == "__main__":
    main()
