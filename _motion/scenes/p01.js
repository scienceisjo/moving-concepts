/* 식물과 에너지 1쪽 · 표지 (빛 → 잎 → 양분이 줄기를 따라 감자로) */
(function () {
  const SUN = [70.87, 156.61];
  // 햇빛 화살표 두 개(몸통, 머리) — 카드와 같은 좌표(pt)
  const RAYS = [
    { pts: [[92.13, 155.20], [129.68, 153.07], [164.41, 147.40]], head: 'M160.68 150.68L164.41 147.40L159.83 145.49' },
    { pts: [[95.67, 166.53], [139.61, 165.83], [162.28, 160.16]], head: 'M158.84 163.73L162.28 160.16L157.56 158.63' }
  ];
  // 양분이 내려가는 길: 오른쪽 잎 → 줄기 → 땅속줄기(감자)
  const ROUTE = 'M301.89 182.13L282.05 194.88L257.24 207.64L235.98 223.23L235.27 299.76L253.70 316.06L267.87 333.78L291.26 344.41';
  const ROUTE_HEAD = 'M284.94 345.24L291.26 344.41L287.74 339.09';
  const LEAVES = [
    'M274.41 197.90C263.47 171.41 291.67 147.65 332.56 153.47C335.56 180.37 316.26 206.84 289.15 205.88C283.28 205.12 278.36 202.46 274.41 197.90',
    'M197.36 221.00C180.21 241.04 148.94 227.84 136.62 191.86C157.43 178.16 187.21 182.93 197.75 205.57C199.59 210.70 199.46 215.84 197.36 221.00',
    'M209.79 180.14C191.57 192.17 169.70 174.54 168.11 143.11C187.79 136.95 210.40 147.54 213.62 167.96C213.91 172.46 212.63 176.52 209.79 180.14',
    'M215.23 170.43C197.53 154.74 209.86 126.91 242.29 116.43C254.25 135.30 249.51 161.92 229.05 171.01C224.42 172.58 219.82 172.39 215.23 170.43'
  ];
  const POTATO = 'M275.89 339.43C275.89 327.78 294.70 325.10 307.24 326.89C319.78 326.89 337.69 329.57 338.58 343.90C340.37 355.55 324.25 366.29 309.03 362.71C294.70 365.40 277.68 357.34 275.89 339.43';
  const MARKS = ['M290.22 339.43C291.42 340.62 292.91 340.62 294.70 339.43', 'M309.03 334.95C310.22 336.14 311.72 336.14 313.51 334.95',
    'M323.36 343.90C324.55 345.10 326.05 345.10 327.84 343.90', 'M303.65 353.76C304.85 354.95 306.34 354.95 308.13 353.76'];
  const POT_O = [276.5, 341.5];                 // 감자가 붙은 쪽(왼쪽 끝)을 기준으로 부푼다
  const T = { draw0: 1.0, v: 165, swell0: 2.35, pan0: 1.35, pan1: 2.25, out0: 2.95, out1: 3.65, gone: 4.0, swap: 4.4 };
  const N_DOT = 10, DOT_GAP = 0.17;
  let S = null;

  function polyAt(pts, s) {                       // 꺾은선 위 길이 s 지점
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (s <= L || i === pts.length - 2) { const u = Math.min(1, s / L); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      s -= L;
    }
  }
  const polyLen = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

  Motion.scene({
    id: 'p01', duration: 5, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      // 움직일 그림의 원본(숨겼다가 끝에서 되돌림)
      R('rays0', [95, 140, 170, 172], { hide: true, filter: o => isPath(o) && o.stroke === '#bd8929' });
      R('route0', [230, 175, 305, 350], { hide: true, filter: o => isPath(o) && o.stroke === '#986222' });
      R('potato0', [270, 320, 345, 370], { hide: true, filter: o => isPath(o) && (o.fill === '#d7b27b' || (o.stroke === '#9c7955' && o.sw < 3) || o.stroke === '#9a744e') });
      ['rays0', 'route0', 'potato0'].forEach(n => show(n, T.swap, 0.2, 'fade'));

      M.camera([{ t: 0, v: [190, 205, 300] }, { t: T.pan0, v: [190, 205, 300] }, { t: T.pan1, v: [240, 300, 240] },
        { t: T.out0, v: [240, 300, 240] }, { t: T.out1, v: M.FULL }]);

      S = {};
      const rnd = M.rng(7);
      const round = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      // 해에서 퍼지는 빛 고리
      S.rings = [0, 1, 2].map(() => M.el('circle', { cx: SUN[0], cy: SUN[1], r: 12, fill: 'none', stroke: '#e3b23c', 'stroke-width': 1.3 }));
      // 빛을 받은 잎이 잠깐 환해짐
      S.glow = M.el('g', { opacity: 0 });
      LEAVES.forEach(d => M.el('path', { d, fill: '#fbe58a' }, S.glow));
      // 감자(원본 대신 다시 그림): 녹말이 쌓이며 조금 부푼다
      S.pot = M.el('g', {});
      M.el('path', { d: POTATO, fill: '#d7b27b' }, S.pot);
      M.el('path', Object.assign({ d: POTATO, stroke: '#9c7955', 'stroke-width': 1.970 }, round), S.pot);
      MARKS.forEach(d => M.el('path', Object.assign({ d, stroke: '#9a744e', 'stroke-width': 1.164 }, round), S.pot));
      S.gran = [];
      const marks = [[292.5, 340], [311.3, 335.5], [325.6, 344.5], [305.9, 354.3]];
      while (S.gran.length < N_DOT) {
        const x = 298 + (rnd() * 2 - 1) * 27, y = 345.5 + (rnd() * 2 - 1) * 14.5;
        if (((x - 307.5) / 27) ** 2 + ((y - 345.5) / 15) ** 2 > 1) continue;
        if (marks.some(m => Math.hypot(m[0] - x, m[1] - y) < 5.5) || S.gran.some(g => Math.hypot(g.x - x, g.y - y) < 6.5) || x < 296) continue;
        S.gran.push({ x, y, el: M.el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: 1.9, fill: '#fbf3df', stroke: '#a77f4f', 'stroke-width': 0.6 }, S.pot) });
      }
      // 햇빛 화살표(원본 대신 다시 그려 긋는다)
      S.rays = RAYS.map(r => ({
        line: M.el('path', Object.assign({ d: 'M' + r.pts.map(p => p.join(' ')).join('L'), stroke: '#bd8929', 'stroke-width': 1.8425 }, round)),
        head: M.el('path', Object.assign({ d: r.head, stroke: '#bd8929', 'stroke-width': 1.913 }, round)),
        len: polyLen(r.pts), pts: r.pts
      }));
      S.photons = [];
      RAYS.forEach((r, k) => { for (let i = 0; i < 12; i++) S.photons.push({ k, t0: 0.15 + k * 0.12 + i * 0.25, el: M.el('circle', { r: 1.6, fill: '#f4d877', stroke: '#bd8929', 'stroke-width': 0.55 }) }); });
      // 양분 길(원본 대신 다시 그려 긋는다)
      S.route = M.el('path', Object.assign({ d: ROUTE, stroke: '#986222', 'stroke-width': 3.118 }, round));
      S.routeHead = M.el('path', Object.assign({ d: ROUTE_HEAD, stroke: '#986222', 'stroke-width': 1.913 }, round));
      S.len = S.route.getTotalLength();
      S.dots = [];
      for (let i = 0; i < N_DOT; i++) S.dots.push({ t0: T.draw0 + i * DOT_GAP, el: M.el('circle', { r: 2.3, fill: '#f6d58e', stroke: '#986222', 'stroke-width': 0.8 }) });
      S.arrive = S.dots.map(d => d.t0 + S.len / T.v);
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const swap = 1 - prog(t, T.swap, 0.2);

      // 해: 빛 고리가 퍼져 나감
      const ringEnv = prog(t, 0, 0.15) * (1 - prog(t, 3.2, 0.4));
      S.rings.forEach((c, k) => {
        const ph = ((t + k / 3) % 1 + 1) % 1;
        c.setAttribute('r', (12.5 + 20 * ph).toFixed(2));
        c.style.opacity = (0.75 * (1 - ph) * ringEnv).toFixed(3);
      });

      // 햇빛 화살표 긋기 + 빛 알갱이
      S.rays.forEach((r, k) => {
        M.dash(r.line, prog(t, 0.05 + 0.08 * k, 0.45, ease.out));
        r.line.style.opacity = (r.line.style.opacity === '0' ? 0 : 1) * swap;
        r.head.style.opacity = prog(t, 0.5 + 0.08 * k, 0.1) * swap;
      });
      S.photons.forEach(p => {
        const r = S.rays[p.k], age = t - p.t0, s = age * 125;
        if (age < 0 || s > r.len || p.t0 > 3.0) { p.el.style.opacity = 0; return; }
        const q = polyAt(r.pts, s);
        p.el.setAttribute('cx', q[0].toFixed(2)); p.el.setAttribute('cy', q[1].toFixed(2));
        p.el.style.opacity = (clamp(s / 8) * (1 - clamp((s - r.len + 9) / 9))).toFixed(3);
      });

      // 잎이 빛을 받아 잠깐 환해짐
      S.glow.setAttribute('opacity', (0.42 * prog(t, 0.55, 0.35) * (1 - prog(t, 1.25, 0.55))).toFixed(3));

      // 양분 길 긋기(첫 알갱이가 끝을 따라감)
      const tip = clamp(T.v * (t - T.draw0), 0, S.len);
      M.dash(S.route, tip / S.len);
      S.route.style.opacity = (tip > 0.5 ? 1 : 0) * swap;
      S.routeHead.style.opacity = prog(t, T.draw0 + S.len / T.v - 0.02, 0.12) * swap;

      let arrived = 0;
      S.dots.forEach((d, i) => {
        const s = T.v * (t - d.t0);
        if (s < 0) { d.el.style.opacity = 0; return; }
        if (s >= S.len) { arrived++; d.el.style.opacity = 0; return; }
        const p = S.route.getPointAtLength(s);
        d.el.setAttribute('cx', p.x.toFixed(2)); d.el.setAttribute('cy', p.y.toFixed(2));
        const pop = prog(t, d.t0, 0.15, ease.back);   // 잎에서 생겨남
        d.el.setAttribute('r', (2.3 * pop).toFixed(2));
        d.el.style.opacity = (1 - clamp((s - S.len + 6) / 6)).toFixed(3);
      });

      // 감자: 도착한 만큼 녹말 알갱이가 쌓이고 조금 부푼다
      const gone = 1 - prog(t, T.gone, 0.4);
      S.gran.forEach((g, i) => {
        const a = prog(t, S.arrive[i], 0.12, ease.back);
        g.el.setAttribute('r', (1.9 * a).toFixed(2));
        g.el.style.opacity = (a > 0 ? 1 : 0) * gone;
      });
      const k = 0.9 + 0.1 * prog(t, T.swell0, S.arrive[N_DOT - 1] - T.swell0 + 0.1, ease.io);
      S.pot.setAttribute('transform', `translate(${POT_O[0]} ${POT_O[1]}) scale(${k.toFixed(4)}) translate(${-POT_O[0]} ${-POT_O[1]})`);
      S.pot.style.opacity = swap;
    }
  });
})();
