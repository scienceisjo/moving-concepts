"""손글씨 개념 카드(900×720) 만들기 — 동물과 에너지 새 판.

  python src/card.py a09          deck/animal/a09.svg(몸통) → 틀을 입혀 PDF·PNG 로. 글 넘침·겹침·작은 글씨를 점검해 알려 준다
  python src/card.py a01 a02 ...  여러 장
  python src/card.py all          deck/animal/a*.svg 전부
  python src/card.py deck         pdf/a01~a20 을 한 묶음 PDF 로(인쇄·Handy Note 단권화용)

카드 몸통 파일 쓰는 법은 deck/STYLE.md. 머리말·제목·모눈·결론 상자·바닥글은 이 파일이 붙인다(카드마다 똑같게).
결과: deck/animal/pdf/aNN.pdf(움직임 틀이 읽는 원본) · deck/animal/png/aNN.png(1350×1080 미리보기) · deck/animal/build/aNN.svg(틀을 입힌 SVG)
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import fitz

ROOT = Path(__file__).resolve().parent.parent
DECK = ROOT / 'deck' / 'animal'
FONT = Path(r'C:\Users\user\Documents\Codex\2026-10-14\new-chat\work\fonts\NanumBaReunHiPi-main\NanumBaReunHiPi.ttf')
TOTAL = 20
UNIT_LINE = '중2 과학   /   Ⅵ   동물과 에너지'
MOTTO = '과학은 세상을 보는 또 다른 눈입니다.  -ㅅㅈ쌤-'

FRAME_HEAD = '''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 900 720" width="900" height="720" font-family="Hand, Malgun Gothic, sans-serif">
<defs><pattern id="bioGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="#e2e9e5" stroke-width=".95"/></pattern></defs>
<rect x="0" y="0" width="900" height="720" fill="#fff"/>
<rect x="22" y="126" width="855" height="{grid_h}" fill="url(#bioGrid)"/>
<line x1="27" y1="128" x2="27" y2="{line_y2}" stroke="#f4d9c6" stroke-width="2" stroke-linecap="round"/>
<text x="43" y="45" font-size="23" fill="#894833">{unit}</text>
<text x="853" y="45" font-size="21" fill="#894833" text-anchor="end">{no} / {total}</text>
<text x="42" y="105" font-size="{title_size}" fill="#243b45" font-weight="700">{title}</text>
<line x1="43" y1="118" x2="854" y2="118" stroke="#894833" stroke-width="1.35" stroke-linecap="round"/>
'''
FRAME_CONCL = '''<rect x="40" y="577" width="820" height="61" rx="5" fill="#f4d9c6"/>
<text x="61" y="{cy}" font-size="{csize}" fill="#203b39" font-weight="700">{conclusion}</text>
'''
FRAME_FOOT = '''<line x1="40" y1="660" x2="860" y2="660" stroke="#cad6d0" stroke-width="1" stroke-linecap="round"/>
<text x="42" y="695" font-size="22" fill="#344a48">@science_is_jo</text>
<text x="856" y="693" font-size="20" fill="#894833" text-anchor="end">{motto}</text>
</svg>
'''

WRAP = '''<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
@font-face{{font-family:"Hand";src:url("{font}") format("truetype")}}
@page{{size:900px 720px;margin:0}}
html,body{{margin:0;padding:0;background:#fff}}
svg{{display:block;width:1350px;height:1080px}}
@media print{{svg{{width:900px;height:720px}}}}
</style></head><body>
{svg}
<script>window.__ready = document.fonts.load('40px Hand', '가나다').then(() => document.fonts.ready).then(() => 'ok', e => 'ERR ' + e);</script>
</body></html>'''


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def compose(cid: str) -> str:
    src = (DECK / f'{cid}.svg').read_text(encoding='utf-8')
    m = re.search(r'<svg\b([^>]*)>(.*)</svg>', src, flags=re.S)
    if not m:
        raise SystemExit(f'{cid}.svg: <svg ...> ... </svg> 꼴이 아니다')
    attrs, body = m.group(1), m.group(2)
    get = lambda k: (re.search(k + r'="([^"]*)"', attrs) or [None, ''])[1]
    title, concl = get('data-title'), get('data-conclusion')
    if not title:
        raise SystemExit(f'{cid}.svg: data-title 이 없다')
    no = cid[1:]
    tsize = 48 if len(title) <= 20 else max(36, int(48 * 20 / len(title)))
    head = FRAME_HEAD.format(grid_h=520 if concl else 520, line_y2=645, unit=UNIT_LINE, no=no, total=TOTAL,
                             title=esc(title), title_size=tsize)
    out = head + '<g id="body">\n' + body.strip() + '\n</g>\n'
    if concl:
        csize = 32 if len(concl) <= 28 else (28 if len(concl) <= 33 else (25 if len(concl) <= 38 else 22))
        out += FRAME_CONCL.format(cy=617 if csize >= 28 else 615, csize=csize, conclusion=esc(concl))
    out += FRAME_FOOT.format(motto=MOTTO)
    return out


def node(*args):
    tmp = ROOT / 'work' / 'tmp'
    tmp.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(['node', str(ROOT / 'src' / 'capture.mjs'), *args], env=dict(os.environ, CAP_TMP=str(tmp)),
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode != 0:
        print(r.stdout[-1500:], r.stderr[-2500:])
        raise SystemExit('캡처 실패')


def check(cid: str, pdf: Path):
    """글줄을 PDF 에서 읽어 넘침·겹침·작은 글씨를 찾는다(좌표는 카드 px)."""
    page = fitz.open(pdf)[0]
    k = 900 / page.rect.width
    lines, small = [], []
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            t = ''.join(s['text'] for s in l['spans']).strip()
            if not t:
                continue
            x0, y0, x1, y1 = (v * k for v in l['bbox'])
            lines.append((x0, y0, x1, y1, t))
            for s in l['spans']:
                if s['text'].strip() and s['size'] * k < 17.5:
                    small.append(f"{s['size'] * k:.0f}px「{s['text'].strip()[:20]}」")
    # 같은 자리 두 겹(굵은 글씨)은 하나로
    uniq = []
    for L in lines:
        if not any(abs(L[0] - u[0]) < 2 and abs(L[1] - u[1]) < 2 and L[4] == u[4] for u in uniq):
            uniq.append(L)
    issues = []
    for x0, y0, x1, y1, t in uniq:
        if x0 < 30 or x1 > 870 or y0 < 8 or y1 > 712:
            issues.append(f'카드 밖으로 나감: 「{t[:24]}」 ({x0:.0f},{y0:.0f})-({x1:.0f},{y1:.0f})')
    body = [u for u in uniq if 125 < u[1] < 570]
    concl = any(126 < u[1] and u[3] < 642 and u[1] > 575 for u in uniq)
    for x0, y0, x1, y1, t in body:
        if y1 > 571 and concl:
            issues.append(f'결론 상자에 걸침: 「{t[:24]}」 y={y1:.0f}')
    for i in range(len(uniq)):
        for j in range(i + 1, len(uniq)):
            a, b = uniq[i], uniq[j]
            ox = min(a[2], b[2]) - max(a[0], b[0])
            oy = min(a[3], b[3]) - max(a[1], b[1])
            if ox > 3 and oy > 4:
                area = ox * oy
                small_area = min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))
                if area > 0.12 * small_area:
                    issues.append(f'글줄 겹침: 「{a[4][:18]}」 ↔ 「{b[4][:18]}」')
    if small:
        issues.append('18px 보다 작은 글씨: ' + ', '.join(small[:8]) + (' …' if len(small) > 8 else ''))
    return issues, len(uniq)


def make(cid: str):
    for d in ('build', 'pdf', 'png'):
        (DECK / d).mkdir(parents=True, exist_ok=True)
    svg = compose(cid)
    (DECK / 'build' / f'{cid}.svg').write_text(svg, encoding='utf-8')
    html = DECK / 'build' / f'{cid}.html'
    html.write_text(WRAP.format(font=FONT.as_uri(), svg=svg), encoding='utf-8')
    pdf, png = DECK / 'pdf' / f'{cid}.pdf', DECK / 'png' / f'{cid}.png'
    node('pdf', str(html), str(pdf), str(png))
    issues, n = check(cid, pdf)
    print(f'{cid}: 글줄 {n}개 → {pdf.relative_to(ROOT)} · 미리보기 {png.relative_to(ROOT)}')
    for s in issues:
        print('   !', s)
    if not issues:
        print('   점검: 넘침·겹침·작은 글씨 없음')


def deck():
    """20장을 한 HTML 에 이어 붙여 크롬으로 한 번에 인쇄한다.
    카드 PDF 를 이어 붙이면 장마다 글꼴이 따로 들어가 8 MB 가 넘는다(2026-11-30). 한 번에 찍으면 글꼴이 한 벌만 들어간다."""
    svgs, missing = [], []
    for i in range(1, TOTAL + 1):
        p = DECK / 'build' / f'a{i:02d}.svg'
        if not p.exists():
            missing.append(p.name)
            continue
        svgs.append(p.read_text(encoding='utf-8'))
    if missing:
        print('없음:', ' '.join(missing))
    html = DECK / 'build' / 'deck.html'
    body = '\n'.join(f'<div class="pg">{s}</div>' for s in svgs)
    page = WRAP.format(font=FONT.as_uri(), svg=body).replace(
        '@media print{', '.pg{break-after:page;page-break-after:always}.pg:last-child{break-after:auto;page-break-after:auto}\n@media print{')
    html.write_text(page, encoding='utf-8')
    dst = DECK / f'동물과에너지_카드_{len(svgs)}장.pdf'
    raw = DECK / 'build' / 'deck_raw.pdf'
    node('pdf', str(html), str(raw))
    # 같은 객체를 합치고 객체 묶음으로 저장하면 조금 더 준다(2.6 → 2.3 MB). 굵은 글씨는 크롬이 Type3 그림 글꼴로 넣어서 이보다 줄이기 어렵다
    # (굵은 글씨를 획으로 바꿔 찍어 보았더니 크롬이 1분 넘게 멈췄다).
    doc = fitz.open(raw)
    doc.save(dst, garbage=4, deflate=True, deflate_fonts=True, clean=True, use_objstms=1)
    print(dst.name, doc.page_count, '쪽', f'{dst.stat().st_size // 1024} KB')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    args = sys.argv[1:]
    if not args:
        print(__doc__)
    elif args == ['deck']:
        deck()
    else:
        ids = sorted(p.stem for p in DECK.glob('a[0-9][0-9].svg')) if args == ['all'] else args
        for cid in ids:
            make(cid)
