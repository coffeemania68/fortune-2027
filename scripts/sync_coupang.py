"""쿠팡 파트너스 공식 오픈 API로 카드에 쓸 상품 사진 주소와 파트너스 링크를 받아 data/coupang_products.json 에 저장합니다.

사용 (저장소 맨 위 폴더에서, 배포 전에 한 번):
  python scripts/sync_coupang.py            받아서 저장
  python scripts/sync_coupang.py --list     저장하지 않고 검색된 후보만 보기
  python scripts/sync_coupang.py --only toad --list
  python scripts/sync_coupang.py --env D:/어딘가/.env

키는 .env 의 COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY 에서만 읽고, 화면이나 JSON에는 남기지 않습니다.
원하는 상품이 아니면 --list 로 상품 번호를 보고 ITEMS 의 id 에 적어 주세요. 파이썬 기본 기능만 써서 설치할 것이 없어요."""
import argparse, datetime, hashlib, hmac, json, os, pathlib, sys, time, urllib.error, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "coupang_products.json"
HOST = "https://api-gateway.coupang.com"
PATH = "/v2/providers/affiliate_open_api/apis/openapi/products/search"

# 이름은 js/cp.js 의 CP_ITEMS 와 같아야 해요. must: 상품명에 모두 들어 있어야 하는 말("a|b"는 둘 중 하나), id: 정확한 상품 번호(있으면 이것만 씀)
ITEMS = {
    "myeongtae":    {"keyword": "마켓유니버스 차량용 액막이 명태 룸미러 걸이형", "must": ["명태"], "id": 8447906374},
    "memoCalendar": {"keyword": "글로넥트 2027년 해리포터 매직캐슬 3D 입체 메모지 캘린더", "must": ["글로넥트", "해리포터"], "id": 9753151583},
    "cloverPhone":  {"keyword": "푸드클로버 네잎클로버 코팅카드 투명10장", "must": ["푸드클로버", "네잎", "10장"], "id": 8665126090},
    "bracelet":     {"keyword": "노바 12지신 띠별 호안석 팔찌", "must": ["노바", "호안석"], "id": 9879186019},
    "toad":         {"keyword": "친집선 국산 청자 두꺼비 소금단지", "must": ["친집선", "두꺼비"], "id": 9596152114},
    "clover":       {"keyword": "리드홈 생화 네잎클로버 코팅 카드", "must": ["리드홈", "네잎"], "id": 9198058699},
    "cloverGold":   {"keyword": "럭키심볼 행운의 네잎클로버생화 황금 코팅카드 봉투", "must": ["럭키심볼", "네잎"], "id": 1948099},
    "diary":        {"keyword": "양지사 2027 유즈어리 25A 다이어리", "must": ["양지사", "25A"], "id": 9702201961},
    "moonJar":      {"keyword": "친집선 국산 달항아리 현관 소금단지", "must": ["친집선", "달항아리", "소금"], "id": 9049859264},
}


def load_keys(env_path):
    env = dict(os.environ)
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8-sig").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.removeprefix("export ").split("=", 1)
                env[k.strip()] = v.strip().strip("\"'")
    keys = env.get("COUPANG_ACCESS_KEY"), env.get("COUPANG_SECRET_KEY")
    if not all(keys):
        sys.exit(f"COUPANG_ACCESS_KEY / COUPANG_SECRET_KEY 를 찾지 못했어요. 확인한 파일: {env_path}")
    return keys


def authorization(method, path, query, access, secret, now=None):
    """서명할 글: 시각(GMT) + 메서드 + 경로 + 쿼리(물음표 빼고)"""
    date = (now or datetime.datetime.now(datetime.timezone.utc)).strftime("%y%m%dT%H%M%SZ")
    sig = hmac.new(secret.encode(), (date + method + path + query).encode(), hashlib.sha256).hexdigest()
    return f"CEA algorithm=HmacSHA256, access-key={access}, signed-date={date}, signature={sig}"


def search(keyword, access, secret):
    query = urllib.parse.urlencode({"keyword": keyword, "limit": 10}, quote_via=urllib.parse.quote)
    req = urllib.request.Request(f"{HOST}{PATH}?{query}", headers={
        "Authorization": authorization("GET", PATH, query, access, secret), "Content-Type": "application/json;charset=UTF-8"})
    with urllib.request.urlopen(req, timeout=20) as r:
        body = json.load(r)
    if str(body.get("rCode", "0")) != "0":
        raise RuntimeError(f"쿠팡 응답 {body.get('rCode')}: {body.get('rMessage')}")
    return (body.get("data") or {}).get("productData") or []


def pick(products, rule):
    if rule["id"]:
        return next((p for p in products if str(p.get("productId")) == str(rule["id"])), None)
    return next((p for p in products if all(any(w in p.get("productName", "") for w in m.split("|")) for m in rule["must"])), None)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--list", action="store_true", help="후보만 보고 저장하지 않기")
    ap.add_argument("--only", choices=ITEMS, help="상품 하나만")
    ap.add_argument("--env", type=pathlib.Path, default=ROOT / ".env")
    a = ap.parse_args()
    access, secret = load_keys(a.env)
    saved = json.loads(OUT.read_text(encoding="utf-8")).get("items", {}) if OUT.exists() else {}
    items, failed = {k: v for k, v in saved.items() if k in ITEMS}, []
    for n, key in enumerate([a.only] if a.only else ITEMS):
        if n:
            time.sleep(2)   # 호출이 몰리지 않게
        try:
            products = search(ITEMS[key]["keyword"], access, secret)
        except urllib.error.HTTPError as e:
            sys.exit(f"[{key}] 쿠팡이 요청을 거절했어요 (HTTP {e.code}). 저장하지 않고 멈췄어요. {e.read(300).decode('utf-8', 'replace')}")
        except (urllib.error.URLError, TimeoutError, RuntimeError) as e:
            sys.exit(f"[{key}] {e}. 저장하지 않고 멈췄어요.")
        hit = pick(products, ITEMS[key])
        print(f"\n[{key}] {ITEMS[key]['keyword']}")
        for p in products if a.list else ([hit] if hit else []):
            print(f"  {'*' if p is hit else ' '} {p.get('productId')}  {p.get('productName')}")
            if a.list:
                print(f"      {p.get('productImage')}")
        if hit and all(str(hit.get(f, "")).startswith("https://") for f in ("productImage", "productUrl")):
            items[key] = {f: hit[f] for f in ("productName", "productUrl", "productImage")}
        else:
            failed.append(key)
            print("  맞는 상품을 찾지 못했어요. 사이트에는 " + ("전에 받은 상품이" if key in items else "글 카드가") + " 나와요.")
    if a.list:
        return
    OUT.parent.mkdir(exist_ok=True)
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    OUT.write_text(json.dumps({"updated": now, "items": items}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\n저장: {OUT.relative_to(ROOT)} (상품 {len(items)}개" + (f", 못 찾음 {', '.join(failed)}" if failed else "") + ")")


if __name__ == "__main__":
    main()
