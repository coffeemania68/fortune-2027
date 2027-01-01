#!/usr/bin/env python3
"""12띠별 2027년 운세 정적 페이지 생성기.

실행: python3 tools/build_tti.py  (저장소 루트에서)
결과: tti/index.html, tti/{slug}/index.html, 2027-samjae/, 2027-jeongmi/, sitemap.xml
문구를 고치려면 아래 ANIMALS 데이터만 수정하고 다시 실행하세요.
"""
import html, json, os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "i18n"))
import common as I18N  # 언어 페이지(ja/es/zh-tw) 주소 규칙. hreflang 과 하단 언어 링크에 쓴다

BASE = "https://saju.mypawstory.com/"
BLOG = "https://dream.mypawstory.com/blog/"
APP = "https://dream.mypawstory.com"
ASSET_V = "2026123102"   # css/js 주소 뒤 ?v= 값. 파일을 고치면 tools/bump_version.py 로 바꿔 주세요(옛 캐시와 섞여 보이는 것을 막아요)
UPDATED = "2026-12-27"   # 문구를 고치면 이 날짜도 바꿔 주세요 (sitemap lastmod, 구조화 데이터 dateModified)
SITE_NAME = "2027 토정비결 · 신년운세"
OG_IMG = "https://saju.mypawstory.com/img/og-share.jpg"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

STEMS = "갑을병정무기경신임계"
BR = "자축인묘진사오미신유술해"
COLOR = ["푸른", "푸른", "붉은", "붉은", "누런", "누런", "흰", "흰", "검은", "검은"]
STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]
SAM = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]]
HAP = {0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6}

# 출생년 천간이 2027년 정화(丁)를 만났을 때의 한 줄 (십성 순서)
YEAR_LINE = [
    "주관이 뚜렷해지는 해예요. 내 뜻대로 밀고 나가되 고집은 조심하세요.",
    "경쟁과 지출이 같이 늘어요. 돈 거래와 보증은 피하세요.",
    "먹을 복과 여유가 따라요. 취미와 건강한 생활 습관이 복을 불러요.",
    "말과 재능이 빛나요. 어른이나 상사와의 말다툼만 조심하세요.",
    "큰돈이 움직여요. 기회는 크지만 변동도 크니 여유 자금 안에서 움직이세요.",
    "꾸준한 수입과 저축이 쌓여요. 알뜰함이 그대로 재산이 돼요.",
    "책임과 압박이 커져요. 건강과 안전을 먼저 챙기세요.",
    "명예와 신뢰가 올라가요. 원칙을 지키면 인정받아요.",
    "공부와 생각이 깊어져요. 큰 결정은 천천히 하세요.",
    "귀인과 문서운이 있어요. 계약, 자격, 이사에 유리해요.",
]


def group_of(dm_el, t_el):
    if dm_el == t_el:
        return 0
    if t_el == (dm_el + 1) % 5:
        return 1
    if t_el == (dm_el + 2) % 5:
        return 2
    if dm_el == (t_el + 2) % 5:
        return 3
    return 4


def sip_of(dm, t):
    g = group_of(STEM_EL[dm], STEM_EL[t])
    return g * 2 + (0 if dm % 2 == t % 2 else 1)


