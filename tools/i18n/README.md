# Language pages (ja / es / zh-tw)

`python3 tools/build_i18n.py` builds every non-Korean page and `sitemap.xml`. `python3 tools/build_tti.py` calls it for the sitemap, so run both after editing Korean copy.

| Where | What |
|---|---|
| `s_{ja,es,zh_tw}.py` | Page copy: nav, 12 animal readings, samjae, 2027 Ding-Wei page |
| `g_*.py` | Compatibility (gunghap) copy |
| `x_{es,zh_tw}.py` | Home page (annual reading) copy for es / zh-tw. `ja/index.html` is hand-written and only patched by the build |
| `gunghap.tpl.html`, `index.tpl.html` | Templates. Calculation code is the same as the Korean pages and `js/saju.js` |
| `common.py` | URL rules, hreflang, language bar, bottom menu, sitemap |

URLs mirror Korean: `/{lang}/`, `/{lang}/gunghap.html`, `/{lang}/tti/`, `/{lang}/tti/{slug}/`, `/{lang}/2027-samjae/`, `/{lang}/2027-jeongmi/`.

Not translated: the Korean SPA features (today's fortune, Tojeong 120 hexagrams in `js/tojeong-data.js`, monthly/daeun detail, dream search), Coupang cards, and the privacy page (language pages link to the Korean one).

Style: every page links css/tactile.css (tactile buttons, bento tiles, glass panels) after its inline <style>. The build adds the link through common.with_tactile() (build_i18n.py) and the page template in build_tti.py, so rebuilding keeps it. Edit the look in css/tactile.css only.
