/* 식물과 에너지 3쪽 · 광합성의 원료와 산물 */
(function () {
  // 카드의 화살표(몸통 꺾은선, 머리) — 좌표 pt
  const WATER = { pts: [[163.70, 333.78], [177.87, 309.68], [182.13, 295.51], [182.13, 251.57], [197.72, 231.02], [232.44, 211.89]], head: 'M229.34 217.46L232.44 211.89L226.07 211.54', col: '#357a92', w: 2.2677 };
  const CO2 = { pts: [[290.55, 156.61], [281.34, 167.95], [264.33, 182.13], [247.32, 199.13]], head: 'M248.75 192.92L247.32 199.13L253.54 197.70', col: '#a25a40', w: 2.2677 };
  const O2 = { pts: [[248.74, 209.76], [268.58, 218.98], [289.84, 226.77], [308.27, 227.48]], head: 'M302.73 230.65L308.27 227.48L302.99 223.89', col: '#28736a', w: 2.2677 };
  const LIGHT = [
    { pts: [[85.04, 155.90], [111.97, 162.28], [145.98, 180.71]], head: 'M141.03 181.01L145.98 180.71L143.54 176.39', col: '#bd8929', w: 1.8425 },
    { pts: [[87.17, 145.28], [116.22, 152.36], [153.78, 174.33]], head: 'M148.82 174.47L153.78 174.33L151.48 169.94', col: '#bd8929', w: 1.8425 }
  ];
  const LEADER = [[260.79, 195.59], [363.54, 176.46], [404.5, 168.83]];    // 잎 → 엽록체(확대 선을 따라 안으로)
  const CHL = { cx: 440.8, cy: 179.25, rx: 41.5, ry: 20.75 };
  const GRANA = [];
  [[416.6, [175.15, 178.6, 182.05]], [433.9, [173.25, 176.75, 180.2]], [452.0, [176.95, 180.4, 183.85]], [467.6, [174.8, 178.25, 181.7]]]
    .forEach(([x, ys]) => ys.forEach(y => GRANA.push([x, y])));
  const T = { p1a: 1.7, p1b: 2.5, p2a: 4.0, p2b: 4.8, out0: 6.6, out1: 7.4, swap: 7.6 };
  const VA = [141, 300, 250], VB = [183, 196, 280], VC = [388, 215, 300];   // 뿌리·줄기 → 잎(빛·이산화 탄소) → 엽록체
  let S = null;

  function polyAt(pts, s) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (s <= L || i === pts.length - 2) { const u = Math.min(1, s / L); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      s -= L;
    }
  }
  const polyLen = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const hexD = (x, y, r) => { let d = ''; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; d += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(2) + ' ' + (y + r * Math.sin(a)).toFixed(2); } return d + 'Z'; };

  Motion.scene({
    id: 'p03', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      R('water0', [160, 205, 236, 336], { hide: true, filter: o => isPath(o) && o.stroke === '#357a92' });
      R('co20', [244, 150, 295, 202], { hide: true, filter: o => isPath(o) && o.stroke === '#a25a40' });
      R('light0', [95, 143, 156, 183], { hide: true, filter: o => isPath(o) && o.stroke === '#bd8929' });
      R('o20', [246, 205, 312, 232], { hide: true, filter: o => isPath(o) && o.stroke === '#28736a' });
      ['water0', 'co20', 'light0', 'o20'].forEach(n => show(n, T.swap, 0.2, 'fade'));

      M.camera([{ t: 0, v: VA }, { t: T.p1a, v: VA }, { t: T.p1b, v: VB }, { t: T.p2a, v: VB }, { t: T.p2b, v: VC },
        { t: T.out0, v: VC }, { t: T.out1, v: M.FULL }]);

      S = {};
      const rnd = M.rng(31);
      const round = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      const arrow = a => ({
        a, len: polyLen(a.pts),
        line: M.el('path', Object.assign({ d: 'M' + a.pts.map(p => p.join(' ')).join('L'), stroke: a.col, 'stroke-width': a.w }, round)),
        head: M.el('path', Object.assign({ d: a.head, stroke: a.col, 'stroke-width': 1.913 }, round))
      });
      // 엽록체가 빛을 흡수: 둘레가 환해지고 그라나가 밝아진다(위에 얹었다가 사라짐)
      S.halo = M.el('ellipse', { cx: CHL.cx, cy: CHL.cy, rx: CHL.rx + 5.2, ry: CHL.ry + 5.2, fill: 'none', stroke: '#f2cf52', 'stroke-width': 4.2 });
      S.grana = M.el('g', {});
      GRANA.forEach(([x, y]) => M.el('ellipse', { cx: x, cy: y, rx: 4.6, ry: 1.55, fill: '#e9ec7a' }, S.grana));
      S.arrows = { water: arrow(WATER), co2: arrow(CO2), o2: arrow(O2), light: LIGHT.map(arrow) };
      S.parts = [];
      const add = (a, t0, v, r, fill, stroke, t1) => S.parts.push({ a, t0, v, t1: t1 == null ? 99 : t1, el: M.el('circle', { r, fill, stroke, 'stroke-width': 0.6 }) });
      for (let t0 = 0.1; t0 <= 2.35; t0 += 0.22) add(S.arrows.water, t0, 112, 2.1, '#7dbad0', '#357a92');
      for (let t0 = 2.2; t0 <= 4.3; t0 += 0.26) { add(S.arrows.light[0], t0, 115, 1.7, '#f4d877', '#bd8929'); add(S.arrows.light[1], t0 + 0.13, 115, 1.7, '#f4d877', '#bd8929'); }
      for (let t0 = 2.7; t0 <= 5.3; t0 += 0.3) add(S.arrows.co2, t0, 72, 2.2, '#c98a72', '#a25a40');
      for (let t0 = 5.4; t0 <= 6.35; t0 += 0.28) add(S.arrows.o2, t0, 72, 2.3, '#7cc0b4', '#28736a');
      // 원료(물·이산화 탄소)가 확대 선을 따라 엽록체 안으로
      S.leaderLen = polyLen(LEADER);
      S.raw = [];
      for (let i = 0; i < 7; i++) S.raw.push({ t0: 4.5 + i * 0.19, el: M.el('circle', i % 2 ? { r: 2.2, fill: '#c98a72', stroke: '#a25a40', 'stroke-width': 0.6 } : { r: 2.1, fill: '#7dbad0', stroke: '#357a92', 'stroke-width': 0.6 }) });
      // 산물: 포도당(육각형)은 아래 '포도당' 쪽으로, 산소 알갱이는 '산소' 쪽으로
      S.glu = [5.3, 5.6, 5.9, 6.2].map((t0, i) => {
        const x = 418 + 7.5 * i + rnd() * 4, y = 184 + rnd() * 6;
        return { t0, x, y, el: M.el('path', { fill: '#e8f1d6', stroke: '#355f40', 'stroke-width': 1.0, 'stroke-linejoin': 'round' }) };
      });
      S.ox = [5.45, 5.75, 6.05, 6.35].map(t0 => ({ t0, el: M.el('circle', { r: 2.4, fill: '#7cc0b4', stroke: '#28736a', 'stroke-width': 0.6 }) }));
      S.oxPath = [[473, 191], [471, 214], [467, 240], [455, 262], [444, 272]];
      S.oxLen = polyLen(S.oxPath);
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const swap = 1 - prog(t, T.swap, 0.2);

      // 화살표 긋기: 물(뿌리 → 물관 → 잎), 빛, 이산화 탄소(공기 → 기공), 산소(잎 → 밖)
      const drawArrow = (A, t0, dur) => {
        M.dash(A.line, prog(t, t0, dur, ease.io));
        if (A.line.style.opacity !== '0') A.line.style.opacity = swap;
        A.head.style.opacity = prog(t, t0 + dur - 0.04, 0.1) * swap;
      };
      drawArrow(S.arrows.water, 0.1, 1.36);
      drawArrow(S.arrows.light[0], 2.05, 0.5); drawArrow(S.arrows.light[1], 2.15, 0.5);
      drawArrow(S.arrows.co2, 2.6, 0.75);
      drawArrow(S.arrows.o2, 5.3, 0.85);

      S.parts.forEach(p => {
        const s = (t - p.t0) * p.v, L = p.a.len;
        if (s < 0 || s > L) { p.el.style.opacity = 0; return; }
        const q = polyAt(p.a.a.pts, s);
        p.el.setAttribute('cx', q[0].toFixed(2)); p.el.setAttribute('cy', q[1].toFixed(2));
        p.el.style.opacity = (clamp(s / 7) * (1 - clamp((s - L + 8) / 8))).toFixed(3);
      });

      // 원료가 엽록체로 들어감
      S.raw.forEach(p => {
        const s = (t - p.t0) * 125;
        if (s < 0 || s > S.leaderLen) { p.el.style.opacity = 0; return; }
        const q = polyAt(LEADER, s);
        p.el.setAttribute('cx', q[0].toFixed(2)); p.el.setAttribute('cy', q[1].toFixed(2));
        p.el.style.opacity = (clamp(s / 8) * (1 - clamp((s - S.leaderLen + 14) / 14))).toFixed(3);
      });

      // 빛을 흡수하는 엽록체
      const lit = prog(t, 4.85, 0.35) * (1 - prog(t, 6.4, 0.5));
      const pulse = 0.55 + 0.45 * Math.sin((t - 4.85) * Math.PI * 2 / 0.9);
      S.halo.style.opacity = (0.72 * lit * pulse).toFixed(3);
      S.grana.style.opacity = (0.6 * lit * (0.6 + 0.4 * pulse)).toFixed(3);

      // 포도당 생성
      S.glu.forEach(g => {
        const a = t - g.t0;
        if (a < 0 || a > 1.2) { g.el.style.opacity = 0; return; }
        const pop = prog(t, g.t0, 0.25, ease.back), mv = prog(t, g.t0 + 0.2, 0.8, ease.io);
        g.el.setAttribute('d', hexD(g.x - 4 * mv, g.y + (213 - g.y) * mv, 4.2 * pop));
        g.el.style.opacity = (1 - prog(t, g.t0 + 0.85, 0.35)).toFixed(3);
      });
      // 산소 생성
      S.ox.forEach(o => {
        const s = (t - o.t0) * 70;
        if (s < 0 || s > S.oxLen) { o.el.style.opacity = 0; return; }
        const q = polyAt(S.oxPath, s);
        o.el.setAttribute('cx', q[0].toFixed(2)); o.el.setAttribute('cy', q[1].toFixed(2));
        o.el.style.opacity = (clamp(s / 6) * (1 - clamp((s - S.oxLen + 10) / 10))).toFixed(3);
      });
    }
  });
})();
