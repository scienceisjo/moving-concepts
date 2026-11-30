/* 식물과 에너지 11쪽 · 빛이 닿지 않는 뿌리의 에너지 (잎의 양분과 흙 속 산소가 뿌리로 → 뿌리 세포의 호흡) */
(function () {
  // 그림은 카드와 같은 900×720 좌표로 그린다(묶음에 0.7086588 배를 걸어 pt 로 바꾼다).
  const GOLD = '#bd8929', WATER = '#357a92', CO2 = '#a25a40', SUGAR = '#986222', O2 = '#28736a';
  // 카드의 화살표 다섯 개(원본은 숨기고 다시 그린다). path 는 알갱이 길: pre/post 는 앞뒤로 늘린 점 수(잎·뿌리 안쪽)
  const FL = [
    { k: 'light', col: GOLD, d: 'M104 215 144 223 166 229', head: 'M159.3 231.02 166 229 161.25 223.86', sw: 2.6,
      path: [[104, 215], [144, 223], [166, 229], [173.7, 231.1]], pre: 0, post: 1, t0: 0.1, v: 110, gap: 22, kind: 'light' },
    { k: 'co2', col: CO2, d: 'M380 203 366 235 326 268', head: 'M328.85 259.46 326 268 334.92 266.82', sw: 3.2,
      path: [[380, 203], [366, 235], [326, 268], [319, 273.7]], pre: 0, post: 1, t0: 0.3, v: 85, gap: 28, kind: 'dot' },
    { k: 'water', col: WATER, d: 'M210 465 232 426V355L266 317 309 289', head: 'M305.21 297.16 309 289 300 289.17', sw: 3.2,
      path: [[210, 465], [232, 426], [232, 355], [266, 317], [309, 289], [315.7, 284.6]], pre: 0, post: 1, t0: -0.6, v: 85, gap: 28, kind: 'dot' },
    { k: 'ph', col: SUGAR, d: 'M320 275 283 306 241 343V415L248 443 263 461', head: 'M254.45 458.19 263 461 261.78 452.08', sw: 3.5,
      path: [[326.9, 269.2], [320, 275], [283, 306], [241, 343], [241, 415], [248, 443], [263, 461], [268.1, 467.2]], pre: 1, post: 1, t0: 2.1, v: 85, gap: 28, kind: 'diamond' },
    { k: 'o2', col: O2, d: 'M108 493H145L190 484 213 467', head: 'M209.7 475.37 213 467 204.03 467.7', sw: 3,
      path: [[108, 493], [145, 493], [190, 484], [213, 467], [219.4, 462.2]], pre: 0, post: 1, t0: 3.5, v: 85, gap: 28, kind: 'dot' }
  ];
  const SUN = 'matrix(.5102343,0,0,.5102343,60.94466,150.23567)';
  const LEAF_D = 'M-32 16C-44-18-7-46 44-36 46-2 20 30-14 27-21.333334 25.666666-27.333333 22-32 16Z';
  const LEAF_LIGHT = 'matrix(-.12343686,-.49507828,.49507828,-.12343686,136.0625,179.645)';   // 빛을 받는 잎
  const LEAF_R = 'matrix(.66876479,-.03504848,.03504848,.66876479,223.22754,196.65282)';      // 이산화 탄소·물이 들어가고 양분이 나가는 잎
  // 뿌리 끝(900 좌표)과 뿌리 가운데: 호흡으로 얻는 에너지를 뿌리 끝에서 퍼지는 짧은 선으로
  const ROOT_C = [234, 418.5];
  const TIPS = [[194.7, 459.2], [239.9, 488.4], [279.1, 460.7], [209.3, 495.6], [266, 485.4], [260.2, 443.2]];
  const T = { glowL: 0.65, glowR: 1.35, tilt0: 2.6, tilt1: 3.6, spark: 4.85, out0: 5.9, out1: 6.7, end: 7.0, swap: 7.4 };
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
    id: 'p11', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      R('light', [70, 148, 120, 166], { hide: true, filter: o => isPath(o) && o.stroke === GOLD && o.sw > 2.4 });
      R('sunRays', [44, 134, 78, 166], { hide: true, filter: o => isPath(o) && o.stroke === GOLD && Math.abs(o.sw - 2.3) < 0.01 });
      R('water', [145, 200, 222, 332], { hide: true, filter: o => isPath(o) && o.stroke === WATER });
      R('co2', [228, 140, 272, 192], { hide: true, filter: o => isPath(o) && o.stroke === CO2 });
      R('ph', [168, 192, 230, 330], { hide: true, filter: o => isPath(o) && o.stroke === SUGAR && o.sw > 2 });
      R('o2', [74, 328, 153, 351], { hide: true, filter: o => isPath(o) && o.stroke === O2 });
      M.autoText();
      ['light', 'sunRays', 'water', 'co2', 'ph', 'o2'].forEach(n => M.show(n, T.swap, 0.1, 'fade'));

      const V1 = [165, 205, 250], V2 = [165, 292, 250];
      M.camera([{ t: 0, v: V1 }, { t: T.tilt0, v: V1 }, { t: T.tilt1, v: V2 }, { t: T.out0, v: V2 }, { t: T.out1, v: M.FULL }]);

      S = { root: M.el('g', {}) };
      const defs = M.el('defs', {}, S.root);
      const fl = M.el('filter', { id: 'p11blur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
      M.el('feGaussianBlur', { stdDeviation: 2.8 }, fl);
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };

      // 해: 빛살이 천천히 돌고 둘레가 은은히 빛남
      S.sunGlow = M.el('circle', { cx: 0, cy: 0, r: 17, fill: 'none', stroke: '#f6d66a', 'stroke-width': 7, filter: 'url(#p11blur)', transform: SUN }, S.root);
      S.sunRays = M.el('g', {}, M.el('g', { transform: SUN }, S.root));
      for (let k = 0; k < 8; k++) M.el('path', Object.assign({ d: 'M20 0H27', stroke: GOLD, 'stroke-width': 2.3, transform: `rotate(${45 * k})` }, line), S.sunRays);
      // 잎의 광합성: 빛·이산화 탄소·물이 닿은 잎이 은은히 빛남
      S.glowL = M.el('path', { d: LEAF_D, transform: LEAF_LIGHT, fill: 'none', stroke: '#e3cf5e', 'stroke-width': 10, filter: 'url(#p11blur)', opacity: 0 }, S.root);
      S.glowR = M.el('path', { d: LEAF_D, transform: LEAF_R, fill: 'none', stroke: '#e3cf5e', 'stroke-width': 8, filter: 'url(#p11blur)', opacity: 0 }, S.root);

      const g = M.el('g', { transform: 'matrix(.7086588,0,0,.7086588,0,0)' }, S.root);
      S.tipGlow = TIPS.map(q => M.el('circle', { cx: q[0], cy: q[1], r: 9, fill: '#f3b23c', filter: 'url(#p11blur)', opacity: 0 }, g));
      S.sparks = [];
      TIPS.forEach(() => [-0.6, 0, 0.6].forEach(() => S.sparks.push(M.el('path', Object.assign({ stroke: '#c4561b', 'stroke-width': 3.2 }, line), g))));
      S.fl = FL.map(f => {
        const o = { f, tr: track(f.path) };
        o.line = M.el('path', Object.assign({ d: f.d, stroke: f.col, 'stroke-width': f.sw }, line), g);
        o.head = M.el('path', Object.assign({ d: f.head, stroke: f.col, 'stroke-width': 2.7 }, line), g);
        o.s0 = o.tr.acc[f.pre]; o.lineLen = o.tr.acc[f.path.length - 1 - f.post] - o.s0;
        const n = Math.ceil(o.tr.L / f.gap) + 1;
        o.dots = [...Array(n)].map(() => f.kind === 'diamond'
          ? M.el('path', { d: 'M0 -4.8L4.8 0 0 4.8 -4.8 0Z', fill: f.col, stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g)
          : f.kind === 'light' ? M.el('circle', { r: 3, fill: '#f4d877', stroke: GOLD, 'stroke-width': 1.2 }, g)
          : M.el('circle', { r: 3.6, fill: f.col, stroke: '#ffffff', 'stroke-width': 1.3 }, g));
        return o;
      });
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      S.root.style.opacity = t < T.swap + 0.1 ? 1 : 0;
      const endK = 1 - prog(t, T.end, 0.3);

      S.sunRays.setAttribute('transform', `rotate(${(45 * prog(t, 0, T.tilt1, ease.io)).toFixed(2)})`);
      S.sunGlow.style.opacity = (0.55 + 0.15 * Math.sin(2 * Math.PI * 0.8 * t)) * prog(t, 0, 0.4) * endK;
      S.glowL.style.opacity = (0.6 * prog(t, T.glowL, 0.4) - 0.25 * prog(t, T.glowL + 0.7, 0.6)) * endK;
      S.glowR.style.opacity = (0.7 * prog(t, T.glowR, 0.6) - 0.3 * prog(t, T.glowR + 1.2, 0.6)) * endK;

      // 화살표를 따라 알갱이가 흐르고, 맨 앞 알갱이가 화살표를 긋는다
      S.fl.forEach(o => {
        const f = o.f, tr = o.tr, ph = f.v * (t - f.t0), base = ((ph % f.gap) + f.gap) % f.gap;
        const u = clamp((ph - o.s0) / o.lineLen);
        M.dash(o.line, u);
        o.head.style.opacity = clamp((u - 0.9) / 0.1);
        o.dots.forEach((e, j) => {
          const s = base + j * f.gap;
          if (ph <= 0 || s > ph || s > tr.L) { e.style.opacity = 0; return; }
          const p = tr.at(s);
          if (f.kind === 'diamond') e.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`);
          else { e.setAttribute('cx', p[0].toFixed(2)); e.setAttribute('cy', p[1].toFixed(2)); }
          e.style.opacity = clamp(s / 12) * clamp((tr.L - s) / 16) * endK;
        });
      });

      // 뿌리 세포의 호흡: 양분과 산소가 닿은 뒤 뿌리 끝에서 에너지가 퍼진다
      const P = 0.6, w = Math.floor((t - T.spark) / P), p = ((t - T.spark) % P) / 0.55;
      S.sparks.forEach((e, i) => {
        const tip = Math.floor(i / 3), side = (i % 3) - 1;
        if (t < T.spark || p > 1 || tip % 2 !== w % 2) { e.style.opacity = 0; return; }
        const q = TIPS[tip], dx = q[0] - ROOT_C[0], dy = q[1] - ROOT_C[1], a = Math.atan2(dy, dx) + side * 0.6;
        const c = Math.cos(a), s = Math.sin(a), r0 = 5 + 12 * ease.out(p), len = 9 * (1 - p) + 3;
        e.setAttribute('d', `M${(q[0] + r0 * c).toFixed(2)} ${(q[1] + r0 * s).toFixed(2)}L${(q[0] + (r0 + len) * c).toFixed(2)} ${(q[1] + (r0 + len) * s).toFixed(2)}`);
        e.style.opacity = (1 - p * p) * endK;
      });
      S.tipGlow.forEach((e, i) => {
        const on = t >= T.spark && i % 2 === ((w % 2) + 2) % 2 ? Math.sin(Math.PI * clamp(p)) : 0;
        e.style.opacity = 0.75 * on * prog(t, T.spark, 0.2) * endK;
      });
    }
  });
})();
