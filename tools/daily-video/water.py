"""사진 속 물만 물결치게 한 이음매 없는 8초 영상. python3 water.py 사진.jpg 나올파일.mp4 [초]
물가 선(WATER)이 적힌 사진만 됨. 자리는 1080x1920 으로 맞춘 그림 기준."""
import subprocess, sys, pathlib
import cv2, numpy as np

W, H, FPS, LOOP = 1080, 1920, 30, 8
# 사진: 물이 시작되는 선(왼쪽부터 x, y)
WATER = {"104672": [(0, 1215), (250, 1207), (330, 1192), (560, 1172), (800, 1187), (1080, 1207)]}

def main(src, dst, seconds=LOOP):
    im = cv2.imread(src); s = max(W / im.shape[1], H / im.shape[0])
    im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    t, l = (im.shape[0] - H) // 2, (im.shape[1] - W) // 2; im = im[t:t + H, l:l + W]
    xs, ys = zip(*WATER[pathlib.Path(src).stem]); top = min(ys) - 4
    y, x = np.mgrid[top:H, 0:W].astype(np.float32); shore = np.interp(x[0], xs, ys).astype(np.float32)
    mask = np.clip((y - shore) / 26, 0, 1)[..., None]                     # 물가에서 부드럽게 시작
    near = np.clip((y - min(ys)) / (H - min(ys)), 0, 1); size = .16 + .84 * near     # 가까울수록 물결이 큼
    X, Z = (x - W / 2) / (size * 400), np.log(size) * 9                   # 물 위에 눕힌 자리
    # (가로, 세로, 8초 동안 지나가는 물결 수, 세기, 시작점)
    waves = [(1.1, 2.3, 3, 1., 0), (-1.7, 3.1, 4, .8, 1.3), (2.9, 4.3, 5, .55, 2.1), (-3.7, 5.9, 6, .45, .4), (.5, 7.7, 7, .4, 4.), (5.3, 6.7, 8, .3, 5.2)]
    still = im.copy(); part = im[top:H].astype(np.float32)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "12", "-preset", "veryfast",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", dst], stdin=subprocess.PIPE)
    for i in range(int(seconds * FPS)):
        p = i / (LOOP * FPS); dx = np.zeros_like(x); dy = np.zeros_like(x)
        for a, b, n, k, o in waves:
            c = k * np.cos(a * X - b * Z + 2 * np.pi * n * p + o); dx += a * c; dy += b * c
        shine = 1 + .024 * dy                                            # 물결의 앞뒤가 밝고 어두워짐
        out = 0
        for q in (0, .5):                                                # 흘러가는 그림 둘을 번갈아 겹쳐 끊김 없이
            f = (p * 2 + q) % 1; go = (f - .5) * 46 * size
            out = out + (1 - abs(2 * f - 1)) * cv2.remap(part, x + go + dx * 1.1 * size, y - top - go * .22 + dy * .85 * size, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        still[top:H] = np.clip(part * (1 - mask) + out * shine[..., None] * mask, 0, 255)
        ff.stdin.write(still.tobytes())
    ff.stdin.close(); ff.wait()

if __name__ == "__main__": main(sys.argv[1], sys.argv[2], *map(float, sys.argv[3:]))
