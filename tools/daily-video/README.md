# 매일 띠별 운세 영상 (틱톡 9:16, 2분 15초)

첫 화면 → 오늘의 총운 → 열두 띠(9초씩) → 가장 기운 좋은 띠와 팔로우 안내.

```bash
cd tools/daily-video
npm install                      # 처음 한 번 (글꼴)
node build.js 2026-12-28         # 약 4분. out/2026-12-28/ 에 영상, 표지, 설명글
node build.js 2026-12-28 --stills 0,20,134   # 화면만 먼저 보기
```

Playwright(크로미움), ffmpeg, python3+numpy가 필요해요. 배경 사진은 `BG_DIR`(기본 `/mnt/project-files/daily-fortune/bg`)에서 읽어요.
영상 날짜는 "보는 날"이에요. 27일 영상은 26일 저녁에 올려요.

- 별점, 행운의 숫자와 색은 사이트의 `dailyFortune()`과 같아요.
- 풀이 문장과 조심할 것은 `lines.js`와 사이트 문장을 합쳐, 같은 날 겹치지 않게 골라요.
- 글자가 틱톡 버튼·캡션 자리(가로 60~890, 세로 170~1490 밖)로 나가면 만들기를 멈추고 알려 줘요.
