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

## v3: 실사 궁궐판
실제 사진(Pexels)을 깊이 추정으로 입체화해 카메라가 계속 전진하는 18초 루프.
1. `out/v3/photos/번호.jpg` 로 내려받기: `https://images.pexels.com/photos/번호/pexels-photo-번호.jpeg?cs=srgb&fm=jpg&w=3000`. 배경 15376847(경희궁 숭정문) 11019494 23369193 28988835(경복궁 흥례문) 19271527 1663381 6178648(경복궁 근정문) 15675189, 양 6738257(얼굴)·37281708(몸)
2. 모델은 허깅페이스: `out/v3/models/depth.onnx`(onnx-community/depth-anything-v2-small, Apache-2.0), `seg.onnx`(onnx-community/BiRefNet_lite-ONNX, MIT). depth-anything-v2-base 는 비영리(CC BY-NC)라 쓰지 않는다
3. `python3 v3/models/depth.py`, `python3 v3/models/seg.py 6738257 37281708`, chosungs woff→ttf 변환(out/v3/gs.ttf), `python3 v3/prep.py`
4. `for j in 0 1 2 3; do python3 v3/render.py $j 4 & done; wait` 뒤 p0~p3 잇기, `python3 v3/sound.py`. 확인용 그림은 `python3 v3/render.py t 0,100`
