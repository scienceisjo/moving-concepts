"""애니메이션 단권화 총정리본(옛 이름 「움직이는 개념」) — 모아 보기 사이트 만들기.

  python src/site.py            out/ 의 카드 HTML 을 모아 SITE 폴더에 index.html · cards/ · thumbs/ 를 쓴다
  python src/site.py --check    카드 HTML 이 다 있는지만 본다

카드 HTML(out/*.html)은 make.py 가 만든다. 장면이 없는 카드는 목록에서 빠지고 이름을 알려 준다.
Handy Note(https://scienceisjo.github.io/note-check/)는 ?u=단원&c=중단원 으로 그 범위가 골라진 채 열린다.
"""
import base64
import datetime
import io
import json
import re
import shutil
import sys
from pathlib import Path

import fitz
from fontTools import subset
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build  # noqa: E402

ROOT = build.ROOT
SITE = ROOT.parent if ROOT.name == '_motion' else ROOT.parent / 'repos' / 'moving-concepts'   # 저장소 안의 _motion 에서 돌려도 맞는 자리에 쓴다
HANDY = 'https://scienceisjo.github.io/note-check/'
BASE_URL = 'https://scienceisjo.github.io/moving-concepts/'

# 단원: 보여 줄 순서대로. handy = Handy Note 단원 id(없으면 그 단원 문제가 Handy Note 에 없다)
# groups: (중단원 이름, Handy Note 중단원 id 또는 'all' 또는 None, 카드 번호들)
UNITS = [
    dict(key='e', roman='Ⅶ', name='전기와 자기', handy='elec', ink='#3f7a62', band='#b0e98d', cover='e01', groups=[
        ('전기의 발생', 'c1', [2, 3, 4]),
        ('전기의 이용', 'c2', [5, 6, 7, 8, 9, 10]),
        ('전류의 자기 작용', 'c3', [11, 12, 13, 14, 15]),
    ]),
    dict(key='s', roman='Ⅷ', name='별과 우주', handy='star', ink='#8e4c48', band='#f8c59e', cover='s01', groups=[
        ('별까지의 거리', 's1', [2, 3]),
        ('별의 특성', 's2', [4, 5, 6, 7]),
        ('우리은하와 구성 천체', 's3', [8, 9, 10]),
        ('우주 팽창과 우주 탐사', 's4', [11, 12, 13, 14]),
        ('단원 한 장 정리', 'all', [15]),
    ]),
    dict(key='p', roman='Ⅴ', name='식물과 에너지', handy=None, ink='#285d46', band='#d6e9c6', cover='p01', groups=[
        ('식물과 에너지', None, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
    ]),
    dict(key='a', roman='Ⅵ', name='동물과 에너지', handy='anim', ink='#894833', band='#f6d4c3', cover='a01', groups=[
        ('소화', 'a1', [2, 3, 4, 5, 6, 7, 8]),          # 2026-11-30 새 판 20장
        ('순환', 'a2', [9, 10, 11, 12]),
        ('호흡', 'a3', [13, 14, 15]),
        ('배설과 세포호흡', 'a4', [16, 17, 18, 19]),
        ('단원 한 장 정리', 'all', [20]),
    ]),
]


def ready_set():
    f = ROOT / 'src' / 'ready.txt'
    words = [w for line in f.read_text(encoding='utf-8').splitlines() if not line.startswith('#') for w in line.split()] if f.exists() else ['e', 's']
    return lambda cid: cid in words or cid[0] in words


def card_title(cid: str) -> str:
    """카드 PDF 위쪽에서 가장 큰 글줄(번호 칸 제외)을 제목으로 쓴다. 표지는 단원 이름."""
    if int(cid[1:]) == 1:
        return '단원 표지'
    lines = build.card_lines(build.open_page(cid))
    top = [l for l in lines if l['y0'] < 110 and not re.fullmatch(r'[\d\s/]+', l['text'].strip())]
    return max(top, key=lambda l: l['size'])['text'].strip() if top else build.TITLES[cid]


def handy_url(u: dict, c):
    if not u['handy'] or not c:
        return None
    return f"{HANDY}?u={u['handy']}&c={c}"


def font_b64(text: str) -> str:
    chars = set(text) | {chr(c) for c in range(32, 127)} | set('·→←ⅤⅥⅦⅧ')
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    font = subset.load_font(str(build.FONT), opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=''.join(sorted(chars)))
    sub.subset(font)
    buf = io.BytesIO()
    subset.save_font(font, buf, opts)
    return base64.b64encode(buf.getvalue()).decode('ascii')


def thumb(cid: str, dst: Path):
    page = build.open_page(cid)
    z = 560 / page.rect.width
    pix = page.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False)
    Image.frombytes('RGB', (pix.width, pix.height), pix.samples).save(dst, 'JPEG', quality=80, optimize=True, progressive=True)


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    check = '--check' in sys.argv
    units, missing = [], []
    for u in UNITS:
        total = len([c for c in build.TITLES if c[0] == u['key']])
        ok = ready_set()
        have = lambda n: ok(f"{u['key']}{n:02d}") and (ROOT / 'out' / (build.info(f"{u['key']}{n:02d}")[3] + '.html')).exists()
        groups = []
        for name, c, nums in u['groups']:
            cards = []
            for n in nums:
                cid = f"{u['key']}{n:02d}"
                if not have(n):
                    missing.append(cid)
                    continue
                # 목록 번호는 카드에 가장 크게 찍힌 번호를 따른다(전기·별은 표지를 빼고 센 번호 칸, 생물은 쪽 번호)
                cards.append(dict(id=cid, no=n, label=f'{n - 1:02d}' if u['key'] in 'es' else f'{n:02d}', title=card_title(cid)))
            if cards:
                groups.append(dict(name=name, handy=handy_url(u, c), cards=cards))
        cover = u['cover'] if have(1) else None
        if not have(1):
            missing.append(u['cover'])
        if not groups and not cover:
            continue                                        # 올릴 카드가 하나도 없는 단원은 단추도 만들지 않는다
        units.append(dict(key=u['key'], roman=u['roman'], name=u['name'], ink=u['ink'], band=u['band'], total=total,
                          cover=cover, handyAll=handy_url(u, 'all'), groups=groups))
    print('빠진 카드(검수 전이거나 HTML 없음):', ' '.join(missing) or '없음')
    if check:
        return
    shown = [c['id'] for u in units for g in u['groups'] for c in g['cards']] + [u['cover'] for u in units if u['cover']]

    (SITE / 'cards').mkdir(parents=True, exist_ok=True)
    (SITE / 'thumbs').mkdir(parents=True, exist_ok=True)
    for cid in shown:
        shutil.copyfile(ROOT / 'out' / (build.info(cid)[3] + '.html'), SITE / 'cards' / f'{cid}.html')
        t = SITE / 'thumbs' / f'{cid}.jpg'
        if not t.exists() or t.stat().st_mtime < build.info(cid)[0].stat().st_mtime:
            thumb(cid, t)
    for old in list((SITE / 'cards').glob('*.html')) + list((SITE / 'thumbs').glob('*.jpg')):   # 목록에서 빠진 카드의 옛 파일은 지운다
        if old.stem not in shown:
            old.unlink()
    # 만드는 도구(장면 스크립트·틀·안내서)도 저장소에 같이 둔다. 밑줄 폴더는 GitHub Pages 가 내보내지 않는다.
    src_dst = SITE / '_motion'
    if src_dst.exists():
        shutil.rmtree(src_dst)
    shutil.copytree(ROOT / 'src', src_dst / 'src', ignore=shutil.ignore_patterns('__pycache__', 'cuts'))
    shutil.copytree(ROOT / 'src' / 'cuts', src_dst / 'src' / 'cuts')
    shutil.copytree(ROOT / 'scenes', src_dst / 'scenes')
    shutil.copyfile(ROOT / 'GUIDE.md', src_dst / 'GUIDE.md')
    # 새로 그린 카드(동물과 에너지 새 판)의 몸통 SVG·설계서·카드 PDF. 미리보기 PNG·중간 파일·묶음 PDF 는 빼고 둔다.
    if (ROOT / 'deck').exists():
        shutil.copytree(ROOT / 'deck', src_dst / 'deck', ignore=shutil.ignore_patterns('png', 'build', '*장.pdf'))

    tpl = (ROOT / 'src' / 'site_template.html').read_text(encoding='utf-8')
    data = json.dumps(dict(units=units, handy=HANDY), ensure_ascii=False)
    today = datetime.date.today().isoformat()
    text = tpl + data
    html = (tpl.replace('{{DATA}}', data).replace('{{TODAY}}', today).replace('{{BASE}}', BASE_URL)
            .replace('{{FONT}}', font_b64(text)))
    (SITE / 'index.html').write_text(html, encoding='utf-8')
    size = sum(f.stat().st_size for f in SITE.rglob('*') if f.is_file() and '.git' not in f.parts)
    print(f'카드 {len(shown)}장 → {SITE}  (index.html {len(html) // 1024} KB, 전체 {size / 1048576:.1f} MB)')


if __name__ == '__main__':
    main()
