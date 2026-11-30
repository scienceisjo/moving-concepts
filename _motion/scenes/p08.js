/* 식물과 에너지 8쪽 · 광합성과 호흡 (원료와 산물이 두 과정 사이를 돈다) */
(function () {
  // 그림은 카드와 같은 900×720 좌표로 그린다(묶음에 0.7086588 배를 걸어 pt 로 바꾼다).
  const SUGAR = '#986222', BACK = '#28736a', GOLD = '#c58b26';
  const CHL = [244, 228], MITO = [654, 228];
  // 카드의 화살표 네 개(원본은 숨기고 다시 그린다)
  const AR = {
    L: { col: '#355f40', d: 'M188 357V379', head: 'M184.29 373.06 188 379 191.71 373.06', sw: 3.2 },          // 광합성: 원료 → 산물
    S: { col: SUGAR, d: 'M312 400H478', head: 'M470.37 404.77 478 400 470.37 395.23', sw: 2.5 },             // 포도당·산소 → 호흡의 원료
    R: { col: '#a25a40', d: 'M598 379V357', head: 'M601.71 362.94 598 357 594.29 362.94', sw: 3.2 },         // 호흡: 원료 → 산물
    W: { col: BACK, d: 'M478 338H339', head: 'M346.63 333.23 339 338 346.63 342.77', sw: 2.5 }               // 이산화 탄소·물 → 광합성의 원료
  };
  const SPEED = 110, GAP = 34;                     // 알갱이 빠르기(900 좌표/초)와 간격
  const T = {
    ray: 0.1, glow: 0.55,
    L: [0.95, 0.4], S: [1.6, 166 / SPEED], R: [3.25, 0.35], W: [3.85, 139 / SPEED],
    spark: 3.4, end: 7.0, swap: 7.35
  };
  // 빛: 엽록체 왼쪽 위 테두리로 들어오는 세 줄기
  const RAYS = [200, 225, 250].map(a => {
    const r = a * Math.PI / 180, rim = [CHL[0] + 53.8 * Math.cos(r), CHL[1] + 26.9 * Math.sin(r)], u = [0.8, 0.6];
    const e = [rim[0] - 7 * u[0], rim[1] - 7 * u[1]];
    return [e[0] - 44 * u[0], e[1] - 44 * u[1], e[0], e[1]];
  });
  // 에너지: 마이토콘드리아 둘레에서 바깥으로 퍼지는 짧은 선
  const SPARK = [[180, -155, 155, 0, -25, 25], [-135, -45, 165, 15, -165, -15]];
  let S = null;

  Motion.scene({
    id: 'p08', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      R('aL', [128, 250, 139, 271], { hide: true, filter: o => isPath(o) && o.stroke === '#355f40' });
      R('aS', [215, 278, 342, 290], { hide: true, filter: o => isPath(o) && o.stroke === SUGAR });
      R('aR', [418, 250, 429, 271], { hide: true, filter: o => isPath(o) && o.stroke === '#a25a40' });
      R('aW', [236, 233, 342, 246], { hide: true, filter: o => isPath(o) && o.stroke === BACK });
      M.autoText();
      ['aL', 'aS', 'aR', 'aW'].forEach(n => M.show(n, T.swap, 0.1, 'fade'));

      const VL = [170, 198, 255], VR = [449, 198, 255];
      M.camera([{ t: 0, v: VL }, { t: 1.95, v: VL }, { t: 2.85, v: VR }, { t: 3.85, v: VR }, { t: 4.75, v: M.FULL }]);

      const tf = 'matrix(.7086588,0,0,.7086588,0,0)';
      S = { root: M.el('g', { transform: tf }) };
      const defs = M.el('defs', {}, S.root);
      const fl = M.el('filter', { id: 'p08blur', x: '-30%', y: '-60%', width: '160%', height: '220%' }, defs);
      M.el('feGaussianBlur', { stdDeviation: 3.2 }, fl);
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };

      S.glow = M.el('ellipse', { cx: CHL[0], cy: CHL[1], rx: 61, ry: 33, fill: 'none', stroke: '#eac15a', 'stroke-width': 8, filter: 'url(#p08blur)', opacity: 0 }, S.root);
      S.rays = RAYS.map(r => M.el('path', Object.assign({ d: M.arrowD(r[0], r[1], r[2], r[3], 8, 0.5), stroke: GOLD, 'stroke-width': 2.6 }, line), S.root));
      S.sparks = SPARK[0].map(() => M.el('path', Object.assign({ stroke: GOLD, 'stroke-width': 2.6 }, line), S.root));

      S.ar = {};
      for (const k in AR) {
        const a = AR[k];
        S.ar[k] = {
          line: M.el('path', Object.assign({ d: a.d, stroke: a.col, 'stroke-width': a.sw }, line), S.root),
          head: M.el('path', Object.assign({ d: a.head, stroke: a.col, 'stroke-width': 2.7 }, line), S.root)
        };
      }
      // 화살표를 따라 가는 알갱이: 채운 것과 속이 빈 것(기체)을 번갈아
      const dots = (col) => [...Array(6)].map(() => M.el('circle', { r: 4, fill: col, stroke: col, 'stroke-width': 1.8 }, S.root));
      S.dS = dots(SUGAR); S.dW = dots(BACK);
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const live = t < T.swap + 0.1 ? 1 : 0, endK = 1 - prog(t, T.end, 0.3);
      S.root.style.opacity = live;

      // 빛 세 줄기 → 엽록체가 빛을 받음
      S.rays.forEach((r, i) => {
        const u = prog(t, T.ray + 0.12 * i, 0.45, ease.out);
        M.dash(r, u);
        r.style.opacity = u > 0.004 ? (0.82 + 0.18 * Math.sin(2 * Math.PI * (1.1 * t + i / 3))) * endK : 0;
      });
      S.glow.style.opacity = Math.max(0, 0.62 * prog(t, T.glow, 0.45) - 0.17 * prog(t, T.glow + 0.6, 0.5) + 0.07 * Math.sin(2 * Math.PI * 0.9 * t)) * endK;

      // 화살표 긋기
      for (const k of ['L', 'S', 'R', 'W']) {
        const [t0, d] = T[k], u = prog(t, t0, d, k === 'S' || k === 'W' ? ease.lin : ease.io);
        M.dash(S.ar[k].line, u);
        S.ar[k].head.style.opacity = clamp((u - 0.9) / 0.1);
      }

      // 알갱이 흐름(카드의 화살표 길이 그대로): 포도당·산소는 오른쪽으로, 이산화 탄소·물은 왼쪽으로
      const stream = (els, t0, x0, x1, y, col) => {
        const L = Math.abs(x1 - x0), dir = Math.sign(x1 - x0), ph = SPEED * (t - t0);
        const base = ((ph % GAP) + GAP) % GAP, n0 = Math.floor(ph / GAP);
        els.forEach((e, j) => {
          const s = base + j * GAP;
          if (ph <= 0 || s > ph || s > L - 9) { e.style.opacity = 0; return; }
          const gas = (n0 - j) % 2 === 1;
          e.setAttribute('cx', (x0 + dir * s).toFixed(2)); e.setAttribute('cy', y);
          e.setAttribute('r', gas ? 3.4 : 4.2); e.setAttribute('fill', gas ? '#ffffff' : col);
          e.style.opacity = clamp(s / 10) * clamp((L - 9 - s) / 14) * endK;
        });
      };
      stream(S.dS, T.S[0], 312, 478, 400, SUGAR);
      stream(S.dW, T.W[0], 478, 339, 338, BACK);

      // 호흡: 마이토콘드리아에서 에너지가 퍼져 나감
      const w = Math.floor((t - T.spark) / 0.55), p = ((t - T.spark) % 0.55) / 0.5;
      S.sparks.forEach((e, i) => {
        if (t < T.spark || p > 1) { e.style.opacity = 0; return; }
        const a = SPARK[w % 2][i] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        const rx = 58, ry = 32, r0 = 5 + 16 * ease.out(p), len = 11 * (1 - p) + 3;
        const bx = MITO[0] + rx * c, by = MITO[1] + ry * s;
        e.setAttribute('d', `M${(bx + r0 * c).toFixed(2)} ${(by + r0 * s).toFixed(2)}L${(bx + (r0 + len) * c).toFixed(2)} ${(by + (r0 + len) * s).toFixed(2)}`);
        e.style.opacity = (1 - p) * endK;
      });
    }
  });
})();
