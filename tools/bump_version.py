"""css/js 주소 뒤 ?v= 값을 한 번에 바꿉니다. 사용: python3 tools/bump_version.py [값]  (값을 안 주면 오늘 날짜)
파일을 고쳐서 올릴 때마다 실행하면, 방문자 브라우저에 남은 옛 css/js가 새 화면과 섞이지 않아요.
실행 뒤 python3 tools/build_tti.py 도 한 번 돌려 주세요(띠·삼재·정미 페이지가 다시 만들어져요)."""
import re, sys, datetime, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
v = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().strftime("%Y%m%d")
pat = re.compile(r'((?:href|src)="/?(?:css|js)/[\w-]+\.(?:css|js))(\?v=\d+)?"')
for name in ("index.html", "gunghap.html"):
    p = ROOT / name; s = p.read_text(encoding="utf-8")
    p.write_text(pat.sub(lambda m: f'{m.group(1)}?v={v}"', s), encoding="utf-8")
p = ROOT / "tools" / "build_tti.py"; s = p.read_text(encoding="utf-8")
p.write_text(re.sub(r'ASSET_V = "\d+"', f'ASSET_V = "{v}"', s), encoding="utf-8")
print("version", v)
