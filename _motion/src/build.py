"""카드 PDF 한 쪽 + 장면 스크립트 -> 혼자 열리는 HTML 한 파일.

쓰는 법:  python src/build.py e15        (보통은 make.py 가 대신 부른다)
카드 id 는 단원 글자(e=전기와 자기, s=별과 우주) + 쪽 번호 두 자리.
"""
import base64
import io
import json
import logging
import re
import sys
from pathlib import Path

import fitz  # PyMuPDF
from fontTools import subset

logging.getLogger('fontTools').setLevel(logging.ERROR)

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
SCENES = ROOT / 'scenes'
OUT = ROOT / 'out'

PDF_DIR = Path(r'C:\Users\user\Documents\Codex\2026-10-14\new-chat\outputs')
FONT = Path(r'C:\Users\user\Documents\Codex\2026-10-14\new-chat\work\fonts\NanumBaReunHiPi-main\NanumBaReunHiPi.ttf')
END_NOTE = '잠깐 멈추고 전체 내용을 읽어 보세요'
CUTS = SRC / 'cuts'   # 카드마다 <id>.json: 화면이 멈춰 있어 건너뛸 구간(make.py scan 이 만든다)
BIO_PDF = Path('C:/Users/user/Documents/Codex/2026-11-26/new-chat/outputs/생물_복습자료_단원별/인스타_카드_26장.pdf')
# 단원 글자: (PDF, 파일 이름 앞말, 그 단원 1번 카드 앞에 PDF 몇 쪽이 있는지)
PDFS = {'e': (PDF_DIR / '전기와자기_인스타_가로형15장_새디자인.pdf', '전기와자기', 0),
        's': (PDF_DIR / '별과우주_인스타_가로형15장_흰모눈_최종수정.pdf', '별과우주', 0),
        'p': (BIO_PDF, '식물과에너지', 0),     # 26장 판 1~11쪽
        'a': (ROOT / 'deck' / 'animal' / 'pdf', '동물과에너지', 0)}   # 2026-11-30 새 판 20장: 카드마다 PDF 한 장(src/card.py 가 만든다)

TITLES = {
    'e01': '표지', 'e02': '전하 · 전기력 · 마찰 전기', 'e03': '정전기 유도 (+)와 (-)를 나란히', 'e04': '붙여 놓은 두 금속 구의 정전기 유도',
    'e05': '전류 · 전압 · 저항, 세 개념 연결하기', 'e06': '물 흐름 모형과 저항을 정하는 요인', 'e07': '옴의 법칙 조건을 먼저 보고 그래프 읽기',
    'e08': '저항의 직렬·병렬연결을 한눈에 비교', 'e09': '전기 에너지의 전환과 소비 전력', 'e10': '전력량과 에너지 효율 전기를 알뜰하게',
    'e11': '자기력과 자석 주위의 자기장', 'e12': '오른손 규칙 전류에 의한 자기장의 방향', 'e13': '코일의 자기장과 전자석',
    'e14': '코일이 받는 힘과 오른손바닥 규칙', 'e15': '전동기는 회전, 스피커는 진동',
    's01': '표지', 's02': '관측 위치가 달라지면, 시차가 생긴다', 's03': '연주 시차는 전체 각의 절반!', 's04': '별까지의 거리와 보이는 밝기',
    's05': '등급 숫자가 작을수록 밝다!', 's06': '겉보기·절대 등급 비교로 판단하는 별까지의 거리', 's07': '별의 색으로 표면 온도를 읽는다',
    's08': '우리은하 안에서 바라본 은하수', 's09': '성운 세 종류, 빛의 경로로 구별!', 's10': '산개 성단 vs 구상 성단',
    's11': '우주는 팽창한다', 's12': '대폭발에서 지금의 우주까지', 's13': '우주는 무엇으로 탐사할까', 's14': '탐사의 성과가 우리 생활로!',
    's15': '별과 우주, 찐막 한 장!',
    'p01': '식물과 에너지', 'p02': '잎의 구조와 기능', 'p03': '광합성의 원료와 산물', 'p04': '광합성과 기체 농도', 'p05': '잎의 녹말 검출',
    'p06': '빛의 세기와 광합성 실험', 'p07': '광합성량과 환경요인', 'p08': '광합성과 호흡', 'p09': '낮과 밤의 기체 출입',
    'p10': '광합성산물의 이동·저장과 이용', 'p11': '빛이 닿지 않는 뿌리의 에너지',
    'a01': '동물과 에너지', 'a02': '여섯 가지 영양소', 'a03': '영양소 검출 반응', 'a04': '소화와 소화계', 'a05': '소화효소의 특징',
    'a06': '소화 과정 한눈에', 'a07': '침의 소화 작용', 'a08': '영양소의 흡수', 'a09': '심장의 구조', 'a10': '혈관',
    'a11': '혈액', 'a12': '혈액 순환', 'a13': '호흡계', 'a14': '호흡운동', 'a15': '기체 교환',
    'a16': '노폐물과 배설계', 'a17': '콩팥단위와 오줌 생성', 'a18': '혈액과 오줌 비교', 'a19': '세포호흡과 기관계', 'a20': '동물과 에너지, 찐막 한 장',
}