ANIMALS = [
    dict(name="쥐", slug="rat", rel="해(害)·원진", stars=3, sanjae=False,
         self="눈치가 빠르고 부지런해요. 작은 기회도 놓치지 않는 생활력이 강점이고, 걱정이 많아 혼자 끙끙 앓는 편이에요.",
         total="쥐(子)와 올해의 양(未)은 해(害)·원진 관계라 가까운 사람과 서운함이 생기기 쉬운 해예요. 큰 사건보다 말 한마디, 오해 하나가 마음을 무겁게 해요. 대신 일과 재물은 꾸준히 지키면 무난하게 흘러가요.",
         money="큰 수익보다 지키는 재무가 맞아요. 가족이나 지인 사이의 돈 거래는 금액과 날짜를 적어 두세요. 하반기에 정산이나 환급 같은 작은 이득이 있어요.",
         work="맡은 일은 잘 풀리지만 동료와 역할 문제로 부딪힐 수 있어요. 성과는 기록으로 남기고, 서운한 점은 쌓아 두지 말고 짧게 말하세요.",
         home="배우자, 자녀와 사소한 일로 감정이 상하기 쉬워요. 잔소리보다 함께 밥 먹는 시간을 늘리면 풀려요.",
         health="신장, 방광, 허리와 냉증을 챙기세요. 불의 해라 수분이 부족해지기 쉬우니 물을 자주 드세요.",
         advice="서운함은 쌓기 전에 털어 놓으세요."),
    dict(name="소", slug="cow", rel="충(沖)·형(刑)", stars=2, sanjae=False,
         self="성실하고 묵묵하게 끝까지 해내요. 한 번 믿은 사람과는 오래 가지만 고집이 세고 변화를 늦게 받아들여요.",
         total="소(丑)와 양(未)은 정면으로 부딪히는 충(沖) 관계예요. 이사, 이직, 집안 정리처럼 생활에 변동이 생기기 쉬운 해예요. 미리 준비한 변화는 오히려 기회가 되니, 미뤄 둔 정리를 올해 하세요.",
         money="부동산, 계약, 이사와 관련된 돈이 움직여요. 서두르지 말고 두세 곳을 비교해 보세요. 보증과 무리한 대출은 피하세요.",
         work="자리 이동이나 업무 변경 가능성이 있어요. 갑작스러운 변화도 경력을 넓히는 기회로 받아들이세요.",
         home="가족 간 의견 차이가 커질 수 있어요. 부모님 건강과 형제 간 재산 문제는 미리 대화로 정리해 두세요.",
         health="위장, 소화기, 무릎과 허리를 챙기세요. 이동이 많은 해라 교통안전과 낙상에도 주의하세요.",
         advice="피할 수 없는 변화라면 내가 먼저 고르세요."),
    dict(name="호랑이", slug="tiger", rel="평(큰 충돌 없음)", stars=4, sanjae=False,
         self="용감하고 리더십이 있어요. 앞장서서 길을 여는 힘이 있지만 성급하게 결정하는 버릇이 있어요.",
         total="올해 양의 기운과 큰 충돌이 없는 평탄한 해예요. 불의 기운은 호랑이(木)가 키워 내는 기운이라 내가 쏟은 힘이 성과로 드러나요. 다만 에너지를 많이 쓰니 쉬는 시간을 꼭 챙기세요.",
         money="움직인 만큼 들어오는 해예요. 부업, 강의, 영업처럼 내가 직접 뛰는 수입이 좋아요. 지출도 커지니 큰 소비는 한 달 미뤄 보고 결정하세요.",
         work="새 일을 맡거나 팀을 이끌 기회가 와요. 아랫사람을 잘 챙기면 평판이 올라가요.",
         home="자녀나 후배를 돌보는 일이 늘어요. 바깥일로 바빠도 가족 행사는 꼭 챙기세요.",
         health="간, 눈, 근육 피로가 쌓이기 쉬워요. 과음을 줄이고 스트레칭을 생활화하세요.",
         advice="앞서 가되 뒤를 한 번씩 돌아보세요."),
    dict(name="토끼", slug="rabbit", rel="삼합(三合)", stars=4, sanjae=True,
         self="온화하고 예의가 바르며 감각이 섬세해요. 다툼을 싫어해 양보를 잘하지만 결정을 미루는 편이에요.",
         total="토끼(卯)와 양(未)은 해묘미 삼합으로 손을 잡는 사이라 사람의 도움이 따르는 해예요. 동시에 2025년부터 이어진 삼재의 마지막 해(날삼재)예요. 큰 고비는 지나가는 시기이니 새로 크게 벌이기보다 마무리와 정리에 힘쓰면 좋아요.",
         money="협력과 소개로 들어오는 재물이 있어요. 동업은 조건을 문서로 남기세요. 연말로 갈수록 형편이 나아져요.",
         work="모임과 인맥에서 일이 연결돼요. 하던 일을 마무리하고 성과를 정리해 두면 내년에 크게 쓰여요.",
         home="가족, 친구와의 관계가 따뜻해져요. 오래 연락 못 한 사람에게 먼저 안부를 전해 보세요.",
         health="간과 신경성 피로, 수면을 챙기세요. 삼재 해에는 무리한 산행이나 장거리 운전을 조심하세요.",
         advice="시작보다 마무리가 복이 되는 해예요."),
    dict(name="용", slug="dragon", rel="평(큰 충돌 없음)", stars=4, sanjae=False,
         self="기상이 크고 자신감이 넘쳐요. 큰 그림을 그리는 능력이 있지만 자존심 때문에 도움을 청하지 못할 때가 있어요.",
         total="올해와 큰 충돌이 없는 무난한 해예요. 불의 기운이 용(土)을 따뜻하게 데워 주니 후원과 문서운이 따라요. 오래 계획한 일이 있다면 올해 첫발을 떼기 좋아요.",
         money="부동산, 계약, 투자처럼 문서가 오가는 재물운이 있어요. 큰돈이 오가는 결정은 전문가와 상의하세요.",
         work="어른과 상사의 신임을 얻고 맡는 범위가 넓어져요. 혼자 다 하려 하지 말고 일을 나눠 맡기세요.",
         home="집안의 큰일(이사, 혼사, 집수리)을 진행하기 좋아요. 가족 의견을 먼저 듣고 결정하세요.",
         health="위장, 피부, 체중 관리에 신경 쓰세요. 식사량을 조금 줄이고 걷는 시간을 늘리세요.",
         advice="큰 그림일수록 작은 도움을 받아들이세요."),
    dict(name="뱀", slug="snake", rel="방합(方合)", stars=4, sanjae=False,
         self="지혜롭고 신중하며 속이 깊어요. 계획을 세우고 실행하는 힘이 좋지만 마음을 늦게 여는 편이에요.",
         total="뱀(巳)과 양(未)은 사오미 남방 불의 기운으로 이어져요. 활동성과 추진력이 크게 오르는 해예요. 다만 불이 과해지기 쉬우니 서두르거나 화를 내는 일만 줄이면 실속이 커요.",
         money="적극적으로 움직일수록 수입이 늘어요. 다만 기분에 따른 소비와 큰 투자 결정은 하루 이틀 식혀 보고 하세요.",
         work="추진하던 일에 속도가 붙어요. 발표, 홍보, 영업처럼 밖으로 드러나는 일이 잘 맞아요.",
         home="주변에 사람이 많아지지만 말다툼도 늘 수 있어요. 가족에게는 결론보다 마음을 먼저 말해 주세요.",
         health="심장, 혈압, 눈과 열감을 챙기세요. 수분 섭취와 충분한 수면이 올해의 보약이에요.",
         advice="속도는 내되 열은 식히세요."),
    dict(name="말", slug="horse", rel="육합(六合)", stars=5, sanjae=False,
         self="활발하고 솔직하며 행동이 빨라요. 어디서나 분위기를 살리지만 쉽게 질리고 마음이 급해요.",
         total="말(午)과 양(未)은 육합으로 서로 끌어당기는 사이예요. 사람과 인연, 계약이 부드럽게 풀리는 해예요. 12띠 중에서도 대인 관계운이 좋은 편이니 만남을 넓히세요.",
         money="사람을 통해 들어오는 돈이 있어요. 소개, 협력, 거래에서 이익이 생겨요. 경조사비도 늘 수 있으니 예산을 정해 두세요.",
         work="협상과 계약이 순조로워요. 이직이나 새 거래처를 알아보기 좋은 해예요.",
         home="부부 사이가 가까워지고 자녀의 혼사나 좋은 소식이 들어올 수 있어요. 혼자라면 소개로 인연이 닿아요.",
         health="심장과 혈압, 과로를 조심하세요. 활동이 많은 해라 무릎과 발목도 챙기세요.",
         advice="들어오는 인연을 귀하게 대하세요."),
    dict(name="양", slug="sheep", rel="본명년(같은 띠의 해)", stars=3, sanjae=True,
         self="순하고 따뜻하며 배려심이 깊어요. 예술 감각과 인내심이 있지만 걱정이 많고 남의 부탁을 거절하지 못해요.",
         total="2027년은 내 띠의 해(본명년)예요. 같은 미(未)가 겹쳐 하던 일이 되풀이되거나 마음이 무거워질 수 있어요. 또 삼재의 마지막 해(날삼재)이기도 해요. 큰 결정은 서두르지 말고 몸과 마음을 정비하는 해로 보내면 내년부터 흐름이 가벼워져요.",
         money="새 투자보다 가진 자산을 정리하고 지키는 쪽이 맞아요. 부탁받은 돈 거래는 정중히 거절하세요.",
         work="익숙한 일을 다듬어 완성도를 높이세요. 이직이나 사업 확장은 준비만 해 두고 실행은 내년이 좋아요.",
         home="가족에게 기대어 쉬어도 되는 해예요. 혼자 다 떠안지 말고 집안일과 걱정을 나누세요.",
         health="위장, 소화기, 피부를 챙기세요. 본명년에는 건강검진을 꼭 받아 두세요.",
         advice="올해는 쉬어 가는 것도 실력이에요."),
    dict(name="원숭이", slug="monkey", rel="평(큰 충돌 없음)", stars=3, sanjae=False,
         self="재치 있고 영리하며 손재주가 좋아요. 문제를 빨리 해결하지만 싫증을 잘 내고 말이 앞서기도 해요.",
         total="올해와 큰 충돌이 없는 평탄한 해예요. 불의 기운은 원숭이(金)를 단련하는 기운이라 책임과 평가가 늘어요. 힘들어도 해내면 자리와 신뢰가 올라가는 해예요.",
         money="꾸준한 수입이 안정적이에요. 세금, 보험, 계약서를 점검하면 새는 돈을 막을 수 있어요.",
         work="승진, 평가, 자격 시험에 좋은 해예요. 상사의 요구가 많아도 기록을 남기며 차근차근 처리하세요.",
         home="일이 바빠 가족과 대화가 줄 수 있어요. 주말 하루는 가족을 위해 비워 두세요.",
         health="폐, 기관지, 피부 건조를 조심하세요. 스트레스로 어깨와 목이 뭉치기 쉬워요.",
         advice="버티는 만큼 단단해지는 해예요."),
    dict(name="닭", slug="chicken", rel="평(큰 충돌 없음)", stars=3, sanjae=False,
         self="꼼꼼하고 부지런하며 자기 관리가 철저해요. 원칙이 분명하지만 말이 날카로워 오해를 사기도 해요.",
         total="올해와 큰 충돌은 없지만 불의 기운이 닭(金)을 누르는 해라 신경 쓸 일이 늘어요. 꼼꼼함이 빛나는 해라 남이 놓친 부분을 챙기면 인정받아요.",
         money="알뜰하게 모으는 재물이 쌓여요. 고위험 투자보다 예금, 연금처럼 안정적인 쪽이 맞아요.",
         work="정리, 관리, 검토 업무에서 능력을 보여 줄 수 있어요. 비판은 부드러운 말로 바꿔서 전하세요.",
         home="가족에게 기대가 높아 잔소리가 늘 수 있어요. 칭찬 한마디가 관계를 바꿔요.",
         health="폐, 기관지, 대장과 피부를 챙기세요. 건조한 날에는 수분과 실내 습도에 신경 쓰세요.",
         advice="날카로움을 다듬으면 보석이 돼요."),
    dict(name="개", slug="dog", rel="형(刑)", stars=3, sanjae=False,
         self="의리 있고 정직하며 책임감이 강해요. 한번 맺은 인연을 끝까지 지키지만 걱정과 경계심이 많아요.",
         total="개(戌)와 양(未)은 축술미 삼형으로 얽혀요. 서류, 약속, 구설로 마음고생할 일이 생기기 쉬운 해예요. 원칙대로 처리하고 기록을 남기면 큰 탈 없이 지나가요.",
         money="계약서와 영수증을 꼼꼼히 챙기세요. 법적 다툼이나 보증으로 번질 수 있는 돈 문제는 미리 정리하세요.",
         work="맡은 책임이 무거워지지만 성실함으로 신뢰를 얻어요. 남의 일에 휘말리지 않도록 선을 그으세요.",
         home="가까운 사람과 고집 대결이 생길 수 있어요. 옳고 그름보다 마음을 먼저 헤아려 주세요.",
         health="위장, 관절, 피부를 챙기세요. 미뤄 둔 치과 치료나 작은 수술은 계획을 세워 받으세요.",
         advice="말은 줄이고 기록은 늘리세요."),
    dict(name="돼지", slug="pig", rel="삼합(三合)", stars=4, sanjae=True,
         self="너그럽고 정이 많으며 복이 따르는 편이에요. 사람을 잘 믿어 손해를 보기도 하고 결정이 느린 편이에요.",
         total="돼지(亥)와 양(未)은 해묘미 삼합으로 손을 잡아 귀인의 도움이 따르는 해예요. 동시에 삼재의 마지막 해(날삼재)예요. 어려움은 끝을 향해 가니 큰 변화를 만들기보다 지난 2년을 정리하고 사람을 챙기세요.",
         money="사람을 통해 들어오는 재물이 있어요. 다만 정에 끌린 돈 거래는 피하세요. 연말에 형편이 펴져요.",
         work="협업과 소개로 일이 연결돼요. 하반기에 좋은 제안이 들어오면 조건을 꼼꼼히 보고 받으세요.",
         home="가족과 친척 모임에서 좋은 소식이 있어요. 오래된 인연과 다시 연결되기도 해요.",
         health="신장, 방광, 혈액순환과 체중을 챙기세요. 삼재 해에는 물가와 빙판길 안전에 신경 쓰세요.",
         advice="마무리를 잘하면 복이 따라와요."),
]

