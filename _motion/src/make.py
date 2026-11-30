"""카드 한 장을 묶고, 찍고, 영상으로 뽑는 명령 모음.

  python src/make.py e05 dump                 글줄·그림 요소 좌표 목록 + 원본 카드 PNG(work/ref/e05.png)
  python src/make.py e05 shots 0,1.5,3 [0.6]  HTML 을 묶고 그 시각의 장면을 work/shots/e05/ 에 PNG 로
  python src/make.py e05 eval "Motion.debug()" 페이지 안에서 식을 계산해 출력
  python src/make.py e05 video                MP4(out/) + 여덟 장면 모음(work/sheets/e05.png)
  python src/make.py e05 build                HTML 만
  python src/make.py e05 scan                 화면이 멈춰 있는 긴 구간을 찾아 src/cuts/e05.json 에 적는다(영상을 뽑기 전에 한 번)
"""
import os
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build  # noqa: E402
import fitz  # noqa: E402

ROOT = build.ROOT
FFMPEG = r'C:\Users\user\AppData\Local\Programs\Python\Python314\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe'
GRID = {'#e6e1d8', '#e5e9ec'}


def node(*args) -> str:
    tmp = ROOT / 'work' / 'tmp'
    tmp.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(['node', str(ROOT / 'src' / 'capture.mjs'), *args], env=dict(os.environ, CAP_TMP=str(tmp)),
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.stdout.strip():
        print(r.stdout.strip() if 'SCAN ' not in r.stdout else '(scan ok)')
    if r.stderr.strip():
        print('[stderr]', r.stderr.strip()[:4000])
    if r.returncode != 0:
        sys.exit(r.returncode)
    return r.stdout


def dump(cid: str):
    page = build.open_page(cid)
    ref = ROOT / 'work' / 'ref'
    ref.mkdir(parents=True, exist_ok=True)
    page.get_pixmap(matrix=fitz.Matrix(1350 / page.rect.width, 1350 / page.rect.width)).save(ref / f'{cid}.png')
    print(f'원본 카드 그림: work/ref/{cid}.png   (좌표 단위 pt, 카드 {page.rect.width:.3f} x {page.rect.height:.3f})')
    print('--- 글줄: x0 y0 x1 y1 크기 색 | 글 ---')
    for ln in build.card_lines(page):
        print(f"{ln['x0']:6.1f} {ln['y0']:6.1f} {ln['x1']:6.1f} {ln['y1']:6.1f} sz{ln['size']:4.1f} {ln['color']} | {ln['text']}")
    print('--- 그림 요소(모눈 제외): 번호: x0 y0 x1 y1 선색 채움색 선굵기 종류 앞쪽 점들 ---')
    print('    (채움과 선이 둘 다 있는 요소는 SVG 에서 채움 path 와 선 path 두 개로 나뉜다)')
    hx = lambda c: None if c is None else '#%02x%02x%02x' % tuple(round(v * 255) for v in c)
    for i, d in enumerate(page.get_drawings()):
        s, f = hx(d.get('color')), hx(d.get('fill'))
        if s in GRID:
            continue
        r = d['rect']
        pts = []
        for it in d['items'][:3]:
            for p in it[1:]:
                if isinstance(p, fitz.Point):
                    pts.append(f'({p.x:.1f},{p.y:.1f})')
                elif isinstance(p, fitz.Rect):
                    pts.append(f'[{p.x0:.1f},{p.y0:.1f},{p.x1:.1f},{p.y1:.1f}]')
                elif isinstance(p, fitz.Quad):
                    pts.append(f'Q[{p.rect.x0:.1f},{p.rect.y0:.1f},{p.rect.x1:.1f},{p.rect.y1:.1f}]')
        w = d.get('width')
        kinds = ''.join(it[0] for it in d['items'])[:10]
        print(f"{i:3d}: {r.x0:6.1f} {r.y0:6.1f} {r.x1:6.1f} {r.y1:6.1f} s={s} f={f} w={'-' if w is None else round(w, 2)} {kinds} {' '.join(pts[:6])}")


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) < 3:
        print(__doc__)
        return
    cid, cmd, *rest = sys.argv[1:]
    if cmd == 'dump':
        dump(cid)
        return
    html = build.build(cid)
    if cmd == 'build':
        print(html.name)
    elif cmd == 'shots':
        node('shots', str(html), str(ROOT / 'work' / 'shots' / cid), rest[0], rest[1] if len(rest) > 1 else '0.6', cid)
    elif cmd == 'eval':
        node('eval', str(html), rest[0])
    elif cmd == 'scan':
        import json
        out = node('scan', str(html))
        r = json.loads(out[out.index('SCAN ') + 5:].splitlines()[0])
        same, step, dur = r['same'], r['step'], r['duration']
        cuts, n, i = [], len(same), 0
        while i < n:
            j = i
            while j + 1 < n and same[j + 1]:
                j += 1                                  # 장면 i..j 가 모두 같다
            if j == n - 1:                              # 끝까지 멈춰 있음: 0.3초만 남긴다
                a = i * step + 0.3
                if dur - a > 0.05:
                    cuts.append([round(a, 3), round(dur, 3)])
            elif (j - i) * step > 0.8:                  # 가운데에서 0.8초 넘게 멈춤: 0.6초만 남긴다
                cuts.append([round(i * step + 0.5, 3), round(j * step - 0.1, 3)])
            i = j + 1
        build.CUTS.mkdir(exist_ok=True)
        (build.CUTS / f'{cid}.json').write_text(json.dumps(cuts), encoding='utf-8')
        cut = sum(b - a for a, b in cuts)
        print(f'CUTS {cid}: 장면 {dur:.1f}초 → {dur - cut:.1f}초 (+끝 안내 3.8초)  {cuts}')
    elif cmd == 'video':
        mp4 = html.with_suffix('.mp4')
        out = node('video', str(html), str(mp4))
        n = int(re.search(r'(\d+) frames', out).group(1))
        picks = sorted({round(i * (n - 1) / 7) for i in range(8)})
        sheets = ROOT / 'work' / 'sheets'
        sheets.mkdir(parents=True, exist_ok=True)
        sel = '+'.join(f'eq(n,{k})' for k in picks)
        subprocess.run([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(mp4), '-vf',
                        f"select='{sel}',scale=480:384,tile=4x2", '-frames:v', '1', str(sheets / f'{cid}.png')], check=True)
        print(f'장면 모음: work/sheets/{cid}.png  (프레임 {picks})')
    else:
        print(__doc__)


if __name__ == '__main__':
    main()
