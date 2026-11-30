/* 동물과 에너지 2쪽 · 여섯 가지 영양소: 세 식품이 차례로 튀어 오르며 기능으로 이어지고, 아래 세 영양소가 기능과 짝지어진다 */
(function () {
  const T = { pan0: 2.05, pan1: 2.75, out0: 3.75, out1: 4.55, fade: 6.55, swap: 6.95 };
  // 세 식품: [튀는 시각, 화살표 x]
  const FOOD = [
    { name: 'rice', t0: 0.15, ax: 131.8 },
    { name: 'egg', t0: 1.15, ax: 318.9 },
    { name: 'nut', t0: 2.7, ax: 503.1 }
  ];
  const AY0 = 186.4, AY1 = 206.9;
  // 아래 줄: 영양소 이름과 기능을 함께 두르는 테두리 [x0, y0, x1, y1, 긋기 시작]
  const PAIR = [[76, 276, 188, 344, 4.6], [249, 275, 389, 344, 5.05], [431, 275, 575, 344, 5.5]];
  let S = null;

  function cloneRegion(M, name) {
    const g = M.el('g', {}), inner = M.el('g', {}, g);
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    M.card.appendChild(probe);
    const P = probe.getScreenCTM().inverse();
    M.R[name].list.slice().sort((a, b) => a.i - b.i).forEach(o => {
      const c = o.el.cloneNode(true), m = P.multiply(o.el.getScreenCTM());
      c.setAttribute('transform', `matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`);
      c.removeAttribute('clip-path'); c.removeAttribute('style');
      inner.appendChild(c);
    });
    probe.remove();
    return { g, inner };
  }
  const about = (cx, cy, s) => `translate(${cx} ${cy}) ${s} translate(${-cx} ${-cy})`;
  function roundRect(x0, y0, x1, y1, r) {
    const cx = (x0 + x1) / 2;
    return `M${cx} ${y0}H${x1 - r}Q${x1} ${y0} ${x1} ${y0 + r}V${y1 - r}Q${x1} ${y1} ${x1 - r} ${y1}H${x0 + r}Q${x0} ${y1} ${x0} ${y1 - r}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}Z`;
  }

  Motion.scene({
    id: 'a02', duration: 8, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      R('rice0', [97, 134, 167, 184], { hide: true, filter: isPath });
      R('egg0', [282, 128, 362, 186], { hide: true, filter: isPath });
      R('nut0', [469, 137, 543, 184], { hide: true, filter: isPath });
      FOOD.forEach((f, i) => R('arr' + i, [f.ax - 6, 184, f.ax + 6, 209], { hide: true, filter: isPath }));
      ['rice0', 'egg0', 'nut0', 'arr0', 'arr1', 'arr2'].forEach(n => M.show(n, T.swap, 0.12, 'fade'));

      M.camera([{ t: 0, v: [201, 164, 366] }, { t: T.pan0, v: [201, 164, 366] }, { t: T.pan1, v: [436, 164, 366] },
        { t: T.out0, v: [436, 164, 366] }, { t: T.out1, v: M.FULL }]);

      S = {};
      S.food = FOOD.map(f => cloneRegion(M, f.name + '0'));
      S.arr = FOOD.map(f => {
        const g = M.el('g', {});
        return {
          g,
          line: M.el('path', { stroke: '#28695f', 'stroke-width': 2.06, fill: 'none' }, g),
          head: M.el('path', { d: 'M0 0L3.55 -7.1L0 -5.6L-3.5 -7.1Z', fill: '#28695f', stroke: '#28695f', 'stroke-width': 0.5, 'stroke-linejoin': 'round' }, g)
        };
      });
      S.frames = PAIR.map(p => M.el('path', { d: roundRect(p[0], p[1], p[2], p[3], 11), fill: 'none', stroke: '#a35746', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0.85 }));
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const keep = t < T.swap + 0.12 ? 1 : 0;
      const TAU = Math.PI * 2;

      // 밥: 통 튀어 오른다
      {
        const u = prog(t, FOOD[0].t0, 0.62), j = Math.sin(Math.PI * u);
        const land = u > 0.75 ? Math.sin(Math.PI * (u - 0.75) / 0.25) : 0;
        S.food[0].inner.setAttribute('transform', `translate(0 ${(-9 * j).toFixed(2)}) ` + about(132, 182, `scale(${(1 + 0.07 * j + 0.04 * land).toFixed(4)} ${(1 + 0.07 * j - 0.06 * land).toFixed(4)})`));
      }
      // 달걀: 말랑하게 출렁인다
      {
        const u = prog(t, FOOD[1].t0, 0.8), a = Math.sin(TAU * 2.5 * u) * (1 - u) * (u > 0 ? 1 : 0), p = Math.sin(Math.PI * u);
        S.food[1].inner.setAttribute('transform', about(322, 160, `scale(${(1 + 0.05 * p + 0.06 * a).toFixed(4)} ${(1 + 0.05 * p - 0.06 * a).toFixed(4)})`));
      }
      // 땅콩: 좌우로 흔들린다
      {
        const u = prog(t, FOOD[2].t0, 0.8), a = Math.sin(TAU * 2 * u) * (1 - u), p = Math.sin(Math.PI * u);
        S.food[2].inner.setAttribute('transform', about(506, 162, `rotate(${(10 * a).toFixed(3)}) scale(${(1 + 0.07 * p).toFixed(4)})`));
      }
      S.food.forEach(f => { f.g.style.opacity = keep; });

      // 식품 → 기능 화살표가 자라난다
      FOOD.forEach((f, i) => {
        const u = prog(t, f.t0 + 0.4, 0.45, ease.out), y = AY0 + (AY1 - AY0) * u, A = S.arr[i];
        A.line.setAttribute('d', `M${f.ax} ${AY0}V${Math.max(AY0, y - 3).toFixed(2)}`);
        A.head.setAttribute('transform', `translate(${f.ax} ${y.toFixed(2)})`);
        A.g.style.opacity = clamp(u * 6) * keep;
      });

      // 아래 줄: 이름과 기능을 차례로 두른 뒤 사라진다
      const fadeK = 1 - prog(t, T.fade, 0.4);
      S.frames.forEach((fr, i) => {
        M.dash(fr, prog(t, PAIR[i][4], 0.55, ease.io));
        if (t >= PAIR[i][4]) fr.style.opacity = fadeK;
      });
    }
  });
})();
