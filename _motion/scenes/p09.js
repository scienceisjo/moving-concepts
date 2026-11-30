/* 식물과 에너지 9쪽 · 낮과 밤의 기체 출입 (기체 알갱이가 잎을 드나든다) */
(function () {
  // 그림은 카드와 같은 900×720 좌표로 그린다(묶음에 0.7086588 배를 걸어 pt 로 바꾼다).
  const CO2 = '#a25a40', O2 = '#28736a';
  // 카드의 화살표 네 개. path 는 알갱이가 지나는 길(잎 안쪽으로 조금 늘림), fin/fout 은 흐려지는 길이
  const AR = {
    dIn: { col: CO2, d: 'M95 300H153L198 307 225 317', head: 'M215.21 319.02 225 317 218.89 309.09',
      path: [[95, 300], [153, 300], [198, 307], [225, 317], [236.3, 321.2]], fin: 12, fout: 20, t: 0.15 },     // 낮: 이산화 탄소가 들어감
    dOut: { col: O2, d: 'M284 305 322 312H364 405', head: 'M396.52 317.3 405 312 396.52 306.7',
      path: [[270, 302.4], [284, 305], [322, 312], [364, 312], [405, 312]], fin: 16, fout: 12, t: 0.8 },      // 낮: 산소가 나감
    nIn: { col: O2, d: 'M499 300H557L602 307 629 317', head: 'M619.21 319.02 629 317 622.89 309.09',
      path: [[499, 300], [557, 300], [602, 307], [629, 317], [640.3, 321.2]], fin: 12, fout: 20, t: 3.8 },   // 밤: 산소가 들어감
    nOut: { col: CO2, d: 'M688 305 726 312H768 809', head: 'M800.52 317.3 809 312 800.52 306.7',
      path: [[674, 302.4], [688, 305], [726, 312], [768, 312], [809, 312]], fin: 16, fout: 12, t: 4.5 }       // 밤: 이산화 탄소가 나감
  };
  const SPEED = 72, GAP = 30, DRAW = 0.6;
  const T = { pan0: 2.9, pan1: 3.7, out0: 6.2, out1: 7.0, end: 7.2, swap: 7.55 };
  const SUN = 'matrix(.46062828,0,0,.46062828,96.3776,119.76334)', MOON = 'matrix(.5669271,0,0,.5669271,386.9277,119.76334)';
  let S = null;

  function track(pts) {
    const acc = [0];
    for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      L: acc[acc.length - 1],
      at(s) {
        let i = 1; while (i < acc.length - 1 && acc[i] < s) i++;
        const u = (s - acc[i - 1]) / (acc[i] - acc[i - 1]);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
      }
    };
  }

  Motion.scene({
    id: 'p09', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      R('dIn', [60, 205, 165, 230], { hide: true, filter: o => isPath(o) && o.stroke === CO2 });
      R('dOut', [195, 210, 292, 230], { hide: true, filter: o => isPath(o) && o.stroke === O2 });
      R('nIn', [345, 205, 450, 230], { hide: true, filter: o => isPath(o) && o.stroke === O2 });
      R('nOut', [480, 210, 580, 230], { hide: true, filter: o => isPath(o) && o.stroke === CO2 });
      R('sunRays', [82, 105, 111, 134], { hide: true, filter: o => isPath(o) && o.stroke === '#bd8929' && o.sw > 2.1 });
      M.autoText();
      ['dIn', 'dOut', 'nIn', 'nOut', 'sunRays'].forEach(n => M.show(n, T.swap, 0.1, 'fade'));

      const VD = [176, 195, 250], VN = [462.3, 195, 250];
      M.camera([{ t: 0, v: VD }, { t: T.pan0, v: VD }, { t: T.pan1, v: VN }, { t: T.out0, v: VN }, { t: T.out1, v: M.FULL }]);

      S = { root: M.el('g', {}) };
      const defs = M.el('defs', {}, S.root);
      const fl = M.el('filter', { id: 'p09blur', x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
      M.el('feGaussianBlur', { stdDeviation: 2.6 }, fl);
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };

      // 해: 빛살을 천천히 돌리고 둘레가 은은히 빛남. 달: 은은한 빛
      S.sunGlow = M.el('circle', { cx: 0, cy: 0, r: 17, fill: 'none', stroke: '#f6d66a', 'stroke-width': 7, filter: 'url(#p09blur)', transform: SUN }, S.root);
      S.sunRays = M.el('g', {}, M.el('g', { transform: SUN }, S.root));
      for (let k = 0; k < 8; k++) M.el('path', Object.assign({ d: 'M20 0H27', stroke: '#bd8929', 'stroke-width': 2.3, transform: `rotate(${45 * k})` }, line), S.sunRays);
      S.moonGlow = M.el('circle', { cx: -4, cy: 1, r: 25, fill: 'none', stroke: '#b9d3e2', 'stroke-width': 8, filter: 'url(#p09blur)', transform: MOON }, S.root);

      const g = M.el('g', { transform: 'matrix(.7086588,0,0,.7086588,0,0)' }, S.root);
      S.ar = {};
      for (const k in AR) {
        const a = AR[k];
        S.ar[k] = {
          a, tr: track(a.path),
          line: M.el('path', Object.assign({ d: a.d, stroke: a.col, 'stroke-width': 3.2 }, line), g),
          head: M.el('path', Object.assign({ d: a.head, stroke: a.col, 'stroke-width': 2.7 }, line), g),
          dots: [...Array(7)].map(() => M.el('circle', { r: 3.7, fill: a.col, stroke: '#ffffff', 'stroke-width': 1.3 }, g))
        };
      }
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      S.root.style.opacity = t < T.swap + 0.1 ? 1 : 0;
      const endK = 1 - prog(t, T.end, 0.3);

      // 해와 달
      const rot = 45 * prog(t, 0, T.pan0, ease.io);
      S.sunRays.setAttribute('transform', `rotate(${rot.toFixed(2)})`);
      S.sunGlow.style.opacity = (0.55 + 0.15 * Math.sin(2 * Math.PI * 0.8 * t)) * prog(t, 0, 0.4) * endK;
      S.moonGlow.style.opacity = (0.5 + 0.12 * Math.sin(2 * Math.PI * 0.6 * t)) * prog(t, T.pan1 - 0.3, 0.5) * endK;

      for (const k in S.ar) {
        const o = S.ar[k], a = o.a, tr = o.tr;
        // 화살표를 긋고
        const u = prog(t, a.t, DRAW, ease.out);
        M.dash(o.line, u);
        o.head.style.opacity = clamp((u - 0.85) / 0.15);
        // 그 길을 따라 기체 알갱이가 흐른다
        const ph = SPEED * (t - a.t), base = ((ph % GAP) + GAP) % GAP;
        o.dots.forEach((e, j) => {
          const s = base + j * GAP;
          if (ph <= 0 || s > ph || s > tr.L) { e.style.opacity = 0; return; }
          const p = tr.at(s);
          e.setAttribute('cx', p[0].toFixed(2)); e.setAttribute('cy', p[1].toFixed(2));
          e.style.opacity = clamp(s / a.fin) * clamp((tr.L - s) / a.fout) * endK;
        });
      }
    }
  });
})();
