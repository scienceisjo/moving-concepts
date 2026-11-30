/* 동물과 에너지 20쪽 · 찐막 한 장 (2026-11-30 새 카드, 별과 우주 15쪽 방식)
   여섯 칸이 어두워졌다가 읽는 순서대로 한 칸씩 밝아진다. 밝아지는 칸에서 형광 띠가 그어지고 작은 그림이 마저 그려진다.
   1 시험관 색이 차례로 든다 · 2 사슬 → 포도당 화살표와 낱알 · 3 융털의 모세혈관·암죽관 · 4 심장의 혈관
   5 숨관가지 · 6 마이토콘드리아 속 주름. 글은 구역으로 묶지 않아 처음부터 보인다(어두운 막 아래에서도 읽힌다). */
(function () {
  const X = [34, 237, 441, 645], Y = [100, 291, 482];        // 칸의 경계(pt, 카드의 구분선 자리)
  const L0 = 0.55, STEP = 1.35, DIM = 0.42, DONE = 0.13;
  const L = [0, 1, 2, 3, 4, 5].map(i => L0 + STEP * i), ALL = L0 + STEP * 6;
  let S = null;

  Motion.scene({
    id: 'a20', duration: 9.7, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isP = o => o.tag === 'path';
      const band = o => isP(o) && o.fill === '#f6d4c3' && !o.hasStroke;
      // ── 형광 띠: [가운데 x, y, 칸, 늦추기]
      [[72, 124.5, 0, 0.2], [136, 151.6, 0, 0.5],
        [260, 124.5, 1, 0.2], [332.6, 151.8, 1, 0.45], [310, 172.6, 1, 0.6], [341.6, 193.6, 1, 0.75],
        [464, 124.5, 2, 0.2], [468, 201, 2, 0.5], [464, 249, 2, 0.65],
        [57.7, 315, 3, 0.2], [103.5, 451.6, 3, 0.55],
        [260, 315, 4, 0.2], [326.6, 421.6, 4, 0.55],
        [483.7, 315, 5, 0.2], [486.7, 447, 5, 0.5], [509.6, 468, 5, 0.65]
      ].forEach(([x, y, i, d], k) => { R('b' + k, [x - 5, y - 4, x + 5, y + 4], { filter: band }); show('b' + k, L[i] + d, 0.45, 'fade'); });

      // ── 작은 그림
      // 1칸: 시험관 속 색(청람색 · 황적색 · 보라색 · 기름층 선홍색)
      const liquid = o => isP(o) && !o.hasStroke && ['#34407e', '#d9762f', '#7d4f9c', '#eef1ee', '#e04e62'].includes(o.fill);
      [[196, 209], [217, 230], [238, 251], [256, 273]].forEach(([y0, y1], k) => {
        R('tube' + k, [209, y0, 225, y1], { filter: liquid }); show('tube' + k, L[0] + 0.45 + 0.14 * k, 0.25, 'fade');
      });
      // 2칸: 녹말 사슬 → 포도당 낱알
      R('p2arr', [372, 119, 382, 128], { filter: o => isP(o) && o.stroke === '#28695f' && !o.hasFill && o.w < 20 });
      R('p2glu', [392, 115, 428, 128], { filter: o => isP(o) && (o.fill === '#d8ebe3' || o.stroke === '#28695f') });
      show('p2arr', L[1] + 0.3, 0.3, 'draw'); show('p2glu', L[1] + 0.55, 0.3, 'fade');
      // 3칸: 융털 속 모세혈관(긋기) · 암죽관(나타남)
      R('p3cap', [612, 215, 624, 230], { filter: o => isP(o) && o.stroke === '#bd4c53' });
      R('p3lac', [612, 222, 624, 236], { filter: o => isP(o) && (o.fill === '#f6eed8' || o.stroke === '#b66b31') });
      show('p3cap', L[2] + 0.3, 0.45, 'draw'); show('p3lac', L[2] + 0.6, 0.3, 'fade');
      // 4칸: 심장에 이어진 혈관
      R('p4ves', [200, 295, 224, 316], { filter: o => isP(o) && !o.hasFill && ((o.stroke === '#a35746' && o.w < 20 && o.h < 12) || o.stroke === '#404a77') });
      show('p4ves', L[3] + 0.3, 0.4, 'draw');
      // 5칸: 숨관가지
      R('p5br', [404, 309, 424, 318], { filter: o => isP(o) && !o.hasFill && o.stroke === '#28695f' && o.h > 8 });
      show('p5br', L[4] + 0.3, 0.45, 'draw');
      // 6칸: 마이토콘드리아 속 주름
      R('p6cr', [612, 306, 628, 319], { filter: o => isP(o) && !o.hasFill && o.stroke === '#a35746' && o.w < 30 });
      show('p6cr', L[5] + 0.3, 0.45, 'draw');

      // ── 어두운 막(칸마다 한 장)과 밝은 칸의 테두리
      S = { tile: [], frame: [] };
      const cp = M.el('clipPath', { id: 'a20clip' });
      M.el('rect', { x: X[0], y: Y[0], width: X[3] - X[0], height: Y[2] - Y[0], rx: 7 }, cp);
      const g = M.el('g', { 'clip-path': 'url(#a20clip)', 'shape-rendering': 'crispEdges' });
      for (let i = 0; i < 6; i++) {
        const c = i % 3, r = Math.floor(i / 3);
        S.tile.push(M.el('rect', { x: X[c], y: Y[r], width: X[c + 1] - X[c], height: Y[r + 1] - Y[r], fill: '#2d3b3a' }, g));
        S.frame.push(M.el('rect', { x: X[c] + 3.2, y: Y[r] + 3.2, width: X[c + 1] - X[c] - 6.4, height: Y[r + 1] - Y[r] - 6.4, rx: 6, fill: 'none', stroke: '#e9a98c', 'stroke-width': 2.6 }));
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
