"""과학 119 — 중1 · 중2 과학 복습 허브 만들기.

  python src/hub.py      ../repos/sci119/ 에 index.html 과 pdf/ 를 쓴다

단원마다 보기(애니메이션 단권화 총정리본) → 풀기(Handy Note) → 채우기(빈칸 학습실) → 손글씨 단권화 PDF 로 잇는다.
없는 것은 칸을 만들지 않는다(식물과 에너지는 Handy Note·빈칸 학습실이 없다).
학년(grade)마다 묶어 중1 → 중2 차례로 보여 준다. 애니메이션 단권화 총정리본(site.py)에 없는 단원은 meta 에 이름 · 색을 적는다.
"""
import datetime
import json
import re
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build  # noqa: E402
import importlib.util  # noqa: E402
# 애니메이션 단권화 총정리본 사이트(src/site.py)의 단원 정보·글꼴 자르기를 같이 쓴다. 이름이 파이썬 기본 모듈 site 와 같아 경로로 불러온다.
_spec = importlib.util.spec_from_file_location('mc_site', Path(__file__).resolve().parent / 'site.py')
mc = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(mc)

ROOT = build.ROOT
HUB = ROOT.parent / 'repos' / 'sci119'
NOTE_CHECK = ROOT.parent / 'repos' / 'note-check'          # Handy Note 저장소 사본(문제 수 세기)
GH = 'https://scienceisjo.github.io/'
PLANT_PDF = Path('C:/Users/user/Documents/Codex/2026-11-26/new-chat/outputs/생물_복습자료_단원별/Ⅴ_식물과_에너지_손글씨_단권화.pdf')

# 학년 · 교과서 차례대로. handy = Handy Note 단원 id, recall = 빈칸 학습실 경로, pdf = 손글씨 단권화, grade = 학년(없으면 2)
UNITS = [
    dict(key='t', grade=1, handy='solar', recall=None, pdf=GH + 'note-check/notes/solar.pdf',
         extra=[dict(k='보기', name='태양계 3D 올인원 - 개념복습!', sub='3D로 돌려 보며 복습 · 개념 확인 72문제 · OX 40문제',
                     href=GH + 'solar-system/10-3d-lab.html')],   # 2026-11-30 다른 갈래가 sci119 index.html 에 바로 넣은 것(c80a5eb)을 생성기로 옮김. 이름은 2026-12-02 「개념복습!」으로(0630527)
         meta=dict(roman='Ⅶ', name='태양계', ink='#2f5d8a', band='#cfe0f1')),   # 2026-11-30 중1 태양계(Handy Note 180문제, 애니메이션 단권화 총정리본 카드는 아직 없음)
    dict(key='p', handy=None, recall=None, pdf='pdf/plant.pdf'),
    dict(key='a', handy='anim', recall=None, pdf=GH + 'note-check/notes/animal.pdf'),
    dict(key='e', handy='elec', recall=GH + 'recall/#/electric', pdf=GH + 'note-check/notes/electric.pdf'),
    dict(key='s', handy='star', recall=GH + 'recall/#/stars', pdf=GH + 'note-check/notes/stars.pdf'),
]


def handy_counts():
    """Handy Note 단원 파일에서 문제 줄(정답|오답 이 있는 줄)을 센다."""
    out = {}
    for f in sorted((NOTE_CHECK / 'src' / 'units').glob('*.js')):
        s = f.read_text(encoding='utf-8')
        uid = re.search(r"UNITS\.push\(\{\s*id:\s*'(\w+)'", s)
        if uid:
            out[uid.group(1)] = len(re.findall(r"^\s*\['[^'\n]*\{[^}]*\|[^}]*\}", s, flags=re.M))
    return out


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    meta = {u['key']: u for u in mc.UNITS}
    ok = mc.ready_set()
    counts = handy_counts()
    units = []
    for u in UNITS:
        m = u.get('meta') or meta[u['key']]
        cards = len([c for c in build.TITLES if c[0] == u['key'] and ok(c)]) if u['key'] in meta else 0
        steps = list(u.get('extra', []))                    # 단원마다 따로 붙는 단추(태양계 3D 등)가 맨 앞
        if cards:
            steps.append(dict(k='보기', name='애니메이션 단권화 총정리본', sub=f'그림이 움직이는 카드 {cards}장', href=f"{GH}moving-concepts/?unit={u['key']}"))
        if u['handy']:
            n = counts.get(u['handy'])
            steps.append(dict(k='풀기', name='Handy Note', sub=f'틀린 설명 고르기 · OX퀴즈' + (f' · {n}문제' if n else ''), href=f"{GH}note-check/?u={u['handy']}&c=all"))
        if u['recall']:
            steps.append(dict(k='채우기', name='빈칸 학습실', sub='손글씨 노트의 빈칸 채우기 · 상중하', href=u['recall']))
        units.append(dict(grade=u.get('grade', 2), roman=m['roman'], name=m['name'], ink=m['ink'], band=m['band'], steps=steps, pdf=u['pdf']))

    HUB.mkdir(parents=True, exist_ok=True)
    (HUB / 'pdf').mkdir(exist_ok=True)
    if PLANT_PDF.exists():
        shutil.copyfile(PLANT_PDF, HUB / 'pdf' / 'plant.pdf')
    tpl = (ROOT / 'src' / 'hub_template.html').read_text(encoding='utf-8')
    data = json.dumps(dict(units=units), ensure_ascii=False)
    html = (tpl.replace('{{DATA}}', data).replace('{{TODAY}}', datetime.date.today().isoformat())
            .replace('{{BASE}}', GH + 'sci119/').replace('{{FONT}}', mc.font_b64(tpl + data)))
    (HUB / 'index.html').write_text(html, encoding='utf-8')
    print('과학 119 →', HUB, f'(index.html {len(html) // 1024} KB)')
    for u in units:
        print('  중%d' % u['grade'], u['roman'], u['name'], '·', ' / '.join(s['k'] for s in u['steps']), '· PDF')


if __name__ == '__main__':
    main()