def info(cid: str):
    pdf, unit, offset = PDFS[cid[0]]
    n = int(cid[1:])
    if pdf.is_dir():                                   # 카드마다 PDF 한 장(동물과 에너지 새 판)
        return pdf / f'{cid}.pdf', 1, TITLES[cid], f'{unit}_{n:02d}_{TITLES[cid]}'
    return pdf, n + offset, TITLES[cid], f'{unit}_{n:02d}_{TITLES[cid]}'


def open_page(cid: str):
    pdf, page_no, _, _ = info(cid)
    return fitz.open(pdf)[page_no - 1]


def card_svg(page) -> str:
    svg = page.get_svg_image(text_as_path=True)   # 경로 자릿수를 줄이면 글자 모양이 뭉개진다(2026-11-30 확인). 그대로 둔다.
    start = svg.index('>', svg.index('<svg')) + 1
    return svg[start:svg.rindex('</svg>')].strip()


def card_lines(page):
    out, seen = [], set()
    for b in page.get_text('dict')['blocks']:
        for ln in b.get('lines', []):
            text = ''.join(s['text'] for s in ln['spans'])
            x0, y0, x1, y1 = ln['bbox']
            key = (round(x0), round(y0), text)
            if not text.strip() or key in seen:
                continue
            seen.add(key)
            out.append({'x0': round(x0, 1), 'y0': round(y0, 1), 'x1': round(x1, 1), 'y1': round(y1, 1),
                        'text': text, 'color': '#%06x' % ln['spans'][0]['color'], 'size': round(ln['spans'][0]['size'], 1)})
    return out


def font_subset(text: str) -> str:
    chars = set(text) | {chr(c) for c in range(32, 127)} | set('×÷→←↑↓·−″′°²³∝≈Ω')
    opts = subset.Options()
    opts.layout_features = ['*']
    opts.notdef_outline = True
    font = subset.load_font(str(FONT), opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=''.join(sorted(chars)))
    sub.subset(font)
    buf = io.BytesIO()
    subset.save_font(font, buf, opts)
    return base64.b64encode(buf.getvalue()).decode('ascii')


def build(cid: str) -> Path:
    _, _, title, name = info(cid)
    page = open_page(cid)
    scene = (SCENES / f'{cid}.js').read_text(encoding='utf-8')
    css_file = SCENES / f'{cid}.css'
    css = css_file.read_text(encoding='utf-8') if css_file.exists() else ''
    html = (SRC / 'template.html').read_text(encoding='utf-8')
    parts = {
        'TITLE': title,
        'FONT': font_subset(''.join(ch for ch in scene if ord(ch) > 127) + title + END_NOTE),
        'CSS': css,
        'VB': f'0 0 {page.rect.width:.3f} {page.rect.height:.3f}',
        'CARDJSON': json.dumps({'id': cid, 'w': round(page.rect.width, 3), 'h': round(page.rect.height, 3), 'lines': card_lines(page), 'endNote': END_NOTE,
                                'cuts': json.loads((CUTS / f'{cid}.json').read_text(encoding='utf-8')) if (CUTS / f'{cid}.json').exists() else []}, ensure_ascii=False),
        'CARD': card_svg(page),
        'RUNTIME': (SRC / 'runtime.js').read_text(encoding='utf-8'),
        'SCENE': scene,
    }
    html = re.sub(r'\{\{(\w+)\}\}', lambda m: parts[m.group(1)], html)
    OUT.mkdir(exist_ok=True)
    target = OUT / f'{name}.html'
    target.write_text(html, encoding='utf-8')
    return target


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    for cid in sys.argv[1:]:
        p = build(cid)
        print(cid, '->', p.name, f'{p.stat().st_size / 1024:.0f} KB')
