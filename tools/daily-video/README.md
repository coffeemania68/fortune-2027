# 운세 영상 (틱톡 9:16)

풍경 사진 한 장 위로 목소리가 전부 읽어 주고, 읽는 속도에 맞춰 글자가 한 줄씩 나와요. 두 종류가 있어요.

```bash
cd tools/daily-video
npm install && pip install supertonic scipy numpy pyworld      # 처음 한 번 (글꼴, 목소리)
node build.js 2026-12-28           # 매일 운세: 총운 + 열두 띠
node build.js 2026-12-28 --voice M5 # 다른 목소리로 (F1~F5 여자, M1~M5 남자, old1~old3 나이 지긋한 남자)
node build.js 1958                 # 태어난 해별 2027년 운세
node build.js 1958 --stills        # 목소리 없이 화면만 먼저 보기
node build.js 1958 --silent        # 목소리 없이 배경 소리만 넣은 영상
```

결과는 `out/<날짜 또는 해>/`에 영상, 표지, 설명글로 나와요. Playwright(크로미움)와 ffmpeg가 필요해요.
목소리 모델은 처음 한 번 huggingface.co에서 받아요. 배경 사진은 `BG_DIR`(기본 `/mnt/project-files/daily-fortune/bg`)에서 읽어요.

- 남자 목소리로 만들면 스레드용(전날 밤에 올림)이 돼요. 말투는 "~합니다"(`formal.js`), 제목은 "띠별 운세", "오늘"은 "이날"로 바뀌어요.
- `node build.js 날짜 --voice old2 --cards`: 스레드에서 영상 뒤에 붙이는 띠별 카드 12장.
- 매일 운세의 날짜는 "보는 날"이에요. 27일 영상은 27일 아침 6시에 올려요.
- 배경 사진과 작은 글씨 색은 달마다 달라요. `build.js`의 `MONTHS`에 달을 추가하면 되고, 지금은 12월(금빛)과 1월(푸른 눈)만 있어요.
- 매일 운세 문장은 `lines.js`에 있고, 좋은 날·무난한 날·조심할 날은 사이트의 오늘의 운세와 같은 일진 계산이에요.
- 태어난 해별 내용은 사이트의 띠별 풀이와 재물·월별 풀이를 써요. 태어난 해만 보기 때문에 앱의 개인 결과와는 달라요.
- 글자가 틱톡 버튼·캡션 자리로 나가면 만들기를 멈추고 알려 줘요.
