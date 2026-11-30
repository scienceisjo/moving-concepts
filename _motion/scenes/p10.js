/* 식물과 에너지 10쪽 · 광합성산물의 이동·저장과 이용 (물은 물관으로 올라가고, 설탕은 체관으로 내려간다) */
(function () {
  // 그림은 카드와 같은 900×720 좌표로 그린다(묶음에 0.7086588 배를 걸어 pt 로 바꾼다).
  const WATER = '#357a92', SUGAR = '#986222';
  // 카드의 물관·체관 화살표(원본은 숨기고 다시 그린다). 알갱이 길은 끝을 잎·감자 안쪽으로 조금 늘림
  const XY = { d: 'M210 373 217 337 219 267 242 246 280 222', head: 'M276.09 230.11 280 222 271 222.04', sw: 3,
    path: [[210, 373], [217, 337], [219, 267], [242, 246], [280, 222], [288.5, 216.6]] };
  const PH = { d: 'M291 214 268 233 243 250 226 265V329L244 344 254 356 283 369', head: 'M274.08 370.23 283 369 277.99 361.53', sw: 3.8,
    path: [[300.3, 206.3], [291, 214], [268, 233], [243, 250], [226, 265], [226, 329], [244, 344], [254, 356], [283, 369], [293, 373.5]] };
  const LEAF = 'matrix(.53055348,-.027805128,.027805128,.53055348,202.86069,154.72148)';
  const LEAF_D = 'M-32 16C-44-18-7-46 44-36 46-2 20 30-14 27-21.333334 25.666666-27.333333 22-32 16Z';
  const POT = [292.2, 371.8];                                       // 감자 가운데(900 좌표)
  const GRAIN = [[-19, 1], [-5, -2], [10, -3], [-11, 8], [9, 5], [22, 6], [-2, -13], [-24, -7], [16, -9]];
  const SPEED = 85, GAP = 28;
  const T = { xy: 0.15, glow: 2.15, ph: 2.6, out0: 6.1, out1: 6.9, end: 7.0, swap: 7.4 };
  let S = null;

  function track(pts) {
    const acc = [0];
    for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      L: acc[acc.length - 1], acc,
      at(s) {
        let i = 1; while (i < acc.length - 1 && acc[i] < s) i++;
        const u = (s - acc[i - 1]) / (acc[i] - acc[i - 1]);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
      }
    };
  }

  Motion.scene({
    id: 'p10', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      R('xy', [140, 150, 205, 270], { hide: true, filter: o => isPath(o) && o.stroke === WATER && o.sw > 1.8 });
      R('ph', [155, 148, 210, 265], { hide: true, filter: o => isPath(o) && o.stroke === SUGAR && o.sw > 1.8 });
      M.autoText();
      ['xy', 'ph'].forEach(n => M.show(n, T.swap, 0.1, 'fade'));

      const VP = [151, 198, 250];
      M.camera([{ t: 0, v: VP }, { t: T.out0, v: VP }, { t: T.out1, v: M.FULL }]);

      S = { root: M.el('g', {}) };
      const defs = M.el('defs', {}, S.root);
      const fl = M.el('filter', { id: 'p10blur', x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
      M.el('feGaussianBlur', { stdDeviation: 3 }, fl);
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };

      // 물이 닿은 잎이 광합성으로 포도당을 만든다: 잎 둘레가 은은히 빛남
      S.glow = M.el('path', { d: LEAF_D, transform: LEAF, fill: 'none', stroke: '#e3cf5e', 'stroke-width': 11, filter: 'url(#p10blur)', opacity: 0 }, S.root);

      const g = M.el('g', { transform: 'matrix(.7086588,0,0,.7086588,0,0)' }, S.root);
      // 감자 속에 쌓이는 녹말 알갱이
      S.grains = GRAIN.map(p => M.el('ellipse', { cx: POT[0] + p[0], cy: POT[1] + p[1], rx: 0, ry: 0, fill: '#fbf3e0', stroke: '#b98d52', 'stroke-width': 0.9 }, g));
      const mk = (a, col) => ({
        a, tr: track(a.path), lineLen: 0,
        line: M.el('path', Object.assign({ d: a.d, stroke: col, 'stroke-width': a.sw }, line), g),
        head: M.el('path', Object.assign({ d: a.head, stroke: col, 'stroke-width': 2.7 }, line), g)
      });
      S.xy = mk(XY, WATER); S.ph = mk(PH, SUGAR);
      // 물은 둥근 방울, 설탕은 작은 마름모
      S.xy.dots = [...Array(9)].map(() => M.el('circle', { r: 3.6, fill: WATER, stroke: '#ffffff', 'stroke-width': 1.3 }, g));
      S.ph.dots = [...Array(10)].map(() => M.el('path', { d: 'M0 -4.8L4.8 0 0 4.8 -4.8 0Z', fill: SUGAR, stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g));
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      S.root.style.opacity = t < T.swap + 0.1 ? 1 : 0;
      const endK = 1 - prog(t, T.end, 0.3);

      // 흐름 하나: 맨 앞 알갱이가 화살표를 그으며 나아가고, 뒤로 알갱이가 이어진다
      const flow = (o, t0, fin, fout, place) => {
        const tr = o.tr, ph = SPEED * (t - t0), base = ((ph % GAP) + GAP) % GAP;
        // 카드의 선은 알갱이 길의 (체관은 둘째 점부터) 끝에서 둘째 점까지
        const s0 = o === S.ph ? tr.acc[1] : 0, lineLen = tr.acc[tr.acc.length - 2] - s0;
        const u = clamp((ph - s0) / lineLen);
        M.dash(o.line, u);
        o.head.style.opacity = clamp((u - 0.9) / 0.1);
        o.dots.forEach((e, j) => {
          const s = base + j * GAP;
          if (ph <= 0 || s > ph || s > tr.L) { e.style.opacity = 0; return; }
          const p = tr.at(s);
          place(e, p);
          e.style.opacity = clamp(s / fin) * clamp((tr.L - s) / fout) * endK;
        });
        return ph;
      };
      flow(S.xy, T.xy, 12, 16, (e, p) => { e.setAttribute('cx', p[0].toFixed(2)); e.setAttribute('cy', p[1].toFixed(2)); });
      const phs = flow(S.ph, T.ph, 14, 16, (e, p) => e.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`));

      // 잎이 빛남(물이 잎에 닿은 뒤)
      S.glow.style.opacity = (0.7 * prog(t, T.glow, 0.4) - 0.35 * prog(t, T.glow + 0.7, 0.6)) * endK;

      // 감자에 설탕이 닿을 때마다 녹말 알갱이가 하나씩 쌓인다
      const arrived = phs < S.ph.tr.L ? 0 : Math.floor((phs - S.ph.tr.L) / GAP) + 1;
      S.grains.forEach((e, i) => {
        const tp = T.ph + (S.ph.tr.L + i * GAP) / SPEED;
        const k = i < arrived ? prog(t, tp, 0.3, ease.back) : 0;
        e.setAttribute('rx', (3.4 * k).toFixed(2)); e.setAttribute('ry', (2.5 * k).toFixed(2));
        e.style.opacity = endK;
      });
    }
  });
})();