CSS = """
:root{--bg:#fff8ee;--card:#fff;--card2:#f7eddc;--text:#2b2220;--sub:#3f3631;--accent:#b4440f;--line:#e3d2b8}
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;background:var(--bg);color:var(--text);line-height:1.8;font-size:18px}
.wrap{max-width:540px;margin:0 auto;padding:24px 16px 60px}
a{color:var(--accent)}
.crumb{font-size:17px;color:var(--sub);margin-bottom:8px}
.crumb a{text-decoration:none}
h1{font-size:28px;line-height:1.35;margin:6px 0 10px}
h2{font-size:22px;color:var(--accent);margin:0 0 10px}
h3{font-size:19px;margin:0 0 4px}
p{margin:0 0 10px}
.lead{color:var(--sub)}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 2px 8px rgba(120,80,20,.08)}
.badge{display:inline-block;background:var(--card2);border:1px solid var(--line);border-radius:999px;padding:4px 14px;font-size:16px;color:var(--accent);margin:2px}
.stars{font-size:28px;color:var(--accent);letter-spacing:3px}
.sec{border-top:1px solid var(--line);padding:12px 0}
.sec:first-of-type{border-top:0;padding-top:0}
.btn{display:flex;align-items:center;justify-content:center;min-height:60px;margin-top:12px;border-radius:14px;background:var(--accent);color:#fff;font-size:20px;font-weight:700;text-decoration:none;text-align:center;padding:10px}
.btn.ghost{background:#fff;color:var(--accent);border:2px solid var(--accent)}
table{width:100%;border-collapse:collapse;font-size:17px}
th,td{border-top:1px solid var(--line);padding:10px 4px;text-align:left;vertical-align:top}
th{white-space:nowrap;padding-right:10px}
td small{display:block;color:var(--sub);font-size:17px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.grid a{display:block;text-align:center;text-decoration:none;background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:12px 4px;color:var(--text);font-size:18px}
.grid a.on{background:var(--accent);color:#fff;border-color:var(--accent);font-weight:700}
.grid a small{display:block;font-size:16px;color:var(--sub)}
.note{font-size:17px;color:var(--sub);margin-top:18px}
.zcard{position:relative;overflow:hidden;isolation:isolate;min-height:320px;padding:0}
.zimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;transform-origin:50% 45%;animation:zslow 28s ease-in-out infinite alternate}
.zcard::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(0,0,0,0) 60%,rgba(10,6,4,.5))}
.zcard .zb{z-index:2;position:absolute;left:0;right:0;bottom:10px;padding:0 8px}
.zcard .badge{font-size:14px;padding:2px 10px;margin:2px;color:#fff;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.5);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);text-shadow:0 1px 3px rgba(0,0,0,.8)}
.zcard .stars{z-index:2;position:absolute;top:8px;right:12px;font-size:20px;letter-spacing:2px;color:#ffd27a;text-shadow:0 1px 4px rgba(0,0,0,.9)}
@keyframes zslow{from{transform:scale(1)}to{transform:scale(1.14)}}
@media (prefers-reduced-motion:reduce){.zimg{animation:none}}
"""


