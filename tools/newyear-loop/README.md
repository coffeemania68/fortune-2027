# 2027 새해 인사 무한루프 영상
1080x1920, 30fps, 15초. 모든 움직임이 15초에 정수 번 반복되어 끝과 처음이 이어집니다.

```
npm i
node render.js            # out/video.mp4 (node render.js 0,6 처럼 쓰면 확인용 그림만)
python3 sound.py          # out/sound.wav (직접 합성, numpy 필요)
ffmpeg -i out/video.mp4 -i out/sound.wav -c:v copy -c:a aac -b:a 192k -t 15 -movflags +faststart out/final.mp4
```
문구와 시간은 scene.js의 greet / badge / frame, 양이 뛰는 시각은 HOPS(소리는 sound.py와 맞출 것).

## v2: 멈추면 내 복 (사계절 문 통과)
`node v2/render.js` → `python3 v2/sound.py` → out/v2.mp4 와 out/v2.wav 를 합친다(-af volume=-4dB). 단톡방용은 -stream_loop 2 로 세 바퀴(45초). 복 10가지는 v2/scene.js의 BOK, 0.1초마다 바뀐다.
