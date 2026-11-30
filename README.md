# 애니메이션 단권화 총정리본 · 중2 과학

그림이 움직이는 중2 과학 개념 카드 모음입니다. 카드를 보고 나면 [Handy Note](https://scienceisjo.github.io/note-check/)에서 그 범위 문제를 바로 풀 수 있습니다.

- 페이지: https://scienceisjo.github.io/moving-concepts/
- 카드 하나로 바로 가기: 주소 끝에 `#e05` 처럼 카드 id 를 붙입니다(`e` 전기와 자기, `s` 별과 우주, `p` 식물과 에너지, `a` 동물과 에너지).
- 단원을 골라 열기: `?unit=s`

카드 그림은 선생님의 손글씨 개념 카드(PDF)를 그대로 옮겨 그 위에서 움직입니다. 글은 움직이지 않고 그림만 움직입니다.

## 고치거나 더하는 법

만드는 도구는 `_motion/` 에 있습니다(사이트에는 나가지 않습니다). 안내서는 `_motion/GUIDE.md`.

```
python _motion/src/make.py e05 shots 0,2,5     # 장면 확인
python _motion/src/make.py e05 scan            # 멈춰 있는 구간 찾기
python _motion/src/make.py e05 video           # 무음 MP4
python _motion/src/site.py                     # 이 사이트(index.html · cards · thumbs) 다시 만들기
```

글꼴: 네이버 나눔손글씨 바른히피.