def y2(y):
    """출생연도는 두 자리로 통일한다: 1960 -> 60"""
    return f"{y % 100:02d}"


def ylist(years):
    """60·72·84년생 모양으로 묶는다."""
    return "·".join(y2(y) for y in years) + "년생"


ZIMG = {"cow": "ox", "sheep": "goat", "chicken": "rooster"}


def zodiac_img(slug):
    return f'<img class="zimg" src="/img/zodiac/{ZIMG.get(slug, slug)}.webp" alt="" width="1200" height="571" decoding="async">'


def page(title, desc, url, body, ld=None, note=True, og=None):
    note_html = ('<p class="note">※ 띠는 양력 2월 4일경(입춘)을 기준으로 바뀌어요. 1월이나 2월 초에 태어났다면 전년도 띠일 수 있어요. '
                 '이 풀이는 띠와 2027년 정미년의 관계를 바탕으로 한 재미용 콘텐츠이고, 의학·법률·투자 판단의 근거로 쓸 수 없어요.</p>') if note else ""
    ld_html = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (ld or []))
    cp_js = f'\n<script src="/js/cp.js?v={ASSET_V}"></script>' if "data-cpslot" in body else ""
    og_alt = html.escape(title) if og else "황금빛 양과 돼지 새끼들이 한옥 마당에서 금 동전 사이를 뛰노는 그림"
    i18n_key = next((k for k, v in I18N.KO_PATH.items() if BASE.rstrip("/") + v == url), None)
    hreflang_html = I18N.hreflang_tags(i18n_key) + "\n" if i18n_key else ""
    langfoot = ""
    if i18n_key:
        links = " · ".join(f'<a href="{I18N.path(l, i18n_key)}" hreflang="{I18N.HREFLANG[l]}" lang="{I18N.HREFLANG[l]}">{I18N.LABEL[l]}</a>' for l in I18N.ORDER if l != "ko")
        langfoot = f'\n<nav class="langfoot" aria-label="Language" style="text-align:center;font-size:15px;margin:10px 0">{links}</nav>'
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta name="theme-color" content="#b4440f">
<meta name="naver-site-verification" content="f4b944f5f07596775b20e689d849569bab752394" />
<meta name="google-site-verification" content="0PxtSHCO-kM_0oYDDI884vRgh5XCi8vpqftYBDtsMJY" />
<script async src="https://www.googletagmanager.com/gtag/js?id=G-E436CS20H8"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', 'G-E436CS20H8');
</script>
<script>
  (function(c,l,a,r,i,t,y){{
    c[a]=c[a]||function(){{(c[a].q=c[a].q||[]).push(arguments)}};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  }})(window, document, "clarity", "script", "1021iemvlri");
</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7488656479974609" crossorigin="anonymous"></script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
{hreflang_html}<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="2027 토정비결 · 신년운세">
<meta property="og:image" content="{og or OG_IMG}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{og_alt}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{og or OG_IMG}">
{ld_html}<style>{CSS}</style>
<link rel="stylesheet" href="/css/common.css?v={ASSET_V}">
<link rel="stylesheet" href="/css/tactile.css?v={ASSET_V}">
</head>
<body class="has-bnav">
{I18N.navtop("ko")}
<header class="top">
  <div class="fsbar"><span>글자</span><button data-z="1">보통</button><button data-z="1.2">크게</button><button data-z="1.4">아주 크게</button></div>
