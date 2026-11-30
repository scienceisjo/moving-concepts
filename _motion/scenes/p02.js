/* 식물과 에너지 2쪽 · 잎의 구조와 기능 (공변세포에 물이 들어가 기공이 열림 → 기체 출입) */
(function () {
  const MX = 400.39;                                   // 두 공변세포가 맞닿는 세로선
  // 왼쪽 공변세포 윤곽: [열린 모양(카드 그대로), 닫힌 모양] — 오른쪽은 MX 를 기준으로 뒤집는다
  const OPEN = [[400.39, 162.28], [367.09, 155.20], [350.79, 185.67], [352.20, 216.85], [351.49, 247.32], [369.21, 274.96], [400.39, 271.42],
    [403.94, 267.16], [396.85, 255.83], [387.92, 244.49], [378.98, 226.06], [378.98, 207.64], [387.92, 189.21], [396.85, 174.33], [403.23, 167.24], [400.39, 162.28]];
  const SHUT = [[400.39, 162.28], [382.0, 157.6], [368.6, 185.67], [370.8, 216.85], [369.7, 247.32], [383.0, 273.9], [400.39, 271.42],
    [401.3, 265.4], [399.7, 255.83], [399.55, 244.49], [399.3, 226.06], [399.3, 207.64], [399.55, 189.21], [399.7, 174.33], [401.3, 168.4], [400.39, 162.28]];
  const CHL = [[377.715, 181.415], [370.6, 199.85], [368.5, 225.35], [375.6, 247.3]];   // 왼쪽 세포의 엽록체(오른쪽은 뒤집음)
  const WATER = [
    { pts: [[297.64, 192.76], [333.07, 197.01], [375.59, 203.39]], head: 'M371.04 205.36L375.59 203.39L371.82 200.16' },
    { pts: [[507.40, 192.76], [471.26, 197.01], [425.20, 203.39]], head: 'M429.00 200.20L425.20 203.39L429.72 205.41' }
  ];
  // 아래 표의 기체: 이산화 탄소는 공기 → 잎 속, 산소·수증기는 잎 속 → 공기
  const XA = 206.93, XL = 527.95;
  const GAS = [
    { y: 345.12, dir: 1, col: '#a25a40', t0: 4.15 },
    { y: 362.83, dir: -1, col: '#28736a', t0: 4.65 },
    { y: 380.55, dir: -1, col: '#357a92', t0: 4.8 }
  ];
  const T = { wDraw: 0.1, open0: 0.75, open1: 3.3, out0: 3.55, out1: 4.35, gas1: 5.7, swap: 7.6 };
  const GAS_V = 205, GAS_GAP = 0.36;
  let S = null;

  const lerp = (a, b, u) => a + (b - a) * u;
  function cellD(u, flip) {
    const p = OPEN.map((o, i) => { const x = lerp(SHUT[i][0], o[0], u), y = lerp(SHUT[i][1], o[1], u); return [flip ? 2 * MX - x : x, y]; });
    const f = q => q[0].toFixed(2) + ' ' + q[1].toFixed(2);
    let d = 'M' + f(p[0]);
    for (let i = 1; i < p.length; i += 3) d += 'C' + f(p[i]) + ' ' + f(p[i + 1]) + ' ' + f(p[i + 2]);
    return d + 'Z';
  }
  const shiftAt = y => { const v = (y - 216.85) / 54.6; return 18.6 * Math.pow(Math.max(0, 1 - v * v), 0.8); };
  function polyAt(pts, s) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (s <= L || i === pts.length - 2) { const u = Math.min(1, s / L); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      s -= L;
    }
  }
  const polyLen = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const mixHex = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), u)).toString(16).padStart(2, '0')).join('');

  Motion.scene({
    id: 'p02', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      R('cells0', [345, 150, 456, 280], { hide: true, filter: o => isPath(o) && (o.fill === '#b4cf8b' || o.stroke === '#47744c') });
      R('chl0', [360, 170, 440, 255], { hide: true, filter: o => isPath(o) && o.fill === '#628850' });
      R('water0', [295, 186, 510, 208], { hide: true, filter: o => isPath(o) && o.stroke === '#357a92' });
      R('ptr0', [398, 150, 470, 212], { hide: true, filter: o => isPath(o) && o.stroke === '#526668' });
      ['cells0', 'chl0', 'water0', 'ptr0'].forEach(n => show(n, T.swap, 0.2, 'fade'));

      M.camera([{ t: 0, v: [422, 222, 326] }, { t: T.out0, v: [422, 222, 326] }, { t: T.out1, v: M.FULL }]);

      S = {};
      const round = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      S.cells = [false, true].map(flip => ({
        flip,
        fill: M.el('path', { fill: '#b4cf8b' }),
        line: M.el('path', Object.assign({ stroke: '#47744c', 'stroke-width': 1.8425 }, round))
      }));
      S.chl = [];
      [false, true].forEach(flip => CHL.forEach(c => S.chl.push({ c, flip, el: M.el('ellipse', { rx: 2.485, ry: 3.615, fill: '#628850' }) })));
      S.water = WATER.map(w => ({
        pts: w.pts, len: polyLen(w.pts),
        line: M.el('path', Object.assign({ d: 'M' + w.pts.map(p => p.join(' ')).join('L'), stroke: '#357a92', 'stroke-width': 1.8425 }, round)),
        head: M.el('path', Object.assign({ d: w.head, stroke: '#357a92', 'stroke-width': 1.913 }, round))
      }));
      S.drops = [];
      [0, 1].forEach(k => { for (let i = 0; i < 11; i++) S.drops.push({ k, t0: 0.3 + 0.1 * k + i * 0.22, el: M.el('circle', { r: 1.9, fill: '#7dbad0', stroke: '#357a92', 'stroke-width': 0.55 }) }); });
      S.ptr = M.el('path', Object.assign({ d: 'M401.10 207.64L424.49 172.20L467.71 158.03', stroke: '#526668', 'stroke-width': 1.063 }, round));
      S.gas = [];
      GAS.forEach(g => { for (let t0 = g.t0; t0 <= T.gas1 + 1e-6; t0 += GAS_GAP) S.gas.push({ g, t0, el: M.el('circle', { r: 3.3, fill: g.col, stroke: '#fffdf8', 'stroke-width': 0.8 }) }); });
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const swap = 1 - prog(t, T.swap, 0.2);

      // 물이 공변세포로 들어감
      S.water.forEach((w, k) => {
        M.dash(w.line, prog(t, T.wDraw + 0.08 * k, 0.5, ease.out));
        if (w.line.style.opacity !== '0') w.line.style.opacity = swap;
        w.head.style.opacity = prog(t, T.wDraw + 0.08 * k + 0.48, 0.1) * swap;
      });
      S.drops.forEach(d => {
        const w = S.water[d.k], s = (t - d.t0) * 72;
        if (s < 0 || s > w.len) { d.el.style.opacity = 0; return; }
        const q = polyAt(w.pts, s);
        d.el.setAttribute('cx', q[0].toFixed(2)); d.el.setAttribute('cy', q[1].toFixed(2));
        d.el.style.opacity = (clamp(s / 6) * (1 - clamp((s - w.len + 10) / 10))).toFixed(3);
      });

      // 공변세포가 팽팽해지며 바깥쪽으로 휘고, 두 세포 사이(기공)가 벌어진다
      const u = prog(t, T.open0, T.open1 - T.open0, ease.io);
      const fillCol = mixHex('#cfdcb6', '#b4cf8b', u);
      S.cells.forEach(c => {
        const d = cellD(u, c.flip);
        c.fill.setAttribute('d', d); c.line.setAttribute('d', d);
        c.fill.setAttribute('fill', fillCol);
        c.fill.style.opacity = c.line.style.opacity = swap;
      });
      S.chl.forEach(h => {
        const x = h.c[0] + (1 - u) * shiftAt(h.c[1]);
        h.el.setAttribute('cx', (h.flip ? 2 * MX - x : x).toFixed(2)); h.el.setAttribute('cy', h.c[1]);
        h.el.style.opacity = swap;
      });
      S.ptr.style.opacity = swap;

      // 열린 기공으로 이산화 탄소는 들어가고, 산소·수증기는 나간다
      S.gas.forEach(p => {
        const s = (t - p.t0) * GAS_V, L = XL - XA;
        if (s < 0 || s > L) { p.el.style.opacity = 0; return; }
        const x = p.g.dir > 0 ? XA + s : XL - s;
        p.el.setAttribute('cx', x.toFixed(2)); p.el.setAttribute('cy', p.g.y);
        p.el.style.opacity = (clamp(s / 14) * (1 - clamp((s - L + 16) / 16))).toFixed(3);
      });
    }
  });
})();
