/* 식물과 에너지 4쪽 · 광합성과 기체 농도 (전등을 켜면 이산화 탄소↓ 산소↑) */
(function () {
  // 카드의 두 그래프 곡선(같은 x 간격 29점) — 0분 → 10분
  const XS = i => 3.8971 * i;
  const CO2_Y = [194.17, 195.38, 196.82, 198.47, 200.32, 202.34, 204.53, 206.86, 209.32, 211.89, 214.55, 217.27, 220.05, 222.87, 225.71, 228.54, 231.36, 234.14, 236.87, 239.53, 242.09, 244.55, 246.88, 249.07, 251.10, 252.95, 254.60, 256.04, 257.24];
  const O2_Y = [260.08, 258.87, 257.43, 255.78, 253.93, 251.91, 249.72, 247.39, 244.93, 242.36, 239.70, 236.98, 234.20, 231.38, 228.54, 225.71, 222.89, 220.11, 217.38, 214.72, 212.16, 209.70, 207.37, 205.18, 203.15, 201.30, 199.65, 198.21, 197.01];
  const GRAPH = [{ x0: 276.38, ys: CO2_Y, col: '#a25a40' }, { x0: 450.00, ys: O2_Y, col: '#28736a' }];
  const BASE = 272.1;                                   // 두 그래프의 가로축
  const LIGHT = [
    { pts: [[92.13, 196.30], [107.01, 197.01], [116.93, 200.55]], head: 'M112.08 201.61L116.93 200.55L113.85 196.66' },
    { pts: [[94.25, 206.22], [107.01, 211.18], [118.35, 218.98]], head: 'M113.39 218.76L118.35 218.98L116.37 214.43' }
  ];
  const SHADE = 'M69.59 189.14L82.06 183.68L94.54 198.50L75.05 207.07Z';
  const BULB = 'M78.17 205.51C83.88 201.35 89.34 199.02 94.54 198.50';
  const LEAF_PT = [[159.5, 212.5], [139.5, 221.5]];     // 상추 잎 두 장(기체가 드나드는 곳)
  const T = { on: 0.2, c0: 0.4, c1: 6.2, pan0: 0.9, pan1: 1.7, out0: 6.5, out1: 7.3, swap: 7.6 };
  const N = 12, DT = 1 / 240;
  let S = null;

  const lerp = (a, b, u) => a + (b - a) * u;
  const minutes = t => 10 * Math.min(1, Math.max(0, (t - T.c0) / (T.c1 - T.c0)));
  function curveAt(ys, c) { const f = c / 10 * (ys.length - 1), i = Math.min(ys.length - 2, Math.floor(f)); return lerp(ys[i], ys[i + 1], f - i); }
  const nCO2 = c => N * (BASE - curveAt(CO2_Y, c)) / (BASE - CO2_Y[0]);
  const nO2 = c => N * (BASE - curveAt(O2_Y, c)) / (BASE - O2_Y[O2_Y.length - 1]);
  function polyAt(pts, s) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (s <= L || i === pts.length - 2) { const u = Math.min(1, s / L); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      s -= L;
    }
  }
  const polyLen = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  // 그 수가 처음으로 기준 아래(위)로 가는 시각
  function crossTime(fn, level, down) {
    for (let t = 0; t <= 9; t += DT) { const v = fn(minutes(t)); if (down ? v < level : v > level) return t; }
    return null;
  }

  Motion.scene({
    id: 'p04', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      R('lamp0', [66, 180, 98, 210], { hide: true, filter: o => isPath(o) && (o.fill === '#f4d994' || o.stroke === '#816d42' || o.stroke === '#b78732') });
      R('light0', [90, 194, 120, 221], { hide: true, filter: o => isPath(o) && o.stroke === '#bd8929' });
      R('co2g0', [274, 190, 392, 262], { hide: true, filter: o => isPath(o) && (o.stroke === '#a25a40' || o.fill === '#a25a40') });
      R('o2g0', [448, 192, 565, 262], { hide: true, filter: o => isPath(o) && (o.stroke === '#28736a' || o.fill === '#28736a') });
      ['lamp0', 'light0', 'co2g0', 'o2g0'].forEach(n => show(n, T.swap, 0.2, 'fade'));

      M.camera([{ t: 0, v: [140, 192, 250] }, { t: T.pan0, v: [140, 192, 250] }, { t: T.pan1, v: [420, 212, 320] },
        { t: T.out0, v: [420, 212, 320] }, { t: T.out1, v: M.FULL }]);

      S = {};
      const round = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      const rnd = M.rng(404);
      // 전등: 갓이 켜지며 밝아짐
      const defs = M.el('defs', {}), gr = M.el('radialGradient', { id: 'p04glow' }, defs);
      M.el('stop', { offset: '0', 'stop-color': '#fbe38f', 'stop-opacity': 0.95 }, gr);
      M.el('stop', { offset: '1', 'stop-color': '#fbe38f', 'stop-opacity': 0 }, gr);
      S.glow = M.el('ellipse', { cx: 99, cy: 206, rx: 19, ry: 16, fill: 'url(#p04glow)' });
      S.shade = M.el('path', { d: SHADE, fill: '#dcd8c8' });
      M.el('path', Object.assign({ d: SHADE, stroke: '#816d42', 'stroke-width': 1.715 }, round), S.lampLines = M.el('g', {}));
      M.el('path', Object.assign({ d: BULB, stroke: '#b78732', 'stroke-width': 1.715 }, round), S.lampLines);
      S.light = LIGHT.map(a => ({
        pts: a.pts, len: polyLen(a.pts),
        line: M.el('path', Object.assign({ d: 'M' + a.pts.map(p => p.join(' ')).join('L'), stroke: '#bd8929', 'stroke-width': 1.8425 }, round)),
        head: M.el('path', Object.assign({ d: a.head, stroke: '#bd8929', 'stroke-width': 1.913 }, round))
      }));
      S.photons = [];
      [0, 1].forEach(k => { for (let t0 = 0.4 + 0.11 * k; t0 <= 6.3; t0 += 0.24) S.photons.push({ k, t0, el: M.el('circle', { r: 1.5, fill: '#f4d877', stroke: '#bd8929', 'stroke-width': 0.5 }) }); });

      // 용기 속 기체 알갱이: 이산화 탄소는 잎으로 들어가고, 산소는 잎에서 나온다(그래프와 같은 값으로 개수를 정함)
      const spots = [];
      while (spots.length < 2 * N) {
        const x = 117 + rnd() * 68, y = 187 + rnd() * 52;
        if (x > 124 && x < 177 && y > 198 && y < 238) continue;        // 상추 자리는 비움
        if (x > 147 && x < 155) continue;                              // 줄기
        if (x > 154 && x < 177 && y < 191) continue;                   // 센서
        if (spots.some(p => Math.hypot(p[0] - x, p[1] - y) < 7.5)) continue;
        spots.push([x, y]);
      }
      S.gas = [];
      for (let i = 0; i < N; i++) {
        const sp = spots[2 * i], leaf = LEAF_PT[i % 2];
        S.gas.push({ kind: 'c', sp, leaf, ph: [rnd() * 6.3, rnd() * 6.3], t: crossTime(nCO2, i + 0.5, true),
          el: M.el('circle', { r: 1.9, fill: '#c98a72', stroke: '#a25a40', 'stroke-width': 0.55 }) });
      }
      for (let j = 0; j < N; j++) {
        const sp = spots[2 * j + 1], leaf = LEAF_PT[(j + 1) % 2];
        S.gas.push({ kind: 'o', sp, leaf, ph: [rnd() * 6.3, rnd() * 6.3], t: nO2(0) > j + 0.5 ? -9 : crossTime(nO2, j + 0.5, false),
          el: M.el('circle', { r: 1.9, fill: '#7cc0b4', stroke: '#28736a', 'stroke-width': 0.55 }) });
      }

      // 그래프: 시간에 맞춰 곡선을 긋고, 끝점이 곡선을 따라 움직인다
      S.graph = GRAPH.map(g => ({
        g, line: M.el('path', Object.assign({ stroke: g.col, 'stroke-width': 2.6929 }, round)),
        dot: M.el('circle', { r: 3.05, fill: g.col })
      }));

      M.hud.innerHTML = '<div class="chip" id="clk"><span>빛을 비춘 시간</span><b id="clkV">0</b><span>분</span></div>';
      S.chip = document.getElementById('clk'); S.chipV = document.getElementById('clkV');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const swap = 1 - prog(t, T.swap, 0.2), gasFade = 1 - prog(t, T.swap - 0.1, 0.3);
      const on = prog(t, T.on, 0.2, ease.io);

      // 전등 켜짐
      const mix = (a, b) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), on)).toString(16).padStart(2, '0')).join('');
      S.shade.setAttribute('fill', mix('#dcd8c8', '#f4d994'));
      S.shade.style.opacity = S.lampLines.style.opacity = swap;
      S.glow.style.opacity = (0.75 * on * (0.85 + 0.15 * Math.sin(t * 7)) * swap).toFixed(3);
      S.light.forEach((a, k) => {
        M.dash(a.line, prog(t, T.on + 0.1 + 0.06 * k, 0.3, ease.out));
        if (a.line.style.opacity !== '0') a.line.style.opacity = swap;
        a.head.style.opacity = prog(t, T.on + 0.38 + 0.06 * k, 0.08) * swap;
      });
      S.photons.forEach(p => {
        const a = S.light[p.k], s = (t - p.t0) * 62;
        if (s < 0 || s > a.len) { p.el.style.opacity = 0; return; }
        const q = polyAt(a.pts, s);
        p.el.setAttribute('cx', q[0].toFixed(2)); p.el.setAttribute('cy', q[1].toFixed(2));
        p.el.style.opacity = (clamp(s / 4) * (1 - clamp((s - a.len + 5) / 5)) * (1 - prog(t, 6.3, 0.3))).toFixed(3);
      });

      // 용기 속 기체
      S.gas.forEach(p => {
        const w = [p.sp[0] + 2.2 * Math.sin(1.3 * t + p.ph[0]), p.sp[1] + 1.8 * Math.sin(1.7 * t + p.ph[1])];
        let x = w[0], y = w[1], op = 1;
        if (p.kind === 'c' && p.t != null && t > p.t) {          // 잎으로 들어가 사라짐
          const u = prog(t, p.t, 0.5, ease.in);
          x = lerp(w[0], p.leaf[0], u); y = lerp(w[1], p.leaf[1], u); op = 1 - prog(t, p.t + 0.35, 0.15);
        } else if (p.kind === 'o') {                              // 잎에서 나와 퍼짐
          if (p.t == null || t < p.t) op = 0;
          else if (p.t > 0) { const u = prog(t, p.t, 0.6, ease.out); x = lerp(p.leaf[0], w[0], u); y = lerp(p.leaf[1], w[1], u); op = prog(t, p.t, 0.12); }
        }
        p.el.setAttribute('cx', x.toFixed(2)); p.el.setAttribute('cy', y.toFixed(2));
        p.el.style.opacity = (op * gasFade).toFixed(3);
      });

      // 그래프 긋기
      const c = minutes(t);
      S.graph.forEach(G => {
        const f = c / 10 * (G.g.ys.length - 1), n = Math.floor(f);
        let d = 'M' + G.g.x0.toFixed(2) + ' ' + G.g.ys[0];
        for (let i = 1; i <= n; i++) d += 'L' + (G.g.x0 + XS(i)).toFixed(2) + ' ' + G.g.ys[i];
        const tx = G.g.x0 + XS(f), ty = curveAt(G.g.ys, c);
        if (f > n) d += 'L' + tx.toFixed(2) + ' ' + ty.toFixed(2);
        G.line.setAttribute('d', d);
        G.line.style.opacity = (c > 0.01 ? 1 : 0) * swap;
        G.dot.setAttribute('cx', tx.toFixed(2)); G.dot.setAttribute('cy', ty.toFixed(2));
        G.dot.style.opacity = swap;
      });

      // 표시 칸: 빛을 비춘 시간(그래프와 같은 값)
      S.chipV.textContent = Math.floor(c + 1e-6);
      S.chip.style.opacity = prog(t, T.c0 - 0.1, 0.25) * (1 - prog(t, T.out0 - 0.1, 0.3));
    }
  });
})();