</header>
<div class="wrap">
{body}
{note_html}
</div>
<footer class="pfoot"><a href="/privacy.html">개인정보처리방침</a></footer>{langfoot}
{I18N.ko_bnav("samjae" if "samjae" in url else "gunghap" if "gunghap" in url else "")}
<script src="/js/fontsize.js?v={ASSET_V}"></script>{cp_js}
</body>
</html>
"""


def ld_crumbs(*items):
    """빵부스러기 구조화 데이터. items = (이름, 주소) 순서대로."""
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u}
                                for i, (n, u) in enumerate(items)]}


def ld_article(title, desc, url, published="2026-12-16"):
    return {"@context": "https://schema.org", "@type": "Article", "headline": title, "description": desc,
            "url": url, "mainEntityOfPage": url, "image": OG_IMG, "inLanguage": "ko-KR",
            "datePublished": published, "dateModified": UPDATED,
            "author": {"@type": "Organization", "name": SITE_NAME, "url": BASE},
            "publisher": {"@type": "Organization", "name": SITE_NAME, "url": BASE}}


def ld_faq(qas):
    return {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q,
                            "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qas]}


def grid(cur):
    items = []
    for i, a in enumerate(ANIMALS):
        cls = ' class="on"' if i == cur else ""
        items.append(f'<a href="../{a["slug"]}/"{cls}>{a["name"]}띠<small>{"★" * a["stars"]}</small></a>')
    return '<div class="grid">' + "".join(items) + "</div>"


def build_animal(i):
    a = ANIMALS[i]
    n = a["name"]
    helpers = [ANIMALS[x]["name"] + "띠" for x in next(g for g in SAM if i in g) if x != i]
    helpers.append(ANIMALS[HAP[i]]["name"] + "띠")
    rows = []
    years = [y for y in range(1900, 2027) if (y - 4) % 12 == i and 4 <= 2027 - y <= 90]
    for y in sorted(years):
        s = (y - 4) % 10
        sip = sip_of(s, 3)
        rows.append(f'<tr><th>{y2(y)}년생<small style="font-weight:400;color:var(--sub);display:block;font-size:17px">만 {2027 - y}세</small></th>'
                    f'<td><b>{STEMS[s]}{BR[i]}년 · {COLOR[s]} {n}</b><small>{YEAR_LINE[sip]}</small></td></tr>')
    sanjae = (f'<div class="card"><h2>삼재 안내</h2><p>{n}띠는 2025년부터 2027년까지 삼재 구간이고, 2027년은 마지막 해인 날삼재예요. '
              f'삼재는 전통 민속의 관점이라 참고만 하시고, 무리한 확장보다 정리와 마무리에 집중하면 좋아요.</p>'
              f'<a class="btn ghost" href="/2027-samjae/">2027년 삼재띠 자세히 보기</a></div>') if a["sanjae"] else ""
    year_list = ylist([y for y in sorted(years) if 2027 - y >= 40])
    title = f"2027년 {n}띠 운세 | 정미년 {n}띠 신년운세와 나이별 풀이"
    desc = f"2027년 정미년 {n}띠 운세. {a['rel']} 관계로 보는 총운, 재물운, 직장운, 가정운, 건강운과 {year_list} 나이별 풀이."
    url = f"{BASE}tti/{a['slug']}/"
    body = f"""
<div class="crumb"><a href="/">2027 토정비결·신년운세</a> › <a href="../">띠별 운세</a> › {n}띠</div>
<h1>2027년 정미년 {n}띠 운세</h1>
<p class="lead">{a['advice']}</p>
<div class="card zcard" style="text-align:center">
  {zodiac_img(a['slug'])}
  <div class="zb"><span class="badge">{n}띠({BR[i]})</span><span class="badge">올해와의 관계: {a['rel']}</span>{'<span class="badge">날삼재</span>' if a['sanjae'] else ''}</div>
  <div class="stars">{"★" * a['stars']}{"☆" * (5 - a['stars'])}</div>
</div>
<a class="btn ghost wpbtn" href="/img/wall/all12.jpg" download="{a['slug']}-najeon-wallpaper.jpg">내 띠 자개 배경화면 받기</a>
<div class="card"><h2>{n}띠는 어떤 사람일까요</h2><p>{a['self']}</p></div>
<div class="card">
  <div class="sec"><h3>총운</h3><p>{a['total']}</p></div>
  <div class="sec"><h3>재물운</h3><p>{a['money']}</p></div>
  <div class="sec"><h3>직장·사업운</h3><p>{a['work']}</p></div>
  <div class="sec"><h3>가정·인간관계</h3><p>{a['home']}</p></div>
  <div class="sec"><h3>건강운</h3><p>{a['health']}</p></div>
</div>
{sanjae}
<div class="card"><h2>올해 나를 돕는 띠</h2><p>{", ".join(helpers)}</p><p style="color:var(--sub);font-size:16px">같은 삼합 띠와 육합 띠예요. 이 띠의 사람과 함께하면 일이 부드럽게 풀려요.</p></div>
<div class="card"><h2>{n}띠 나이별 2027년 운세</h2>
<p style="color:var(--sub);font-size:16px">같은 {n}띠라도 태어난 해의 천간에 따라 올해 기운이 달라요.</p>
<table>{''.join(rows)}</table></div>
<div data-cpslot="tti" data-tti="{i}"></div>
<div class="card"><h2>내 생년월일로 정밀 풀이</h2>
<p>띠 운세는 같은 띠 모두에게 같은 내용이에요. 생년월일과 태어난 시간을 넣으면 사주 네 기둥으로 나만의 점수, 월별 흐름, 10년 흐름까지 볼 수 있어요.</p>
<a class="btn" href="/#/year">무료 정밀 풀이 받기</a></div>
<div class="card"><h2>{n}띠와 꿈</h2>
<p>꿈에 {n}{"이" if (ord(n[-1]) - 0xAC00) % 28 else "가"} 나왔다면, 또는 양의 해인 올해 양 꿈을 꿨다면 무슨 뜻인지 눌러서 확인해 보세요.</p>
<a class="btn ghost" href="{BLOG}{a['slug']}-dream/?from=saju" target="_blank" rel="noopener">{n} 꿈, 무슨 뜻일까요?</a>
{"" if a['slug']=="sheep" else '<a class="btn ghost" href="'+BLOG+'sheep-dream/?from=saju" target="_blank" rel="noopener">양 꿈, 무슨 뜻일까요?</a>'}
<a class="btn" href="/#/dream">어젯밤 그 꿈, 무슨 뜻일까요?</a></div>
<div class="card"><h2>다른 띠 운세</h2>{grid(i)}</div>
"""
    ld = [ld_article(title, desc, url),
          ld_crumbs((SITE_NAME, BASE), ("띠별 운세", BASE + "tti/"), (f"{n}띠", url))]
    return url, page(title, desc, url, body, ld, og=f"https://saju.mypawstory.com/img/og/{ZIMG.get(a['slug'], a['slug'])}.jpg")


def build_hub():
    url = BASE + "tti/"
    rows = "".join(
        f'<tr><th><a href="{a["slug"]}/">{a["name"]}띠</a></th><td>{"★" * a["stars"]}{"☆" * (5 - a["stars"])}<small>{a["rel"]}{" · 날삼재" if a["sanjae"] else ""} · {a["advice"]}</small></td></tr>'
        for a in ANIMALS)
    body = f"""
