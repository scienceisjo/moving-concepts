/* 별과 우주 15쪽 · 찐막 한 장
   여섯 칸이 어두워졌다가 읽는 순서대로 한 칸씩 밝아진다. 밝아지는 칸에서 형광펜 띠가 그어지고 작은 그림이 그려진다.
   글은 구역으로 묶지 않아 처음부터 보인다(어두운 막 아래에서도 읽힌다). */
(function () {
  const X = [19, 251, 487, 725], Y = [118, 325, 542];       // 칸의 경계(카드의 구분선 자리)
  const L0 = 0.55, STEP = 1.3, DIM = 0.42, DONE = 0.13;
  const L = [0, 1, 2, 3, 4, 5].map(i => L0 + STEP * i), ALL = L0 + STEP * 6;
  let S = null;

  Motion.scene({
    id: 's15', duration: 10.2, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const band = o => isPath(o) && o.fill === '#f8c59e' && !o.hasStroke;
      // ── 형광펜 띠: 칸이 밝아질 때 긋는다 [이름, 구역, 칸, 늦추기]
      [['h1', [25, 142, 180, 151], 0, 0.2], ['f1', [25, 179, 240, 205], 0, 0.5],
        ['h2', [261, 142, 372, 151], 1, 0.2], ['f2', [261, 179, 475, 205], 1, 0.5],
        ['h3', [497, 142, 607, 151], 2, 0.2], ['f3', [497, 247, 713, 269], 2, 0.75],
        ['h4', [25, 348, 133, 357], 3, 0.2], ['h5', [261, 348, 353, 357], 4, 0.2], ['h6', [497, 348, 605, 357], 5, 0.2]
      ].forEach(([n, rect, i, d]) => { R(n, rect, { filter: band }); show(n, L[i] + d, 0.45, 'fade'); });

      // ── 작은 그림: 칸이 밝아질 때 그려진다
      const pic = o => isPath(o) && o.fill !== '#f8c59e' && !['#e6e1d8', '#e5e9ec', '#ded7cc', '#be9b8a'].includes(o.stroke);
      // 1칸: 연주 시차
      R('p1nodes', [36, 240, 126, 302], { filter: o => pic(o) && o.w < 13 && o.h < 13 });
      R('p1lines', [40, 246, 122, 297], { filter: o => pic(o) && o.h > 40 });
      R('p1arc', [66, 263, 96, 272], { filter: pic });
      show('p1nodes', L[0] + 0.25, 0.25, 'fade'); show('p1lines', L[0] + 0.4, 0.45, 'draw'); show('p1arc', L[0] + 0.85, 0.2, 'draw');
      // 3칸: 별의 색(청색 → 적색) 동그라미 일곱 개가 차례로
      for (let k = 0; k < 7; k++) { R('dot' + k, [504 + 31 * k, 275, 520 + 31 * k, 291], { filter: pic }); show('dot' + k, L[2] + 0.4 + 0.085 * k, 0.14, 'fade'); }
      // 4칸: 옆에서 본 우리은하와 지름 화살표
      R('gal', [30, 384, 238, 411], { filter: pic }); R('galArrow', [30, 414, 238, 420], { filter: pic });
      show('gal', L[3] + 0.3, 0.4, 'fade'); show('galArrow', L[3] + 0.55, 0.4, 'draw');
      // 6칸: 풍선 모형(작은 풍선 → 화살표 → 큰 풍선)
      R('bal1', [510, 384, 534, 413], { filter: pic }); R('balArrow', [536, 393, 551, 399], { filter: pic }); R('bal2', [553, 379, 587, 418], { filter: pic });
      show('bal1', L[5] + 0.3, 0.25, 'fade'); show('balArrow', L[5] + 0.5, 0.25, 'draw'); show('bal2', L[5] + 0.72, 0.3, 'fade');

      // ── 어두운 막(칸마다 한 장)과 밝은 칸의 테두리
      S = { tile: [], frame: [] };
      const cp = M.el('clipPath', { id: 's15clip' });
      M.el('rect', { x: X[0], y: Y[0], width: X[3] - X[0], height: Y[2] - Y[0], rx: 7 }, cp);
      const g = M.el('g', { 'clip-path': 'url(#s15clip)', 'shape-rendering': 'crispEdges' });
      for (let i = 0; i < 6; i++) {
        const c = i % 3, r = Math.floor(i / 3);
        S.tile.push(M.el('rect', { x: X[c], y: Y[r], width: X[c + 1] - X[c], height: Y[r + 1] - Y[r], fill: '#233c59' }, g));
        S.frame.push(M.el('rect', { x: X[c] + 3.2, y: Y[r] + 3.2, width: X[c + 1] - X[c] - 6.4, height: Y[r + 1] - Y[r] - 6.4, rx: 6, fill: 'none', stroke: '#f8c59e', 'stroke-width': 2.6 }));
      }
      M.camera([{ t: 0, v: M.FULL }]);
    },

    frame(M, t) {
      const { prog, ease } = M;
      const d0 = prog(t, 0.05, 0.4, ease.io), fin = prog(t, ALL, 0.45, ease.io);
      for (let i = 0; i < 6; i++) {
        const lit = prog(t, L[i], 0.35, ease.io), re = i < 5 ? prog(t, L[i + 1], 0.35, ease.io) : 0;
        S.tile[i].style.opacity = (d0 * (DIM * (1 - lit) + DONE * re) * (1 - fin)).toFixed(4);
        S.frame[i].style.opacity = (lit * (1 - re) * (1 - fin)).toFixed(4);
      }
    }
  });
})();