<div class="crumb"><a href="/">2027 토정비결·신년운세</a> › 띠별 운세</div>
<h1>2027년 정미년 12띠별 운세</h1>
<p class="lead">2027년은 붉은 양의 해, 정미년(丁未年)이에요. 내 띠와 올해 양(未)의 관계로 한 해 흐름을 미리 살펴보세요.</p>
<div class="card"><h2>띠를 골라 주세요</h2>{grid(-1).replace('href="../', 'href="')}</div>
<div class="card"><h2>한눈에 보는 12띠 운세</h2><table>{rows}</table>
<p style="color:var(--sub);font-size:16px;margin-top:10px">토끼띠, 양띠, 돼지띠는 2027년이 삼재의 마지막 해(날삼재)예요.</p></div>
<div data-cpslot="tti"></div>
<div class="card"><h2>내 생년월일로 정밀 풀이</h2><p>생년월일과 태어난 시간을 넣으면 사주 네 기둥으로 나만의 점수와 월별 흐름, 10년 흐름까지 볼 수 있어요.</p>
<a class="btn" href="/#/year">무료 정밀 풀이 받기</a>
<a class="btn ghost" href="/gunghap.html">두 사람 궁합 보기</a></div>
<div class="card"><h2>2027년 더 알아보기</h2>
<a class="btn ghost" href="/2027-samjae/">2027년 삼재띠 총정리</a>
<a class="btn ghost" href="/2027-jeongmi/">2027 정미년은 어떤 해일까요</a></div>
"""
    title = "2027년 띠별 운세 | 정미년 12띠 신년운세 총정리"
    desc = "2027년 정미년 쥐띠부터 돼지띠까지 12띠별 신년운세. 띠별 총운, 재물운, 건강운, 삼재와 나이별 풀이를 한눈에 확인하세요."
    ld = [ld_crumbs((SITE_NAME, BASE), ("띠별 운세", url)),
          {"@context": "https://schema.org", "@type": "ItemList", "name": title,
           "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": f"2027년 {a['name']}띠 운세",
                                "url": f"{url}{a['slug']}/"} for i, a in enumerate(ANIMALS)]}]
    return url, page(title, desc, url, body, ld)


def birth_years(i):
    return sorted(y for y in range(1900, 2027) if (y - 4) % 12 == i and 4 <= 2027 - y <= 90)


def faq_card(qas):
    return '<div class="card"><h2>자주 묻는 질문</h2>' + "".join(
        f'<div class="sec"><h3>{html.escape(q)}</h3><p>{html.escape(a)}</p></div>' for q, a in qas) + "</div>"


def build_samjae():
    url = BASE + "2027-samjae/"
    sam = [i for i, a in enumerate(ANIMALS) if a["sanjae"]]          # 돼지·토끼·양 순서로 보여 줌
    sam.sort(key=lambda i: [11, 3, 7].index(i))
    rows = "".join(
        f'<tr><th><a href="/tti/{ANIMALS[i]["slug"]}/">{ANIMALS[i]["name"]}띠</a></th>'
        f'<td>{ylist(birth_years(i))}<small>2027년은 날삼재(삼재의 마지막 해)</small></td></tr>'
        for i in sam)
    cycle = [("2025~2027년", "돼지띠, 토끼띠, 양띠", "2027년 날삼재"),
             ("2028~2030년", "호랑이띠, 말띠, 개띠", "2028년 들삼재 시작"),
             ("2031~2033년", "뱀띠, 닭띠, 소띠", ""),
             ("2034~2036년", "원숭이띠, 쥐띠, 용띠", "")]
    crow = "".join(f'<tr><th>{y}</th><td>{t}{f"<small>{n}</small>" if n else ""}</td></tr>' for y, t, n in cycle)
    qas = [("2027년 삼재띠는 무슨 띠인가요?",
            "돼지띠, 토끼띠, 양띠예요. 세 띠는 2025년부터 삼재가 이어졌고, 2027년이 마지막 해인 날삼재예요."),
           ("날삼재는 무슨 뜻인가요?",
            "삼재 3년 중 마지막 해를 날삼재라고 해요. 첫해는 들삼재, 둘째 해는 눌삼재라고 불러요. 삼재가 나가는 해라 정리와 마무리에 좋은 때로 봐요."),
           ("2028년 삼재띠는 무슨 띠인가요?",
            "호랑이띠, 말띠, 개띠예요. 2028년부터 2030년까지 3년 동안 삼재 구간이에요."),
           ("1월이나 2월 초에 태어나면 띠가 어떻게 되나요?",
            "띠는 양력 2월 4일경 입춘을 기준으로 바뀌어요. 입춘 전에 태어났다면 전년도 띠로 보는 경우가 많아요.")]
    body = f"""
<div class="crumb"><a href="/">2027 토정비결·신년운세</a> › <a href="/tti/">띠별 운세</a> › 2027 삼재띠</div>
<h1>2027년 삼재띠 총정리</h1>
<p class="lead">2027년 정미년의 삼재띠는 돼지띠, 토끼띠, 양띠예요. 세 띠 모두 2025년부터 이어진 삼재의 마지막 해, 날삼재를 맞아요.</p>
<div class="card" style="text-align:center">
  <span class="badge">돼지띠</span><span class="badge">토끼띠</span><span class="badge">양띠</span>
  <p style="margin-top:10px">2027년은 세 띠 모두 <b>날삼재</b></p>
</div>
<div class="card"><h2>삼재란 무엇일까요</h2>
<p>삼재(三災)는 9년마다 찾아와 3년 동안 머문다는 세 가지 어려움에 대한 전통 민속 신앙이에요. 첫해를 들삼재, 둘째 해를 눌삼재, 셋째 해를 날삼재라고 불러요.</p>
<p>서로 잘 맞는 삼합 띠 세 개가 함께 삼재를 맞아요. 돼지띠, 토끼띠, 양띠는 뱀·말·양의 해(2025~2027년)에 삼재가 들어요.</p></div>
<div class="card"><h2>2027년 삼재띠 출생연도</h2><table>{rows}</table></div>
<div class="card"><h2>날삼재, 이렇게 보내세요</h2>
<div class="sec"><h3>정리와 마무리</h3><p>새로 크게 벌이기보다 2025년부터 이어 온 일을 마무리하기 좋은 해예요. 미뤄 둔 서류, 빚, 집안 정리를 끝내 보세요.</p></div>
<div class="sec"><h3>돈은 지키는 쪽으로</h3><p>보증, 무리한 대출, 큰 투자는 한 번 더 생각해 보세요.</p></div>
<div class="sec"><h3>건강 챙기기</h3><p>건강검진을 미루지 말고, 이동이 많을 때는 안전에 신경 쓰세요.</p></div>
<p style="color:var(--sub);font-size:16px">삼재는 민속의 관점이라 참고로만 보시고, 너무 걱정하지 않으셔도 돼요.</p></div>
<div class="card"><h2>연도별 삼재띠</h2><table>{crow}</table></div>
{faq_card(qas)}
<div data-cpslot="samjae"></div>
<div class="card"><h2>내 생년월일로 정밀 풀이</h2>
<p>같은 삼재띠라도 태어난 날과 시간에 따라 올해 흐름이 달라요. 사주 네 기둥으로 나만의 점수와 월별 흐름을 확인해 보세요.</p>
<a class="btn" href="/#/year">무료 정밀 풀이 받기</a>
<a class="btn ghost" href="/tti/">12띠별 2027년 운세 보기</a></div>
"""
    title = "2027년 삼재띠 총정리 | 돼지띠·토끼띠·양띠 날삼재와 출생연도"
    desc = "2027년 정미년 삼재띠는 돼지띠, 토끼띠, 양띠(날삼재)예요. 삼재띠 출생연도, 들삼재·눌삼재·날삼재 뜻, 2028년 삼재띠까지 정리했어요."
    ld = [ld_article(title, desc, url, UPDATED), ld_crumbs((SITE_NAME, BASE), ("띠별 운세", BASE + "tti/"), ("2027 삼재띠", url)), ld_faq(qas)]
    return url, page(title, desc, url, body, ld)


def build_jeongmi():
    url = BASE + "2027-jeongmi/"
    rows = "".join(
        f'<tr><th><a href="/tti/{a["slug"]}/">{a["name"]}띠</a></th><td>{"★" * a["stars"]}{"☆" * (5 - a["stars"])}<small>{a["advice"]}</small></td></tr>'
        for a in ANIMALS)
    qas = [("2027년은 무슨 띠의 해인가요?",
            "2027년은 정미년(丁未年), 붉은 양의 해예요. 정(丁)은 붉은 불, 미(未)는 양을 뜻해요."),
           ("2027년 설날은 언제인가요?",
            "2027년 설날(음력 1월 1일)은 2월 7일 일요일이에요. 설 연휴는 2월 6일부터 2월 9일(대체공휴일)까지예요."),
           ("2027년에 태어난 아기는 무슨 띠인가요?",
            "띠와 사주는 입춘(2027년 2월 4일)을 기준으로 바뀌어요. 입춘 이후에 태어나면 양띠, 그 전에 태어나면 2026년 병오년의 말띠로 봐요."),
           ("지난 정미년은 언제였나요?",
            "60년 전인 1967년이 정미년이었어요. 다음 정미년은 2087년이에요.")]
    body = f"""
<div class="crumb"><a href="/">2027 토정비결·신년운세</a> › 2027 정미년</div>
<h1>2027 정미년은 어떤 해일까요</h1>
<p class="lead">2027년은 정미년(丁未年), 붉은 양의 해예요. 정미년의 뜻과 시작 날짜, 띠별 운세를 한눈에 정리했어요.</p>
<div class="card" style="text-align:center">
  <span class="badge">정(丁) · 붉은 불</span><span class="badge">미(未) · 양</span>
  <div class="stars" style="letter-spacing:0">붉은 양의 해</div>
</div>
<div class="card"><h2>정미(丁未)의 뜻</h2>
<div class="sec"><h3>정(丁) · 붉은 불</h3><p>하늘의 기운인 천간 정(丁)은 촛불이나 등불 같은 따뜻한 불이에요. 색으로는 붉은색이라 정미년을 '붉은 양의 해'라고 불러요.</p></div>
<div class="sec"><h3>미(未) · 양</h3><p>땅의 기운인 지지 미(未)는 양이고, 오행으로는 한여름 끝의 따뜻한 흙(土)이에요.</p></div>
<div class="sec"><h3>60년 만의 정미년</h3><p>정미는 60갑자의 44번째예요. 지난 정미년은 1967년, 다음 정미년은 2087년이에요.</p></div></div>
<div class="card"><h2>2027년 정미년은 언제 시작될까요</h2>
<table>
<tr><th>입춘</th><td>2027년 2월 4일(목)<small>띠와 사주는 보통 입춘을 기준으로 바뀌어요.</small></td></tr>
<tr><th>설날</th><td>2027년 2월 7일(일)<small>설 연휴 2월 6일~9일(9일은 대체공휴일)</small></td></tr>
</table></div>
<div class="card"><h2>올해의 기운</h2>
<p>불(火)과 흙(土)이 만나는 해예요. 불이 흙을 데워 단단하게 만들듯, 한 번에 크게 바꾸기보다 차근차근 다지는 일이 결실을 맺기 좋아요. 다만 불의 기운이 강해 서두르거나 감정이 앞서기 쉬우니 한 템포 쉬어 가는 여유가 필요해요.</p>
<p style="color:var(--sub);font-size:16px">돼지띠, 토끼띠, 양띠는 2027년이 삼재의 마지막 해(날삼재)예요. <a href="/2027-samjae/">삼재띠 자세히 보기</a></p></div>
<div class="card"><h2>2027년 띠별 운세 한눈에</h2><table>{rows}</table></div>
{faq_card(qas)}
<div data-cpslot="jeongmi"></div>
<div class="card"><h2>내 생년월일로 정밀 풀이</h2>
<p>정미년의 기운이 나에게 어떻게 닿는지는 사주 네 기둥으로 볼 수 있어요. 나만의 점수와 월별 흐름, 토정비결까지 무료로 확인해 보세요.</p>
<a class="btn" href="/#/year">2027년 신년운세 보기</a>
<a class="btn ghost" href="/#/tojeong">2027 토정비결 보기</a></div>
"""
    title = "2027 정미년 운세 | 붉은 양의 해 뜻, 설날·입춘 날짜, 띠별 운세"
    desc = "2027년 정미년(丁未年)은 붉은 양의 해예요. 정미년의 뜻, 입춘(2월 4일)과 설날(2월 7일) 날짜, 12띠별 2027년 운세를 한눈에 정리했어요."
    ld = [ld_article(title, desc, url, UPDATED), ld_crumbs((SITE_NAME, BASE), ("2027 정미년", url)), ld_faq(qas)]
    return url, page(title, desc, url, body, ld)


def build_privacy():
    url = BASE + "privacy.html"
    body = """
<div class="crumb"><a href="/">2027 토정비결·신년운세</a> › 개인정보처리방침</div>
<h1>개인정보처리방침</h1>
<p class="lead">이 사이트는 회원가입이나 결제가 없고, 이름·전화번호 같은 개인정보를 받지 않아요. 시행일: 2026년 12월 20일</p>
<div class="card"><h2>생년월일은 저장하지 않아요</h2>
<p>입력한 생년월일과 태어난 시간은 사용 중인 휴대폰·컴퓨터의 브라우저 안에서만 계산해요. 우리 서버로 보내지 않고, 서버에 저장하지도 않아요.</p>
<p>'기억하기'를 켠 경우에만 그 기기의 브라우저에 생년월일이 저장돼요. 다른 사람이나 서버에는 전달되지 않고, 기억한 정보 지우기 버튼이나 브라우저 데이터 삭제로 언제든 지울 수 있어요.</p></div>
<div class="card"><h2>방문 분석(Google 애널리틱스)</h2>
<p>어떤 화면이 많이 쓰이는지 알기 위해 Google 애널리틱스를 사용해요. 이때 쿠키와 접속 기기·페이지 이용 정보 같은 통계 정보가 Google에 전달될 수 있고, 개인을 알아볼 수 있는 정보는 수집하지 않아요. 생년월일은 전달되지 않아요.</p></div>
<div class="card"><h2>광고(Google 애드센스)</h2>
<p>이 사이트에는 Google 애드센스 광고가 표시될 수 있어요. Google을 포함한 광고 사업자는 쿠키를 사용해 이 사이트와 다른 사이트의 방문 기록을 바탕으로 광고를 보여 줄 수 있어요.</p>
<p>맞춤 광고는 <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google 광고 설정</a>에서 끌 수 있어요. 자세한 내용은 <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">Google의 광고 정책 안내</a>를 확인해 주세요. 브라우저 설정에서 쿠키를 차단하거나 삭제할 수도 있어요.</p></div>
<div class="card"><h2>쿠팡 파트너스 링크</h2>
<p>이 사이트에는 쿠팡 파트너스 활동의 일환으로 만든 링크가 있어요. 링크를 통해 상품을 구매하시면 이 사이트가 쿠팡으로부터 일정액의 수수료를 받을 수 있고, 구매하시는 분이 내는 가격은 달라지지 않아요.</p>
<p>링크를 누르면 쿠팡 사이트로 이동하며, 그 이후의 개인정보 처리는 쿠팡의 방침을 따라요. 링크를 누른 횟수는 통계로만 세어요.</p></div>
<div class="card"><h2>다른 사이트로 이동할 때</h2>
<p>꿈해몽 블로그(dream.mypawstory.com), 유튜브, 쿠팡 같은 다른 사이트로 이동하면 그 사이트의 방침이 적용돼요.</p></div>
<div class="card"><h2>방침이 바뀔 때</h2>
<p>내용이 바뀌면 이 페이지에 새 시행일과 함께 알려 드려요.</p></div>
"""
    return url, page("개인정보처리방침 | 2027 토정비결·신년운세", "생년월일은 브라우저 안에서만 계산하고 저장하지 않아요. 애드센스·애널리틱스 쿠키와 쿠팡 파트너스 링크 사용 안내.", url, body, [], note=False)


def main():
    urls = [BASE, BASE + "gunghap.html"]
    os.makedirs(os.path.join(ROOT, "tti"), exist_ok=True)
    u, h = build_hub()
    open(os.path.join(ROOT, "tti", "index.html"), "w", encoding="utf8").write(h)
    urls.append(u)
    for i, a in enumerate(ANIMALS):
        d = os.path.join(ROOT, "tti", a["slug"])
        os.makedirs(d, exist_ok=True)
        u, h = build_animal(i)
        open(os.path.join(d, "index.html"), "w", encoding="utf8").write(h)
        urls.append(u)
    for slug, build in (("2027-samjae", build_samjae), ("2027-jeongmi", build_jeongmi)):
        d = os.path.join(ROOT, slug)
        os.makedirs(d, exist_ok=True)
        u, h = build()
        open(os.path.join(d, "index.html"), "w", encoding="utf8").write(h)
        urls.append(u)
    u, h = build_privacy()
    open(os.path.join(ROOT, "privacy.html"), "w", encoding="utf8").write(h)
    urls.append(u)
    # sitemap.xml 은 한국어 + ja/es/zh-tw 를 hreflang 으로 묶어 tools/build_i18n.py 가 만든다
    import build_i18n
    open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf8").write(build_i18n.build_sitemap())
    print(f"built {len(urls) - 2} pages + sitemap ({len(urls)} ko urls; language pages: python3 tools/build_i18n.py)")


if __name__ == "__main__":
    main()
